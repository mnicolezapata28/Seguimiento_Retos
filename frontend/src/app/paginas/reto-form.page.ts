import { Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonList,
  IonNote,
  IonSelect,
  IonSelectOption,
  IonText,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { repeatOutline } from 'ionicons/icons';

import { EstadoReto } from '../core/modelos';
import { RetosApi, mensajeError } from '../core/retos-api.service';
import { prepararCopia } from '../core/repetir-reto';
import { hoyIso } from '../core/semaforo';
import { SeguimientoService } from '../core/seguimiento.service';

@Component({
  selector: 'app-reto-form',
  imports: [
    ReactiveFormsModule, IonBackButton, IonButton, IonButtons, IonContent, IonHeader, IonInput,
    IonItem, IonList, IonNote, IonSelect, IonSelectOption, IonText, IonTextarea, IonTitle,
    IonToolbar, IonIcon,
  ],
  styles: `
    .origen { display: flex; align-items: flex-start; gap: 12px; margin: 12px;
      padding: 16px; border-radius: 14px; background: rgba(var(--ion-color-primary-rgb), .09); }
    .origen ion-icon { color: var(--ion-color-primary); font-size: 24px; flex-shrink: 0; }
    .origen strong { display: block; margin: 2px 0 6px; }
    .origen p { margin: 0; }
  `,
  template: `
    <ion-header>
      <ion-toolbar color="primary">
        <ion-buttons slot="start">
          <ion-back-button [defaultHref]="rutaRegreso"></ion-back-button>
        </ion-buttons>
        <ion-title>{{ idOrigen ? 'Repetir reto' : 'Nuevo reto' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      @if (cargandoOrigen()) {
        <p role="status">Cargando el reto de origen…</p>
      } @else if (errorOrigen(); as error) {
        <p role="alert">{{ error }}</p>
      } @else if (tituloOrigen(); as titulo) {
        <div class="origen">
          <ion-icon [icon]="iconoRepetir" aria-hidden="true"></ion-icon>
          <div>
            <p>Nuevo intento de</p>
            <strong>{{ titulo }}</strong>
            <p>Revisa las fechas antes de guardar. Las semanas del nuevo intento comienzan en 0 %.</p>
          </div>
        </div>
      }
      <form [formGroup]="form" (ngSubmit)="guardar()" [hidden]="cargandoOrigen() || !!errorOrigen()">
        <ion-list>
          <ion-item>
            <ion-input label="Título" labelPlacement="stacked" formControlName="titulo"
              [maxlength]="150" placeholder="Ej.: Leer 10 libros"></ion-input>
          </ion-item>
          <ion-item>
            <ion-textarea label="Descripción" labelPlacement="stacked"
              formControlName="descripcion" [autoGrow]="true"></ion-textarea>
          </ion-item>
          <ion-item>
            <ion-input label="Fecha de inicio" labelPlacement="stacked" type="date"
              formControlName="fecha_inicio"></ion-input>
          </ion-item>
          <ion-item>
            <ion-input label="Fecha de fin (opcional)" labelPlacement="stacked" type="date"
              formControlName="fecha_fin"></ion-input>
          </ion-item>
          <ion-item>
            <ion-select label="Estado" labelPlacement="stacked" formControlName="estado"
              interface="popover">
              <ion-select-option value="PENDIENTE">Pendiente</ion-select-option>
              <ion-select-option value="EN_CURSO">En curso</ion-select-option>
              <ion-select-option value="COMPLETADO">Completado</ion-select-option>
            </ion-select>
          </ion-item>
        </ion-list>

        @if (form.controls.titulo.invalid && form.controls.titulo.touched) {
          <ion-text color="danger"><p>El título es obligatorio.</p></ion-text>
        }

        <ion-note>
          Al guardar se crean automáticamente las tareas semanales desde la semana actual hasta la 15.
        </ion-note>

        <ion-button expand="block" type="submit" [disabled]="form.invalid || guardando()">
          {{ idOrigen ? 'Crear nuevo intento' : 'Guardar reto' }}
        </ion-button>
      </form>
    </ion-content>
  `,
})
export class RetoFormPage implements OnInit {
  private readonly api = inject(RetosApi);
  private readonly seguimiento = inject(SeguimientoService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastController);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly idOrigen = inject(ActivatedRoute).snapshot.paramMap.get('id');
  protected readonly rutaRegreso = this.idOrigen ? '/retos/' + this.idOrigen : '/retos';
  protected readonly iconoRepetir = repeatOutline;
  protected readonly cargandoOrigen = signal(!!this.idOrigen);
  protected readonly tituloOrigen = signal<string | null>(null);
  protected readonly errorOrigen = signal<string | null>(null);

  protected readonly guardando = signal(false);

  protected readonly form = new FormGroup({
    titulo: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(150)],
    }),
    descripcion: new FormControl('', { nonNullable: true }),
    fecha_inicio: new FormControl(hoyIso(), { nonNullable: true, validators: [Validators.required] }),
    fecha_fin: new FormControl('', { nonNullable: true }),
    estado: new FormControl<EstadoReto>('EN_CURSO', { nonNullable: true }),
  });

  ngOnInit(): void {
    if (!this.idOrigen) return;
    this.api.obtenerReto(Number(this.idOrigen)).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (origen) => {
        const datos = prepararCopia(origen, hoyIso());
        this.form.patchValue({ ...datos, fecha_fin: datos.fecha_fin ?? '' });
        this.tituloOrigen.set(origen.titulo);
        this.cargandoOrigen.set(false);
      },
      error: (error) => {
        this.errorOrigen.set(mensajeError(error));
        this.cargandoOrigen.set(false);
      },
    });
  }

  protected guardar(): void {
    if (this.guardando() || this.cargandoOrigen() || this.errorOrigen()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valor = this.form.getRawValue();
    this.guardando.set(true);
    this.api.crearReto({ ...valor, fecha_fin: valor.fecha_fin || null }).subscribe({
      next: (reto) => {
        this.guardando.set(false);
        this.seguimiento.recargar();
        void this.router.navigate(['/retos', reto.id], { replaceUrl: true });
      },
      error: async (e) => {
        this.guardando.set(false);
        const aviso = await this.toast.create({
          message: mensajeError(e), color: 'danger', duration: 4000,
        });
        await aviso.present();
      },
    });
  }
}
