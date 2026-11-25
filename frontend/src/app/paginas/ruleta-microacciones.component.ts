import { Component, computed, DestroyRef, inject, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle } from '@ionic/angular';
import { map, Subscription, takeWhile, timer } from 'rxjs';

import { giroHasta, segundosRestantes } from '../core/microaccion';

const ACCIONES = [
  { nombre: 'Divide', ejercicio: 'Escribe tres pasos pequeños para tu reto y elige el primero que puedes hacer hoy.' },
  { nombre: 'Desbloquea', ejercicio: 'Escribe qué te está frenando y una solución que puedas probar hoy.' },
  { nombre: 'Actúa', ejercicio: 'Haz un paso que puedas empezar ahora y anota qué dejaste listo.' },
];
const DURACION = 60;

@Component({
  selector: 'app-ruleta-microacciones',
  imports: [IonButton, IonCard, IonCardContent, IonCardHeader, IonCardTitle],
  styles: `
    ion-card { margin: 12px 8px; }
    .ruleta { position: relative; width: min(100%, 180px); margin: 18px auto; }
    .flecha { position: absolute; inset: -8px 0 auto; margin: auto; z-index: 1; width: 0;
      border: 9px solid transparent; border-top: 15px solid #112945; }
    .rueda { position: relative; aspect-ratio: 1; border-radius: 50%; color: white;
      background: conic-gradient(#164399 0deg 120deg, #096c69 120deg 240deg, #943c69 240deg 360deg);
      transition: transform 680ms cubic-bezier(.15,.75,.25,1); }
    .rueda span { position: absolute; font-size: .78rem; font-weight: 700; transform: translate(-50%, -50%); }
    .divide { inset: 32% auto auto 75%; } .desbloquea { inset: 76% auto auto 50%; }
    .actua { inset: 32% auto auto 25%; }
    .accion { margin-top: 12px; padding: 12px; border-radius: 10px; background: rgba(var(--ion-color-primary-rgb), .08); }
    .accion h2 { font-size: 1.1rem; margin: 0 0 4px; }
    .reloj { display: block; font-size: 1.8rem; font-weight: 700; font-variant-numeric: tabular-nums; margin-top: 6px; }
    label { display: block; margin-top: 12px; }
    textarea { width: 100%; border: 1px solid var(--ion-color-medium); border-radius: 8px;
      padding: 8px; margin-top: 4px; color: inherit; background: transparent; }
    @media (prefers-reduced-motion: reduce) { .rueda { transition: none; } }
  `,
  template: `
    <ion-card>
      <ion-card-header><ion-card-title>Ruleta de microacciones</ion-card-title></ion-card-header>
      <ion-card-content>
        <p>Gira para descubrir un paso de un minuto para tu reto.</p>
        <div class="ruleta" aria-hidden="true">
          <div class="flecha"></div>
          <div class="rueda" [style.transform]="'rotate(' + giro() + 'deg)'">
            <span class="divide">Divide</span><span class="desbloquea">Desbloquea</span><span class="actua">Actúa</span>
          </div>
        </div>
        <ion-button expand="block" [disabled]="estado() === 'enCurso'" (click)="girar()">{{ accion() ? 'Volver a girar' : 'Girar ruleta' }}</ion-button>
        @if (accion(); as elegida) {
          <section class="accion">
            <h2>{{ elegida.nombre }}</h2>
            <p>{{ elegida.ejercicio }}</p>
            @switch (estado()) {
              @case ('lista') { <ion-button fill="clear" (click)="empezar()">Iniciar 1 minuto</ion-button> }
              @case ('enCurso') {
                <span class="reloj" role="timer">{{ reloj() }}</span>
                <ion-button fill="clear" (click)="terminar()">Terminé</ion-button>
              }
              @case ('terminada') {
                <label for="resultado-microaccion">¿Qué lograste?</label>
                <textarea id="resultado-microaccion" rows="2" maxlength="190" [value]="nota()"
                  (input)="nota.set($any($event.target).value)"></textarea>
                <ion-button expand="block" [disabled]="!nota().trim()" (click)="enviarAAvances()">Pasar a la bitácora</ion-button>
              }
            }
          </section>
        }
      </ion-card-content>
    </ion-card>
  `,
})
export class RuletaMicroaccionesComponent {
  private readonly destroyRef = inject(DestroyRef);
  private cuenta?: Subscription;
  readonly completar = output<string>();

  protected readonly giro = signal(0);
  protected readonly accion = signal<(typeof ACCIONES)[number] | null>(null);
  protected readonly estado = signal<'lista' | 'enCurso' | 'terminada'>('lista');
  protected readonly nota = signal('');
  private readonly segundos = signal(DURACION);
  protected readonly reloj = computed(() => {
    const segundos = this.segundos();
    return `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;
  });

  protected girar(): void {
    const opcion = Math.floor(Math.random() * ACCIONES.length);
    this.giro.update((actual) => giroHasta(actual, opcion));
    this.accion.set(ACCIONES[opcion]);
    this.estado.set('lista');
    this.nota.set('');
  }

  protected empezar(): void {
    const fin = Date.now() + DURACION * 1000;
    this.segundos.set(DURACION);
    this.estado.set('enCurso');
    this.cuenta = timer(0, 250).pipe(
      map(() => segundosRestantes(fin, Date.now())),
      takeWhile((segundos) => segundos > 0, true),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((segundos) => {
      this.segundos.set(segundos);
      if (segundos === 0) this.terminar();
    });
  }

  protected terminar(): void {
    this.cuenta?.unsubscribe();
    this.estado.set('terminada');
  }

  protected enviarAAvances(): void {
    this.completar.emit(`Microacción (${this.accion()?.nombre}): ${this.nota().trim()}`);
  }
}
