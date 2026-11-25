import { giroHasta, segundosRestantes } from './microaccion';

describe('ruleta de microacciones', () => {
  it('lleva cada sección a la flecha, incluso después de un giro previo', () => {
    let giro = 0;
    for (const opcion of [2, 0, 1, 1]) {
      const anterior = giro;
      giro = giroHasta(anterior, opcion);
      expect((giro + 60 + opcion * 120) % 360).toBe(0);
      expect(giro - anterior).toBeGreaterThanOrEqual(720);
    }
  });

  it('muestra el tiempo que queda cuando el reloj se actualiza con retraso', () => {
    expect(segundosRestantes(61_000, 1_001)).toBe(60);
    expect(segundosRestantes(61_000, 15_900)).toBe(46);
    expect(segundosRestantes(61_000, 66_000)).toBe(0);
  });
});
