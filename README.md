# Seguimiento de Retos

Aplicación de seguimiento semanal con Ionic, Angular y Capacitor. Django y MySQL gestionan los retos, las tareas semanales y la bitácora.

## Funcionalidad propia · Repetir reto

**Repetir reto** permite retomar una meta sin volver a escribirla. El formulario copia el título y la descripción y propone comenzar hoy. Si el reto original tenía fecha de fin, sugiere una nueva con la misma duración. La idea se inspira en la función de duplicar tareas de Todoist. [Documentación de Todoist](https://www.todoist.com/es/help/todoist/features/introduction-to-tasks-080OAXric)

1. Abre un reto y pulsa **Repetir reto**.
2. Revisa la tarjeta con el reto de origen. Edita el nombre y las fechas del nuevo intento si lo necesitas.
3. Pulsa **Crear nuevo intento**. Se abre un reto con sus propias semanas, que comienzan al 0 %, y una bitácora vacía.

Por ejemplo, puedes repetir «Plan de lectura semanal» y cambiarle el nombre a «Plan de lectura de diciembre». Conservas la descripción y puedes registrar el avance de cada intento por separado.

### Archivos modificados

| Archivo | Responsabilidad |
| --- | --- |
| [`reto-detalle.page.ts`](frontend/src/app/paginas/reto-detalle.page.ts) y [`app.routes.ts`](frontend/src/app/app.routes.ts) | Añaden el botón y la ruta de repetición. |
| [`reto-form.page.ts`](frontend/src/app/paginas/reto-form.page.ts) | Carga el reto de origen y reutiliza el formulario para crear el nuevo intento. |
| [`repetir-reto.ts`](frontend/src/app/core/repetir-reto.ts) | Prepara el nombre, la descripción y las fechas sugeridas. |
| [`repetir-reto.spec.ts`](frontend/src/app/core/repetir-reto.spec.ts) | Prueba la duración entre meses, las fechas opcionales y el límite del título. |

### Capturas

| Web | Android · Pixel 6 |
| --- | --- |
| ![Formulario del nuevo intento en la web](documentacion/evidencias/frontend/08-repetir-web.png) | ![Formulario del nuevo intento en Android](documentacion/evidencias/frontend/08-repetir-android.png) |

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

La guía base quedó en el commit `a3e3524`. El informe reúne las cinco evidencias de la guía y la prueba de **Repetir reto**. [Informe de evidencias](documentacion/entrega-frontend-2026-11-18.md)
