# Seguimiento de Retos

Aplicación de seguimiento semanal con Ionic, Angular y Capacitor. Django y MySQL gestionan los retos, las tareas semanales y la bitácora.

## Funcionalidad propia · Pasaporte de logros

Cada reto tiene un pasaporte con tres sellos. **Primer paso** se desbloquea al registrar un avance en la bitácora. **Mitad del camino** se desbloquea al llegar al 50 % en una semana. **Semana completa** se desbloquea al llegar al 100 % en una semana.

1. Abre un reto y selecciona **Sellos**.
2. Toca **Coleccionar** en un sello disponible. Verás la animación del sello y subirá el contador.
3. Lee el requisito que aparece bajo un sello bloqueado para saber qué hacer después.

Por ejemplo, al anotar «Leí cinco páginas» en la bitácora, puedes coleccionar **Primer paso**. Django guarda el sello en MySQL para que se vea también al abrir el mismo reto desde Android.

### Archivos modificados

| Archivo | Responsabilidad |
| --- | --- |
| [`reto-detalle.page.ts`](frontend/src/app/paginas/reto-detalle.page.ts) y [`pasaporte-logros.component.ts`](frontend/src/app/paginas/pasaporte-logros.component.ts) | Incorporan la pestaña **Sellos**, el contador y la animación de colección. |
| [`modelos.ts`](frontend/src/app/core/modelos.ts) y [`retos-api.service.ts`](frontend/src/app/core/retos-api.service.ts) | Definen los datos que recibe la interfaz y las llamadas a la API del pasaporte. |
| [`models.py`](backend/retos/models.py) y [`0003_selloreto.py`](backend/retos/migrations/0003_selloreto.py) | Guardan un ejemplar de cada sello por reto en MySQL. |
| [`pasaporte.py`](backend/retos/pasaporte.py), [`serializers.py`](backend/retos/serializers.py) y [`views.py`](backend/retos/views.py) | Evalúan los requisitos y permiten consultar y coleccionar en `/api/retos/{id}/pasaporte/`. |
| [`test_pasaporte.py`](backend/retos/test_pasaporte.py) | Prueba el bloqueo, la colección sin duplicados y los umbrales de 50 % y 100 %. |

### Capturas

| Web | Android · Pixel 6 |
| --- | --- |
| ![Primer sello coleccionado en la web](documentacion/evidencias/frontend/08-pasaporte-web.png) | ![Colección compartida vista en Android](documentacion/evidencias/frontend/08-pasaporte-android.png) |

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

La guía base quedó en el commit `a3e3524`. El informe reúne las cinco evidencias de la guía y la prueba del pasaporte. [Informe de evidencias](documentacion/entrega-frontend-2026-11-18.md)
