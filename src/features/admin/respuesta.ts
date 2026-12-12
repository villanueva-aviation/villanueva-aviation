/** Respuesta del fundador a una solicitud, tal como la ve el cadete en su cuenta. */
export interface RespuestaReserva {
  id: string;
  tipo: string;
  tema: string | null;
  respuesta: string | null;
  respuesta_en: string | null;
  respuesta_leida_en: string | null;
}

/** La respuesta sin leer más reciente, o null si no hay ninguna. */
export function respuestaPendiente(reservas: RespuestaReserva[]): RespuestaReserva | null {
  const sinLeer = reservas.filter((r) => r.respuesta?.trim() && !r.respuesta_leida_en);
  return sinLeer.sort((a, b) => (b.respuesta_en ?? "").localeCompare(a.respuesta_en ?? ""))[0] ?? null;
}
