import { NuevoReto } from './modelos';
import { prepararCopia } from './repetir-reto';

const reto: NuevoReto = {
  titulo: 'Leer 10 libros', descripcion: 'Un libro por semana', estado: 'COMPLETADO',
  fecha_inicio: '2026-01-10', fecha_fin: '2026-01-13',
};

describe('prepararCopia', () => {
  it('sugiere fechas con la misma duración al cruzar de mes y abre un nuevo intento', () => {
    expect(prepararCopia(reto, '2026-11-29')).toEqual({
      titulo: 'Leer 10 libros (nuevo intento)', descripcion: 'Un libro por semana', estado: 'EN_CURSO',
      fecha_inicio: '2026-11-29', fecha_fin: '2026-12-02',
    });
  });

  it('respeta los retos sin fecha de fin y el límite del título', () => {
    const copia = prepararCopia({ ...reto, titulo: 'x'.repeat(150), fecha_fin: null }, '2026-11-24');
    expect(copia.fecha_fin).toBeNull();
    expect(copia.titulo).toHaveLength(150);
  });
});
