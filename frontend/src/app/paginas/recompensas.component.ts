import { Component, DestroyRef, OnInit, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonButton, IonIcon } from '@ionic/angular';
import { giftOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { EstadoRecompensas, OperacionRecompensas } from '../core/modelos';
import { RetosApi, mensajeError } from '../core/retos-api.service';

@Component({
  selector: 'app-recompensas',
  imports: [IonButton, IonIcon],
  styles: `
    section { padding: 12px; }
    .saldo { padding: 16px; border-radius: 16px; background: linear-gradient(135deg, #362458, #613b85); color: #fff; }
    h2, h3, p { margin: 0; }
    h2 { font-size: 1.2rem; }
    .saldo strong { display: block; margin: 8px 0; font-size: 1.6rem; }
    .monedas { display: flex; gap: 8px; margin-bottom: 8px; }
    .moneda { display: grid; place-items: center; width: 37px; height: 37px; border-radius: 50%;
      border: 2px dashed #dbcaee; color: #dbcaee; }
    .moneda.ganada { border: 2px solid #ffcf76; color: #65410c; background: #ffdb88; }
    article { margin: 12px 0 0; padding: 12px; border: 1px solid var(--ion-color-light-shade); border-radius: 12px; }
    article h3 { font-size: 1rem; margin-bottom: 5px; }
    article p { margin-bottom: 6px; }
    label { display: grid; gap: 5px; }
    input { box-sizing: border-box; width: 100%; padding: 8px; border: 1px solid var(--ion-color-medium);
      border-radius: 8px; background: var(--ion-background-color); color: inherit; font: inherit; }
    ion-button { margin: 6px 0 0; }
    .aviso { margin-top: 8px; }
  `,
  template: `
    <section aria-label="Monedas y premios del reto">
      @if (estado(); as actual) {
        <header class="saldo">
          <h2>Recompensas</h2>
          <strong>{{ actual.monedas }} {{ actual.monedas === 1 ? 'moneda' : 'monedas' }}</strong>
          <div class="monedas" aria-hidden="true">
            @for (indice of espacios(); track indice) {
              <span class="moneda" [class.ganada]="indice < actual.monedas">★</span>
            }
          </div>
          <p>Canjea {{ actual.costo }} monedas por tu premio.</p>
        </header>
        <article>
          <h3>Moneda de hoy</h3>
          @if (actual.moneda_hoy) {
            <p>Ya ganaste tu moneda de hoy.</p>
          } @else if (actual.avance_hoy) {
            <ion-button size="small" [disabled]="ocupado()" (click)="aplicar({ accion: 'ganar' })">Ganar moneda</ion-button>
          } @else {
            <p>Registra un avance de hoy con un porcentaje mayor que cero.</p>
            <ion-button size="small" fill="outline" (click)="irAAvances.emit()">Ir a Avances</ion-button>
          }
        </article>
        <article>
          <h3><ion-icon [icon]="regalo" aria-hidden="true"></ion-icon> Tu premio</h3>
          <label>¿Qué te gustaría ganar?
            <input maxlength="80" [value]="borrador()" [disabled]="ocupado()" placeholder="Ver un episodio"
              (input)="editar($event)">
          </label>
          <ion-button size="small" fill="outline" [disabled]="ocupado() || borrador().trim() === actual.premio"
            (click)="aplicar({ accion: 'guardar-premio', premio: borrador().trim() })">Guardar premio</ion-button>
          <ion-button expand="block" [disabled]="ocupado() || !actual.premio || actual.monedas < actual.costo || borrador().trim() !== actual.premio"
            (click)="aplicar({ accion: 'canjear', saldo_esperado: actual.monedas })">Canjear premio</ion-button>
        </article>
      } @else if (!aviso()) {
        <p role="status">Cargando recompensas…</p>
      } @else {
        <ion-button fill="outline" (click)="cargar()">Reintentar</ion-button>
      }
      @if (aviso(); as mensaje) { <p class="aviso" role="status">{{ mensaje }}</p> }
    </section>
  `,
})
export class RecompensasComponent implements OnInit {
  private readonly api = inject(RetosApi);
  private readonly destroyRef = inject(DestroyRef);
  readonly retoId = input.required<number>();
  readonly irAAvances = output<void>();

  protected readonly regalo = giftOutline;
  protected readonly estado = signal<EstadoRecompensas | null>(null);
  protected readonly espacios = computed(() => Array.from({ length: this.estado()?.costo ?? 0 }, (_, i) => i));
  private readonly premioGuardado = computed(() => this.estado()?.premio ?? '');
  protected readonly borrador = linkedSignal(() => this.premioGuardado());
  protected readonly ocupado = signal(false);
  protected readonly aviso = signal('');

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    // Al abrir Premios, consulta a Django el saldo, el premio y el estado de la moneda de hoy.
    this.aviso.set('');
    this.api.obtenerRecompensas(this.retoId()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (estado) => this.estado.set(estado),
      error: (error) => this.aviso.set(mensajeError(error)),
    });
  }

  protected editar(evento: Event): void {
    this.borrador.set((evento.target as HTMLInputElement).value);
  }

  protected aplicar(operacion: OperacionRecompensas): void {
    // Los tres botones envían una acción a Django: guardar el premio, ganar o canjear.
    if (this.ocupado()) return;
    this.ocupado.set(true);
    this.aviso.set('');
    this.api.modificarRecompensas(this.retoId(), operacion).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.ocupado.set(false)),
    ).subscribe({
      next: (estado) => {
        // La pantalla se actualiza con el saldo que devuelve el servidor.
        this.estado.set(estado);
        if (operacion.accion === 'ganar') this.aviso.set('Moneda ganada.');
        if (operacion.accion === 'guardar-premio') this.aviso.set('Premio guardado.');
        if (operacion.accion === 'canjear') this.aviso.set(`¡Premio canjeado! ${estado.premio}.`);
      },
      error: (error) => this.aviso.set(mensajeError(error)),
    });
  }
}
