# Práctica 04 de frontend Ionic y Android

Seguimiento de Retos · 18 de noviembre de 2026

La aplicación usa el mismo código Angular e Ionic en Chrome y en Android. Permite crear retos, seguir las semanas del calendario, registrar avances y ver alertas. Django genera las tareas semanales y controla qué semanas se pueden editar.

## Evidencias de entrega

| Evidencia | Resultado comprobado | Archivos |
| --- | --- | --- |
| 1. Backend | Django creó las semanas 7 a 15 para el reto previo y la segunda ejecución creó 0 duplicados. Las 5 pruebas pasaron en MySQL. | [Pruebas de Django](evidencias/frontend/01-pruebas-django.txt) · [API de tareas](evidencias/frontend/01-api-tareas.png) |
| 2. Angular | La compilación de producción terminó y las 8 pruebas del semáforo pasaron. | [Compilación](evidencias/frontend/02-angular-build.txt) · [Pruebas de Angular](evidencias/frontend/02-angular-pruebas.txt) |
| 3. Web | Se creó «Plan de lectura semanal», se guardó la semana 7 al 50 % y se registró un avance. Se comprobó la búsqueda y el rechazo de fechas inválidas. | [Lista](evidencias/frontend/03-web-lista.png) · [Semana guardada](evidencias/frontend/03-web-semanas-guardadas.png) · [Avance](evidencias/frontend/03-web-avance.png) · [Validación](evidencias/frontend/03-web-validacion.png) |
| 4. Android | La APK de depuración compiló con Gradle y se instaló en el Pixel 6. Se creó «Rutina de ejercicio semanal», se guardó la semana 7 al 60 % y se comprobó la bitácora, la búsqueda, la validación y el gesto de recarga. | [Lista](evidencias/frontend/04-android-lista.png) · [Semana guardada](evidencias/frontend/04-android-semanas-guardadas.png) · [Semana 15](evidencias/frontend/04-android-semana-15.png) · [Avance](evidencias/frontend/04-android-avance.png) · [Validación](evidencias/frontend/04-android-validacion.png) |
| 5. Cierre y alertas | Desde el administrador se simularon cierres con 5 %, 50 % y 100 %. Se comprobó el riesgo al 5 % a un día del cierre, el aviso rojo, la campana y el rechazo HTTP 400 en Swagger. Un cambio de fecha en una sesión de prueba hizo que la semana cambiara a rojo sin recargar. El reto temporal se retiró. | [Aviso rojo](evidencias/frontend/05-aviso-rojo.png) · [Alertas](evidencias/frontend/05-alertas.png) · [Semáforo](evidencias/frontend/05-semaforo-cierre.png) · [HTTP 400](evidencias/frontend/05-swagger-semana-cerrada-400.png) · [Cierre por el reloj](evidencias/frontend/05-cierre-reactivo-reloj.png) |

El 24 de noviembre se reprodujo el cierre en el Pixel 6 con el reto «Leer 10 libros». El emulador mostró el aviso de la semana 7 y la página de alertas. Se repitió el `PATCH` contra esa semana y Django devolvió `HTTP 400` indicando que estaba cerrada. [Aviso en Android](evidencias/frontend/05-android-aviso-rojo.png) · [Alertas en Android](evidencias/frontend/05-android-alertas.png)

## Funcionalidad propia · 24 de noviembre de 2026

En **Resumen**, el estudiante elige una semana y obtiene una tarjeta con el nombre del reto, las fechas, el porcentaje y el estado. El botón **Copiar resumen** prepara esos datos como texto para pegarlos en un informe o mensaje.

