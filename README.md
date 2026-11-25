# Seguimiento de Retos

Aplicación de seguimiento semanal con Ionic, Angular y Capacitor. Django y MySQL gestionan los retos, las tareas semanales y la bitácora.

## Funcionalidad propia · Ruleta de microacciones

La ruleta ayuda a empezar cuando cuesta decidir qué hacer con un reto. Sortea una de tres acciones, **Divide**, **Desbloquea** o **Actúa**, y ofrece un minuto para completarla. El resultado se puede pasar al formulario de la bitácora y guardar como avance.

1. Abre un reto, selecciona **Ruleta** y toca **Girar ruleta**.
2. Lee la acción y toca **Iniciar 1 minuto**. Puedes finalizar antes con **Terminé**.
3. Escribe qué lograste, toca **Pasar a la bitácora** y revisa los datos antes de registrar el avance.

Por ejemplo, en «Leer 10 libros», **Divide** propone escribir tres pasos pequeños. Puedes elegir leer cinco páginas hoy y llevar esa nota a la bitácora.

### Archivos modificados

| Archivo | Responsabilidad |
| --- | --- |
| [`reto-detalle.page.ts`](frontend/src/app/paginas/reto-detalle.page.ts) | Incorpora **Ruleta** y transfiere el resultado al formulario de avances. |
| [`ruleta-microacciones.component.ts`](frontend/src/app/paginas/ruleta-microacciones.component.ts) | Presenta el sorteo, la animación y la cuenta regresiva de un minuto. |
| [`microaccion.ts`](frontend/src/app/core/microaccion.ts) | Calcula el giro de la rueda y los segundos restantes. |
| [`microaccion.spec.ts`](frontend/src/app/core/microaccion.spec.ts) | Verifica la alineación de la rueda con la flecha y la cuenta regresiva. |

### Capturas

| Web | Android · Pixel 6 |
| --- | --- |
| ![Ruleta y cuenta regresiva en la web](documentacion/evidencias/frontend/08-ruleta-web.png) | ![Ruleta y cuenta regresiva en Android](documentacion/evidencias/frontend/08-ruleta-android.png) |

## Ejecutar y comprobar

Desde `backend`, con MySQL iniciado y el entorno del proyecto configurado:

```powershell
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

La guía base quedó en el commit `a3e3524`. El informe reúne las cinco evidencias de la guía y la prueba de la ruleta. [Informe de evidencias](documentacion/entrega-frontend-2026-11-18.md)
