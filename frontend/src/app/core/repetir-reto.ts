import { NuevoReto } from './modelos';
import { diasEntre } from './semaforo';

export function prepararCopia(origen: NuevoReto, comienzo: string): NuevoReto {
  const sufijo = ' (nuevo intento)';
  let fin: string | null = null;
  if (origen.fecha_fin) {
    const fecha = new Date(`${comienzo}T00:00:00Z`);
    const duracion = diasEntre(origen.fecha_inicio, origen.fecha_fin);
    fecha.setUTCDate(fecha.getUTCDate() + Math.max(0, duracion));
    fin = fecha.toISOString().slice(0, 10);
  }

  return {
    titulo: origen.titulo.slice(0, 150 - sufijo.length).trimEnd() + sufijo,
    descripcion: origen.descripcion,
    fecha_inicio: comienzo,
    fecha_fin: fin,
    estado: 'EN_CURSO',
  };
}
