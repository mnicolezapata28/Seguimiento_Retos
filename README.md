# Seguimiento de Retos

Aplicación de seguimiento semanal con Ionic, Angular y Capacitor. Django y MySQL gestionan los retos, las tareas semanales y la bitácora.

## Funcionalidad propia · Simulador de recuperación semanal

El simulador ayuda a planificar cómo llegar al 100 % antes del cierre. Toma el avance registrado de la semana en curso y permite elegir las fechas en las que se puede trabajar. Calcula el ritmo mínimo en puntos porcentuales por día y actualiza el cierre previsto, los puntos faltantes y la ruta día por día al cambiar el ritmo de prueba.

1. Abre un reto y selecciona **Simulador**.
2. Toca las fechas para incluirlas o excluirlas. Los botones rellenos indican los días disponibles.
3. Ajusta **Ritmo de prueba** para comparar escenarios. **Usar ritmo mínimo** recupera el cálculo automático.

Por ejemplo, si la semana está al 0 % y quedan dos días disponibles, el ritmo mínimo es de 50 puntos por día. Con 30 puntos por día, la ruta muestra 30 % al terminar el primer día y 60 % al terminar el segundo. Faltan 40 puntos para cumplir la meta. Los escenarios son temporales y el porcentaje registrado se sigue gestionando en **Semanas**.

### Archivos modificados

| Archivo | Responsabilidad |
| --- | --- |
| [`reto-detalle.page.ts`](frontend/src/app/paginas/reto-detalle.page.ts) | Incorpora la pestaña **Simulador** y toma la semana activa del flujo de seguimiento. |
| [`simulador-semanal.component.ts`](frontend/src/app/paginas/simulador-semanal.component.ts) | Presenta las fechas, los controles y la ruta diaria con señales de Angular. |
| [`proyeccion-semanal.ts`](frontend/src/app/core/proyeccion-semanal.ts) | Calcula el ritmo mínimo, el avance acumulado, el cierre previsto y los puntos faltantes. |
| [`proyeccion-semanal.spec.ts`](frontend/src/app/core/proyeccion-semanal.spec.ts) | Prueba la acumulación diaria, el redondeo, el último día, el ritmo insuficiente y la ausencia de días disponibles. |

### Capturas

| Web | Android · Pixel 6 |
| --- | --- |
| ![Simulador abierto en la versión web](documentacion/evidencias/frontend/08-simulador-web.png) | ![Simulador abierto en la aplicación Android](documentacion/evidencias/frontend/08-simulador-android.png) |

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

La guía base quedó en el commit `a3e3524`. El informe reúne las cinco evidencias de la guía y la prueba del simulador. [Informe de evidencias](documentacion/entrega-frontend-2026-11-18.md)
