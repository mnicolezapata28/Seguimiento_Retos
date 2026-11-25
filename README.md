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

## Funcionalidad propia · Plan B

Cada reto puede guardar una alternativa más pequeña para los días difíciles. Por ejemplo, «Si hoy no puedo leer un capítulo, leo cinco páginas».

1. Abre un reto, toca **Plan B**, escribe tu alternativa y pulsa **Guardar Plan B**.
2. Cuando hagas esa alternativa, pulsa **Usar Plan B**. La app coloca el texto en **Avances**.
3. Revisa la nota y el porcentaje que registras. Pulsa **Registrar avance** para añadirla a la bitácora.

El Plan B se guarda con el reto en MySQL y está disponible en web y Android. Así puedes tener una alternativa distinta para cada reto y registrar lo que realmente hiciste.

| Archivo | Responsabilidad |
| --- | --- |
| [`plan-b.component.ts`](frontend/src/app/paginas/plan-b.component.ts) y [`reto-detalle.page.ts`](frontend/src/app/paginas/reto-detalle.page.ts) | Editan la alternativa y la llevan al formulario de avances. |
| [`modelos.ts`](frontend/src/app/core/modelos.ts) y [`retos-api.service.ts`](frontend/src/app/core/retos-api.service.ts) | Leen y guardan `plan_b` en la API del reto. |
| [`models.py`](backend/retos/models.py), [`serializers.py`](backend/retos/serializers.py) y [`0004_reto_plan_b.py`](backend/retos/migrations/0004_reto_plan_b.py) | Guardan y validan el Plan B de cada reto. |
| [`test_plan_b.py`](backend/retos/test_plan_b.py) | Verifica el guardado, el límite de longitud y la separación entre retos. |

| Web | Android · Pixel 6 |
| --- | --- |
| ![Alternativa guardada en la web](documentacion/evidencias/frontend/09-plan-b-web.png) | ![Alternativa visible en Android](documentacion/evidencias/frontend/09-plan-b-android.png) |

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

La guía base quedó en el commit `a3e3524`. El informe reúne las evidencias de la guía, la **Tarjeta de progreso** y **Plan B**. [Informe de evidencias](documentacion/entrega-frontend-2026-11-18.md)
