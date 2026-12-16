import { ETIQUETA_SEMAFORO, SemanaEvaluada, fechaCorta } from './semaforo';

// Prepara tres líneas de texto para pegar en un mensaje o en un informe.
export function textoResumen(titulo: string, semana: SemanaEvaluada): string {
  return [
    `Reto: ${titulo}`,
    `Semana ${semana.semana} (${fechaCorta(semana.fecha_inicio)} al ${fechaCorta(semana.fecha_fin)})`,
    `Avance: ${semana.porcentaje} % · ${ETIQUETA_SEMAFORO[semana.semaforo]}`,
  ].join('\n');
}
