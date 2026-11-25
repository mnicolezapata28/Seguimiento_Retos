import { META } from './semaforo';

export function avanceTrasDias(avance: number, ritmoDiario: number, dias: number): number {
  return Math.min(META, avance + ritmoDiario * dias);
}

export function proyectarSemana(avance: number, diasDisponibles: number, ritmo: number | null) {
  const pendiente = META - avance;
  const ritmoMinimo = diasDisponibles > 0 ? Math.ceil(pendiente / diasDisponibles) : null;
  const ritmoDiario = ritmo ?? ritmoMinimo ?? 0;
  const cierre = avanceTrasDias(avance, ritmoDiario, diasDisponibles);

  return { ritmoMinimo, ritmoDiario, cierre, faltante: META - cierre };
}
