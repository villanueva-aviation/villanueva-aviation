/**
 * Testimonios reales, con permiso escrito de cada persona para publicarlos. Nunca inventados.
 * Mientras la lista esté vacía, la sección no aparece en la portada ni en /asesorias.
 */
export type Testimonio = {
  /** Sus palabras, tal cual (se pueden recortar, no reescribir). */
  texto: string;
  /** Como la persona pidió aparecer: nombre y apellido, o nombre e inicial. */
  nombre: string;
  /** Contexto corto y verificable, p. ej. «Chile · asesorías de IFR · MSFS 2020». */
  detalle: string;
  /** true si habla de las asesorías: entonces también sale en /asesorias. */
  asesorias: boolean;
};

export const TESTIMONIOS: Testimonio[] = [];
