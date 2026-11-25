import { Component, computed, input, signal } from '@angular/core';
import {
  IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
  IonProgressBar, IonRange,
} from '@ionic/angular';

import { avanceTrasDias, proyectarSemana } from '../core/proyeccion-semanal';
import { META, SemanaEvaluada, fechaCorta } from '../core/semaforo';

@Component({
  selector: 'app-simulador-semanal',
  imports: [
    IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
    IonProgressBar, IonRange,
  ],
  styles: `
    ion-card { margin: 12px 8px; }
    .dias { display: flex; flex-wrap: wrap; gap: 4px; margin: 8px 0 12px; }
    .resultado { display: grid; gap: 4px; margin-top: 12px; }
    .ruta { display: flex; flex-wrap: wrap; gap: 6px; padding: 0; margin: 6px 0 0; list-style: none; }
    .ruta li { display: grid; padding: 4px 10px; border-radius: 8px; background: rgba(var(--ion-color-primary-rgb), 0.09); }
    .ruta strong { color: var(--ion-color-primary); }
  `,
  template: `
    <ion-card>
      <ion-card-header>
        <ion-card-subtitle>Semana {{ semana().semana }} · {{ semana().porcentaje }} % registrado</ion-card-subtitle>
        <ion-card-title>Simulador de recuperación</ion-card-title>
      </ion-card-header>
      <ion-card-content>
        @if (semana().porcentaje < meta) {
          <p>Elige los días en los que puedes avanzar hasta el cierre.</p>
          <div class="dias" role="group" aria-label="Días disponibles para avanzar">
            @for (dia of dias(); track dia) {
              <ion-button size="small" color="primary" [fill]="diasExcluidos().has(dia) ? 'outline' : 'solid'"
                [attr.aria-pressed]="!diasExcluidos().has(dia)" (click)="alternarDia(dia)">
                {{ fechaCorta(dia) }}
              </ion-button>
            }
          </div>
          @if (proyeccion().ritmoMinimo !== null) {
            <p>Ritmo mínimo para llegar a la meta: <strong>{{ proyeccion().ritmoMinimo }} puntos por día.</strong></p>
            <ion-range label="Ritmo de prueba" labelPlacement="stacked" [min]="0" [max]="meta"
              [value]="proyeccion().ritmoDiario" (ionInput)="cambiarRitmo($event.detail.value)">
              <span slot="end">{{ proyeccion().ritmoDiario }} puntos/día</span>
            </ion-range>
            @if (ritmo() !== null) {
              <ion-button size="small" fill="clear" (click)="ritmo.set(null)">Usar ritmo mínimo</ion-button>
            }
          } @else {
            <p>Selecciona al menos un día para calcular el ritmo mínimo.</p>
          }
          <div class="resultado" aria-live="polite">
            <strong>Cierre proyectado: {{ proyeccion().cierre }} %</strong>
            @if (proyeccion().faltante === 0) {
              <p>Con este ritmo alcanzas la meta semanal.</p>
            } @else {
              <p>Te faltarían {{ proyeccion().faltante }} puntos para llegar a la meta.</p>
            }
            <ion-progress-bar aria-label="Avance proyectado" [value]="proyeccion().cierre / meta"
              [color]="proyeccion().faltante === 0 ? 'success' : 'primary'"></ion-progress-bar>
          </div>
          @if (ruta().length) {
            <p class="resultado"><strong>Ruta día por día</strong></p>
            <ol class="ruta" aria-label="Avance acumulado por fecha">
              @for (paso of ruta(); track paso.dia) {
                <li><span>{{ fechaCorta(paso.dia) }}</span><strong>{{ paso.avance }} %</strong></li>
              }
            </ol>
          }
        } @else {
          <p>Ya alcanzaste la meta de esta semana.</p>
        }
      </ion-card-content>
    </ion-card>
  `,
})
export class SimuladorSemanalComponent {
  readonly semana = input.required<SemanaEvaluada>();

  protected readonly meta = META;
  protected readonly fechaCorta = fechaCorta;
  protected readonly diasExcluidos = signal(new Set<string>());
  protected readonly ritmo = signal<number | null>(null);

  protected readonly dias = computed(() => {
    const semana = this.semana();
    const fin = new Date(`${semana.fecha_fin}T00:00:00Z`);
    return Array.from({ length: semana.diasRestantes + 1 }, (_, indice) => {
      const dia = new Date(fin);
      dia.setUTCDate(fin.getUTCDate() - semana.diasRestantes + indice);
      return dia.toISOString().slice(0, 10);
    });
  });

  private readonly diasDisponibles = computed(() =>
    this.dias().filter((dia) => !this.diasExcluidos().has(dia)),
  );

  protected readonly proyeccion = computed(() =>
    proyectarSemana(this.semana().porcentaje, this.diasDisponibles().length, this.ritmo()),
  );

  protected readonly ruta = computed(() => {
    const avance = this.semana().porcentaje;
    const { ritmoDiario } = this.proyeccion();
    return this.diasDisponibles().map((dia, indice) => ({
      dia,
      avance: avanceTrasDias(avance, ritmoDiario, indice + 1),
    }));
  });

  protected alternarDia(dia: string): void {
    const excluidos = new Set(this.diasExcluidos());
    if (!excluidos.delete(dia)) {
      excluidos.add(dia);
    }
    this.diasExcluidos.set(excluidos);
  }

  protected cambiarRitmo(valor: unknown): void {
    // Ionic también emite ionInput cuando se actualiza el valor del control desde la plantilla.
    if (typeof valor === 'number' && valor !== this.proyeccion().ritmoDiario) {
      this.ritmo.set(valor);
    }
  }
}
