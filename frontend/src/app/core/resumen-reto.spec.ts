import { textoResumen } from './resumen-reto';
import { evaluarSemana } from './semaforo';

describe('textoResumen', () => {
  it('incluye el avance y el estado de la semana elegida', () => {
    const semana = evaluarSemana({
      id: 1, reto: 5, reto_titulo: 'Plan de lectura', semana: 7,
      fecha_inicio: '2026-11-16', fecha_fin: '2026-11-22', descripcion: '',
      porcentaje: 50, actualizado: '2026-11-21',
    }, '2026-11-24');

    expect(textoResumen('Plan de lectura', semana)).toBe(
      'Reto: Plan de lectura\nSemana 7 (16/11 al 22/11)\nAvance: 50 % · Incompleta',
    );
  });
});
