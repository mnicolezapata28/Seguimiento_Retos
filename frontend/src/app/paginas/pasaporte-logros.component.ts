import { Component, computed, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonButton, IonIcon } from '@ionic/angular';
import { flagOutline, footstepsOutline, trophyOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { SelloPasaporte } from '../core/modelos';
import { mensajeError, RetosApi } from '../core/retos-api.service';

@Component({
  selector: 'app-pasaporte-logros',
  imports: [IonButton, IonIcon],
  styles: `
    .pasaporte { margin: 12px 8px; border-radius: 16px; overflow: hidden; background: var(--ion-background-color); }
    header { background: #153d65; color: white; padding: 16px; }
    h2 { margin: 0 0 6px; font-size: 1.25rem; }
    header p { margin: 0; color: #d4e8ff; }
    .sellos { list-style: none; padding: 0; margin: 0; }
    .sello { display: grid; grid-template-columns: 52px minmax(0, 1fr); align-items: center;
      gap: 12px; padding: 14px 12px; border: 1px solid var(--ion-color-light-shade, #e3eaf1); border-top: 0; }
    .sello h3, .sello p { margin: 0 0 4px; }
    .sello h3 { font-size: 1rem; font-weight: 700; }
    .sello p { font-size: .875rem; }
    .marca { display: grid; place-items: center; aspect-ratio: 1; border: 2px dashed currentColor;
      border-radius: 50%; background: #edf1f6; color: #526479; }
    .marca ion-icon { font-size: 1.5rem; }
    .disponible .marca, .coleccionado .marca { background: #dbeeff; color: #16558f; }
    [data-sello="mitad"]:is(.disponible,.coleccionado) .marca { background: #d6f1e7; color: #186047; }
    [data-sello="semana-completa"]:is(.disponible,.coleccionado) .marca { background: #ffebbc; color: #765009; }
    .coleccionado .marca { border-style: solid; }
    .nuevo .marca { animation: sellar 340ms ease-out; }
    .estado { font-size: .8rem; color: var(--ion-color-medium-shade); }
    .coleccionado .estado { color: var(--ion-color-success-shade); font-weight: 700; }
    ion-button { margin: 4px 0 0; }
    .mensaje { padding: 0 12px; }
    @keyframes sellar { from { transform: scale(1.24) rotate(-12deg); opacity: .5; } to { transform: scale(1); opacity: 1; } }
    @media (prefers-reduced-motion: reduce) { .nuevo .marca { animation: none; } }
  `,
  template: `
    <section class="pasaporte">
      <header>
        <h2>Pasaporte de logros</h2>
        @if (sellos(); as lista) {
          <p aria-live="polite">{{ coleccionados() }} de {{ lista.length }} sellos coleccionados</p>
        }
      </header>
      @if (sellos(); as lista) {
        <ul class="sellos">
          @for (sello of lista; track sello.codigo) {
            <li class="sello" [attr.data-sello]="sello.codigo" [class.disponible]="sello.desbloqueado"
              [class.coleccionado]="sello.coleccionado" [class.nuevo]="ultimoSello() === sello.codigo">
              <span class="marca" aria-hidden="true"><ion-icon [icon]="iconos[sello.codigo]"></ion-icon></span>
              <div>
                <h3>{{ sello.nombre }}</h3>
                <p>{{ sello.requisito }}</p>
                @if (sello.coleccionado) {
                  <span class="estado">✓ Coleccionado</span>
                } @else if (sello.desbloqueado) {
                  <ion-button size="small" [attr.aria-label]="'Coleccionar ' + sello.nombre"
                    [disabled]="guardando()" (click)="coleccionar(sello)">Coleccionar</ion-button>
                } @else {
                  <span class="estado">Bloqueado</span>
                }
              </div>
            </li>
          }
        </ul>
      } @else if (!error()) {
        <p class="mensaje" role="status">Cargando sellos…</p>
      }
      @if (error(); as mensaje) {
        <div class="mensaje" role="status">
          <p>{{ mensaje }}</p>
          @if (!sellos()) {
            <ion-button size="small" fill="outline" (click)="cargar()">Reintentar</ion-button>
          }
        </div>
      }
    </section>
  `,
})
export class PasaporteLogrosComponent implements OnInit {
  private readonly api = inject(RetosApi);
  private readonly destroyRef = inject(DestroyRef);
  readonly retoId = input.required<number>();

  protected readonly iconos: Record<SelloPasaporte['codigo'], string> = {
    'primer-avance': footstepsOutline,
    mitad: flagOutline,
    'semana-completa': trophyOutline,
  };
  protected readonly sellos = signal<SelloPasaporte[] | null>(null);
  protected readonly coleccionados = computed(() => this.sellos()?.filter((sello) => sello.coleccionado).length ?? 0);
  protected readonly guardando = signal(false);
  protected readonly ultimoSello = signal<SelloPasaporte['codigo'] | null>(null);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.error.set(null);
    this.api.obtenerPasaporte(this.retoId()).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (sellos) => this.sellos.set(sellos),
      error: (error) => this.error.set(mensajeError(error)),
    });
  }

  protected coleccionar(sello: SelloPasaporte): void {
    this.guardando.set(true);
    this.error.set(null);
    this.api.coleccionarSello(this.retoId(), sello.codigo).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.guardando.set(false)),
    ).subscribe({
      next: (sellos) => {
        this.ultimoSello.set(sello.codigo);
        this.sellos.set(sellos);
      },
      error: (error) => this.error.set(mensajeError(error)),
    });
  }
}