Pasaron las cinco pruebas de Django de la guía y ocho en total. Angular compiló y pasaron nueve pruebas, incluida la del texto copiado. En la web y el Pixel 6 se eligió la semana 7 de «Plan de lectura semanal» y se copió el resumen del 50 %. [Captura web](evidencias/frontend/08-resumen-web.png) · [Captura Android](evidencias/frontend/08-resumen-android.png) · [Propósito y archivos modificados](../README.md#funcionalidad-propia--tarjeta-de-progreso)

En **Plan B**, el estudiante guarda una alternativa para cuando su meta habitual es difícil de cumplir. El botón **Usar Plan B** prepara una nota en **Avances** que el estudiante puede revisar y registrar. El ejemplo consiste en leer cinco páginas si ese día no alcanza para leer un capítulo. [Captura web](evidencias/frontend/09-plan-b-web.png) · [Captura Android](evidencias/frontend/09-plan-b-android.png) · [Propósito y archivos modificados](../README.md#funcionalidad-propia--plan-b)

## Flujos reactivos

| Flujo | Comprobación en la aplicación |
| --- | --- |
| F1 · Recarga | `BehaviorSubject` y `switchMap` vuelven a consultar retos y tareas. `forkJoin` publica ambos resultados juntos y `shareReplay` comparte el último resultado. |
| F2 · Búsqueda | `debounceTime`, `distinctUntilChanged` y `combineLatest` filtran los retos cuando cambia el texto. |
| F3 y F4 · Reloj y semáforo | `timer` revisa la fecha, `distinctUntilChanged` detecta el cambio de día y `combineLatest` vuelve a evaluar las semanas. |
| F5 y F6 · Alertas y aviso | Se filtran las semanas rojas y en riesgo. `scan` recuerda los rojos que ya se avisaron. |
| F7 · Guardado | `debounceTime` agrupa movimientos del control y `switchMap` conserva la suscripción a la petición más reciente. Al responder la API, se recargan los datos. |

## Ajustes de este equipo

- MySQL conserva el puerto `3309`. El servidor Django escucha en `127.0.0.1:8000` y se verificó que el Pixel 6 llega mediante `10.0.2.2:8000`.
- Angular midió un paquete inicial de 1,19 MB. Se ajustó el límite que detiene la compilación a 1,3 MB. El límite de advertencia sigue siendo 500 kB.
- La APK usa HTTP para las pruebas locales con Capacitor. La configuración del backend autoriza los orígenes de Ionic en Windows y en Android.
- La semana activa usa un fondo azul claro para distinguir el texto y la barra de avance.
- El código quedó en el commit local `a3e3524`. Git excluye `.env`, `.venv`, `node_modules` y `dist`.

## Cómo volver a abrir la aplicación

Desde la raíz del proyecto, en PowerShell, inicia Django si el servidor está detenido:

```powershell
Set-Location backend
.\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```

Para la versión web, abre otra terminal en `frontend`, ejecuta `ionic.cmd serve --project=frontend --port=8100` y visita `http://localhost:8100`. En Android Studio, selecciona **app** y **Pixel 6**, y pulsa **Run**. Si cambias el código web, ejecuta `npm.cmd run build` y luego `npx.cmd cap sync android` desde `frontend` antes de volver a ejecutar la app.

## Preguntas de reflexión

1. **Qué flujo cierra una semana automáticamente.** F3 emite en un cambio de día mediante `timer`, `map` y `distinctUntilChanged`. F4 combina la fecha con las tareas usando `combineLatest` y vuelve a evaluar cada semana. F5 y F6 detectan el rojo y muestran el aviso.
2. **Por qué el cierre se aplica en ambos lados.** La interfaz oculta el control para explicar el estado al usuario. Django rechaza una edición inválida venga de la app, Swagger u otro cliente HTTP.
3. **Qué evita `scan`.** Recuerda los identificadores ya avisados. Usar `rojas$` directamente repetiría el aviso cada vez que se actualicen los datos aunque sean las mismas semanas.
4. **Por qué se usa `switchMap` al guardar.** Una secuencia rápida de cambios mantiene la suscripción al cambio más reciente. `mergeMap` mantendría varias peticiones activas, y sus respuestas podrían llegar en distinto orden.
5. **Qué cambia en un teléfono físico.** Se usa la IPv4 de la PC en `IP_TELEFONO_REAL` y `ALLOWED_HOSTS`. Django debe escuchar en una interfaz accesible y el teléfono debe estar en la misma red. Después se recompila y sincroniza la APK.
