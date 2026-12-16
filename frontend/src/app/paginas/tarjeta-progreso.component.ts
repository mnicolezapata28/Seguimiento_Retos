import { Component, computed, input, signal } from '@angular/core';
import { IonButton, IonIcon } from '@ionic/angular';
import { copyOutline } from 'ionicons/icons';

import { textoResumen } from '../core/resumen-reto';
import { ETIQUETA_SEMAFORO, SemanaEvaluada, fechaCorta } from '../core/semaforo';

@Component({
  selector: 'app-tarjeta-progreso',
  imports: [IonButton, IonIcon],
  styles: `
    .resumen { padding: 12px; }
    label { display: grid; gap: 6px; font-size: .875rem; }
    select { min-height: 42px; padding: 0 12px; border: 1px solid var(--ion-color-light-shade, #dce7f3);
      border-radius: 10px; background: var(--ion-background-color); color: inherit; font-size: 1rem; }
    .tarjeta { margin: 12px 0; padding: 18px; border-radius: 16px;
      background: linear-gradient(140deg, #102e50, #114f79); color: #fff; }
    .tarjeta h2 { font-size: 1.25rem; margin: 0 0 8px; overflow-wrap: anywhere; }
    .tarjeta p { margin: 0; color: #d8e9fb; }
    .valor { display: block; font-size: clamp(2.5rem, 9vw, 3.5rem); line-height: 1.2; margin: 12px 0 6px; }
    .barra { height: 7px; border-radius: 6px; background: #376387; overflow: hidden; margin-bottom: 10px; }
    .barra span { display: block; height: 100%; border-radius: inherit; background: #80dfcf; }
    .estado { font-size: .875rem; }
    .mensaje { margin: 8px 0 0; }
    textarea { margin-top: 8px; width: 100%; min-height: 7rem; padding: 8px; border-radius: 8px;
      background: var(--ion-background-color); color: inherit; border: 1px solid var(--ion-color-medium); }
  `,
  template: `
    <section class="resumen" aria-label="Resumen semanal del reto">
      @if (semana(); as elegida) {
        <label>Semana del resumen
          <select (change)="elegir($event)">
            @for (opcion of disponibles(); track opcion.id) {
              <option [value]="opcion.id" [selected]="opcion.id === elegida.id">Semana {{ opcion.semana }}</option>
            }
          </select>
        </label>
        <article class="tarjeta">
          <h2>{{ titulo() }}</h2>
          <p>Semana {{ elegida.semana }} · {{ fechaCorta(elegida.fecha_inicio) }} al {{ fechaCorta(elegida.fecha_fin) }}</p>
          <strong class="valor">{{ elegida.porcentaje }} %</strong>
          <div class="barra" aria-hidden="true"><span [style.width.%]="elegida.porcentaje"></span></div>
          <p class="estado">{{ estados[elegida.semaforo] }}</p>
        </article>
        <ion-button expand="block" (click)="copiar(elegida)">
          <ion-icon slot="start" [icon]="iconoCopiar" aria-hidden="true"></ion-icon> Copiar resumen
        </ion-button>
        @if (mensaje(); as aviso) { <p class="mensaje" role="status">{{ aviso }}</p> }
        @if (textoManual(); as texto) {
          <textarea readonly aria-label="Texto del resumen" [value]="texto"></textarea>
        }
      } @else {
        <p>El resumen estará disponible cuando empiece una semana del reto.</p>
      }
    </section>
  `,
})
export class TarjetaProgresoComponent {
  // El detalle del reto entrega el título y los datos semanales que ya consultó.
  readonly titulo = input.required<string>();
  readonly semanas = input.required<SemanaEvaluada[]>();
  private readonly seleccion = signal<number | null>(null);

  protected readonly iconoCopiar = copyOutline;
  protected readonly fechaCorta = fechaCorta;
  protected readonly estados = ETIQUETA_SEMAFORO;
  protected readonly mensaje = signal('');
  protected readonly textoManual = signal('');
  // Ofrece las semanas que ya comenzaron. Al abrir la pestaña muestra la última disponible.
  protected readonly disponibles = computed(() => this.semanas().filter((semana) => semana.semaforo !== 'PENDIENTE'));
  protected readonly semana = computed(() => {
    const semanas = this.disponibles();
    return semanas.find((semana) => semana.id === this.seleccion()) ?? semanas.at(-1);
  });

  protected elegir(event: Event): void {
    // Al cambiar el selector, Angular recalcula la semana y actualiza la tarjeta.
    this.seleccion.set(Number((event.target as HTMLSelectElement).value));
    this.mensaje.set('');
    this.textoManual.set('');
  }

  protected async copiar(semana: SemanaEvaluada): Promise<void> {
    const texto = textoResumen(this.titulo(), semana);
    // Primero intenta copiar al portapapeles. Si la copia falla, ofrece el texto para copiarlo a mano.
    try {
      await navigator.clipboard.writeText(texto);
    } catch {
      if (!this.copiarDesdeSeleccion(texto)) {
        this.textoManual.set(texto);
        this.mensaje.set('Selecciona el texto para copiarlo.');
        return;
      }
    }
    this.textoManual.set('');
    this.mensaje.set('Resumen copiado. Ya puedes pegarlo.');
  }

  private copiarDesdeSeleccion(texto: string): boolean {
    const entrada = document.createElement('textarea');
    const foco = document.activeElement;
    entrada.value = texto;
    entrada.readOnly = true;
    entrada.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none';
    document.body.append(entrada);
    try {
      entrada.focus();
      entrada.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      entrada.remove();
      if (foco instanceof HTMLElement) foco.focus();
    }
  }
}
