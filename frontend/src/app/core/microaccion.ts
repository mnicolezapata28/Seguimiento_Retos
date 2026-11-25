export function giroHasta(giroActual: number, opcion: number): number {
  const centro = 60 + opcion * 120;
  const diferencia = (360 - centro - (giroActual % 360) + 360) % 360;
  return giroActual + 720 + diferencia;
}

export function segundosRestantes(fin: number, ahora: number): number {
  return Math.max(0, Math.ceil((fin - ahora) / 1000));
}
