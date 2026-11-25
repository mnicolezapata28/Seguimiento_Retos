import { META } from './semaforo';

export function proyectarSemana(avance: number, diasDisponibles: number, ritmo: number | null) {
  const pendiente = META - avance;
  const ritmoMinimo = diasDisponibles > 0 ? Math.ceil(pendiente / diasDisponibles) : null;
  const ritmoDiario = ritmo ?? ritmoMinimo ?? 0;
  const cierre = Math.min(META, avance + ritmoDiario * diasDisponibles);

  return { ritmoMinimo, ritmoDiario, cierre, faltante: META - cierre };
}
