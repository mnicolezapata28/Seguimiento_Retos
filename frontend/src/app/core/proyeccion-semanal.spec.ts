import { avanceTrasDias, proyectarSemana } from './proyeccion-semanal';

describe('avanceTrasDias', () => {
  it('acumula el ritmo por cada día seleccionado y se detiene al llegar a la meta', () => {
    expect([1, 2, 3].map((dia) => avanceTrasDias(20, 30, dia))).toEqual([50, 80, 100]);
  });
});

describe('proyectarSemana', () => {
  it('redondea hacia arriba el ritmo necesario y limita la proyección a 100 %', () => {
    expect(proyectarSemana(50, 3, null)).toEqual({
      ritmoMinimo: 17, ritmoDiario: 17, cierre: 100, faltante: 0,
    });
  });

  it('informa los puntos faltantes si el ritmo de prueba es insuficiente', () => {
    expect(proyectarSemana(50, 3, 10)).toEqual({
      ritmoMinimo: 17, ritmoDiario: 10, cierre: 80, faltante: 20,
    });
  });

  it('permite planificar en el propio día de cierre', () => {
    expect(proyectarSemana(65, 1, null)).toEqual({
      ritmoMinimo: 35, ritmoDiario: 35, cierre: 100, faltante: 0,
    });
  });

  it('conserva el avance real cuando se excluyen todos los días', () => {
    expect(proyectarSemana(50, 0, 60)).toEqual({
      ritmoMinimo: null, ritmoDiario: 60, cierre: 50, faltante: 50,
    });
  });
});
