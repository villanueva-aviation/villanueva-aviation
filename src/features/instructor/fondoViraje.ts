// La toma real del viraje detrás de la historia de /instructor (spec 2026-11-29-instructor-video-fondo):
// qué segundo de la toma se ve en cada capítulo. El viraje a la derecha es la misma toma espejeada.
import type { IdCapitulo } from "./historia.ts";

/** Los cuadros horneados por scripts/cuadros_viraje.py: segundos 1 a 86, 4 por segundo. */
export const CUADROS = { total: 341, seg0: 1, porSegundo: 4 };

export interface Capa { seg: number; espejo: boolean; alfa: number }

const TRAMOS: Record<IdCapitulo, { de: number; a: number; espejo: boolean }> = {
  zona: { de: 1, a: 15, espejo: false },
  entrada: { de: 15, a: 22, espejo: false },
  instructor: { de: 22, a: 40, espejo: false },
  error: { de: 40, a: 64, espejo: false },
  lado2: { de: 12, a: 60, espejo: true },
  debriefing: { de: 60, a: 86, espejo: true },
};
const FUNDIDO = 0.15; // parte de «lado2» en la que la toma espejeada aparece sobre el último cuadro nivelado

/** Las capas a dibujar, de abajo hacia arriba. */
export function capasFondo(id: IdCapitulo, local: number): Capa[] {
  const l = Math.min(1, Math.max(0, local));
  const { de, a, espejo } = TRAMOS[id];
  const arriba = { seg: de + (a - de) * l, espejo, alfa: 1 };
  if (id !== "lado2" || l >= FUNDIDO) return [arriba];
  return [{ seg: TRAMOS.error.a, espejo: false, alfa: 1 }, { ...arriba, alfa: l / FUNDIDO }];
}

export function indiceCuadro(seg: number): number {
  return Math.min(CUADROS.total - 1, Math.max(0, Math.round((seg - CUADROS.seg0) * CUADROS.porSegundo)));
}

/** Primero 1 de cada `paso` (la historia ya se ve completa), luego el resto en orden. */
export function ordenCarga(total: number, paso = 8): number[] {
  const orden: number[] = [];
  for (let i = 0; i < total; i += paso) orden.push(i);
  for (let i = 0; i < total; i++) if (i % paso) orden.push(i);
  return orden;
}

/** El cuadro cargado más cercano a `i` (en empate, el anterior); -1 si no hay ninguno. */
export function masCercano(cargados: boolean[], i: number): number {
  for (let d = 0; d < cargados.length; d++) {
    if (cargados[i - d]) return i - d;
    if (cargados[i + d]) return i + d;
  }
  return -1;
}
