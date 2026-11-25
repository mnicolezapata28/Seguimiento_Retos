import { Component, DestroyRef, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonButton, IonIcon } from '@ionic/angular';
import { gitBranchOutline } from 'ionicons/icons';
import { finalize } from 'rxjs';

import { Reto } from '../core/modelos';
import { mensajeError, RetosApi } from '../core/retos-api.service';

@Component({
  selector: 'app-plan-b',
  imports: [IonButton, IonIcon],
  styles: `
    section { padding: 12px; }
    header { display: flex; align-items: flex-start; gap: 12px; margin-bottom: 14px;
      padding: 16px; border-radius: 14px; background: #fff1d5; color: #553819; }
    header ion-icon { font-size: 26px; flex-shrink: 0; }
    h2 { margin: 0 0 4px; font-size: 1.2rem; }
    p { margin: 0; }
    label { display: grid; gap: 6px; font-weight: 600; }
    textarea { box-sizing: border-box; width: 100%; padding: 10px; border-radius: 10px;
      border: 1px solid var(--ion-color-medium); color: inherit; background: var(--ion-background-color); font: inherit; font-weight: 400; }
    .acciones { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .mensaje { margin-top: 8px; }
  `,
  template: `
    <section aria-label="Alternativa para el reto">
      <header>
        <ion-icon [icon]="icono" aria-hidden="true"></ion-icon>
        <div><h2>Plan B</h2><p>Elige un paso más pequeño para los días difíciles.</p></div>
      </header>
      <label>Mi alternativa
        <textarea rows="3" maxlength="200" [value]="borrador()" [disabled]="guardando()"
          placeholder="Si hoy no puedo leer un capítulo, leo cinco páginas."
          (input)="editar($event)"></textarea>
      </label>
      <div class="acciones">
        <ion-button size="small" [disabled]="guardando() || !cambio()" (click)="guardar()">Guardar Plan B</ion-button>
        @if (plan()) {
          <ion-button size="small" fill="outline" [disabled]="guardando() || cambio()"
            (click)="usar.emit(plan())">Usar Plan B</ion-button>
        }
      </div>
      @if (mensaje(); as aviso) { <p class="mensaje" role="status">{{ aviso }}</p> }
    </section>
  `,
})
export class PlanBComponent {
  private readonly api = inject(RetosApi);
  private readonly destroyRef = inject(DestroyRef);
  readonly reto = input.required<Reto>();
  readonly guardado = output<void>();
  readonly usar = output<string>();

  protected readonly icono = gitBranchOutline;
  protected readonly plan = linkedSignal(() => this.reto().plan_b);
  protected readonly borrador = linkedSignal(() => this.plan());
  protected readonly cambio = computed(() => this.borrador().trim() !== this.plan());
  protected readonly guardando = signal(false);
  protected readonly mensaje = signal('');

  protected editar(evento: Event): void {
    this.borrador.set((evento.target as HTMLTextAreaElement).value);
    this.mensaje.set('');
  }

  protected guardar(): void {
    if (this.guardando() || !this.cambio()) return;
    this.guardando.set(true);
    this.api.guardarPlanB(this.reto().id, this.borrador().trim()).pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.guardando.set(false)),
    ).subscribe({
      next: (reto) => {
        this.plan.set(reto.plan_b);
        this.mensaje.set('Plan B guardado.');
        this.guardado.emit();
      },
      error: (error) => this.mensaje.set(mensajeError(error)),
    });
  }
}
