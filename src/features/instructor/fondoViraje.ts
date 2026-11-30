// La toma real del viraje detrás de la historia de /instructor (spec 2026-11-29-instructor-video-fondo):
// qué segundo de la toma se ve en cada segundo del vuelo de demostración, para que el avión del fondo se incline
// junto con el horizonte artificial. El viraje a la derecha es la misma toma espejeada.
import type { DemoEscarpado } from "./demoEscarpado.ts";
import { capitulos } from "./historia.ts";

/** Los cuadros horneados por scripts/cuadros_viraje.py: segundos 1 a 86, 4 por segundo. */
export const CUADROS = { total: 341, seg0: 1, porSegundo: 4 };

export interface Capa { seg: number; espejo: boolean; alfa: number }

/** Segundos del demo: inicio de la historia, cruces de 20° de inclinación de cada viraje y fin. */
export interface Virajes { inicio: number; entra1: number; sale1: number; entra2: number; sale2: number; fin: number }

// Los mismos momentos en la toma (medidos a ojo en los cuadros): pasa los 20° al entrar a los 15.5 s,
// baja de 20° al salir a los 64 s y termina nivelada a los 86 s.
const TOMA = { inicio: 1, entra: 15.5, sale: 64, fin: 86 };

export function virajes(demo: DemoEscarpado): Virajes {
  const cruces: number[] = [];
  let ladeado = false;
  for (const m of demo.muestras) {
    if (Math.abs(m.inclinacion) > 20 !== ladeado) {
      ladeado = !ladeado;
      cruces.push(m.t);
    }
  }
  const [entra1, sale1, entra2, sale2] = cruces;
  return { inicio: capitulos(demo)[0].tInicio, entra1, sale1, entra2, sale2, fin: demo.marcas.fin };
}

/** Interpolación lineal por tramos; fuera de los puntos se queda en los extremos. */
function tramos(puntos: [number, number][], t: number): number {
  if (t <= puntos[0][0]) return puntos[0][1];
  for (let i = 1; i < puntos.length; i++) {
    const [t1, s1] = puntos[i];
    if (t < t1) {
      const [t0, s0] = puntos[i - 1];
      return s0 + ((s1 - s0) * (t - t0)) / (t1 - t0);
    }
  }
  return puntos[puntos.length - 1][1];
}

/** Las capas a dibujar en el segundo `t` del demo, de abajo hacia arriba. */
export function capasFondo(t: number, v: Virajes): Capa[] {
  // Entre los virajes la toma sigue a ritmo real: nivelada después de salir, nivelada antes de entrar.
  const normal = tramos([[v.inicio, TOMA.inicio], [v.entra1, TOMA.entra], [v.sale1, TOMA.sale], [v.sale1 + TOMA.fin - TOMA.sale, TOMA.fin]], t);
  const espejo = tramos([[v.entra2 - (TOMA.entra - TOMA.inicio), TOMA.inicio], [v.entra2, TOMA.entra], [v.sale2, TOMA.sale], [v.fin, TOMA.fin]], t);
  const [desde, hasta] = [v.sale1 + 1, v.entra2 - 1.5]; // el fundido, ya nivelado de los dos lados
  const alfa = Math.min(1, Math.max(0, (t - desde) / (hasta - desde)));
  if (alfa <= 0) return [{ seg: normal, espejo: false, alfa: 1 }];
  if (alfa >= 1) return [{ seg: espejo, espejo: true, alfa: 1 }];
  return [{ seg: normal, espejo: false, alfa: 1 }, { seg: espejo, espejo: true, alfa }];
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
