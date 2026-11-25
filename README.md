# Seguimiento de Retos

Aplicación de seguimiento semanal con Ionic, Angular y Capacitor. Django y MySQL gestionan los retos, las tareas semanales y la bitácora.

## Funcionalidad propia · Tarjeta de progreso

La **Tarjeta de progreso** prepara un resumen del reto para mostrarlo o compartirlo. Reúne el nombre, las fechas, el porcentaje y el estado de la semana que elijas. Se inspira en los resúmenes de actividad que se pueden compartir desde Strava. [Documentación de Strava](https://support.strava.com/en-us/articles/15401840-sharing-your-strava-activities)

1. Abre un reto y toca **Resumen**.
2. Elige la semana que quieres mostrar. La tarjeta se actualiza con el avance registrado en esa semana.
3. Pulsa **Copiar resumen**. Puedes pegar el texto en un mensaje o en un informe.

Por ejemplo, elige la semana 7 de «Plan de lectura semanal». La tarjeta muestra **50 %**, las fechas del 16 al 22 de noviembre y el estado **Incompleta**.

### Archivos modificados

| Archivo | Responsabilidad |
| --- | --- |
| [`reto-detalle.page.ts`](frontend/src/app/paginas/reto-detalle.page.ts) | Añade **Resumen** y entrega el reto y su seguimiento semanal a la tarjeta. |
| [`tarjeta-progreso.component.ts`](frontend/src/app/paginas/tarjeta-progreso.component.ts) | Muestra la tarjeta, permite elegir la semana y copia el resumen. |
| [`resumen-reto.ts`](frontend/src/app/core/resumen-reto.ts) y [`resumen-reto.spec.ts`](frontend/src/app/core/resumen-reto.spec.ts) | Formatean y prueban el texto que llega al portapapeles. |

### Capturas

| Web | Android · Pixel 6 |
| --- | --- |
| ![Tarjeta y copia del resumen en la web](documentacion/evidencias/frontend/08-resumen-web.png) | ![Tarjeta y copia del resumen en Android](documentacion/evidencias/frontend/08-resumen-android.png) |

## Ejecutar y comprobar

Desde `backend`, con MySQL iniciado y el entorno del proyecto configurado:

```powershell
.\.venv\Scripts\python.exe manage.py migrate
.\.venv\Scripts\python.exe manage.py test retos
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

Desde `frontend`, inicia el servidor web en otra terminal y abre `http://localhost:8100`:

```powershell
ionic.cmd serve --project=frontend --port=8100
```

Para verificar y actualizar la APK, ejecuta desde `frontend` y después pulsa **Run** para el módulo **app** en Android Studio:

```powershell
npm.cmd run build
npm.cmd test -- --watch=false
npx.cmd cap sync android
```

La guía base quedó en el commit `a3e3524`. El informe reúne las cinco evidencias de la guía y la prueba de la **Tarjeta de progreso**. [Informe de evidencias](documentacion/entrega-frontend-2026-11-18.md)
