// La historia de scroll de /instructor: capítulos sobre el vuelo de demostración y el paso de progreso del
// scroll (0..1) a tiempo del vuelo. Todo puro: la misma posición de scroll da siempre la misma escena.
import { PAGINA_INSTRUCTOR } from "../../data/paginaInstructor.ts";
import type { DemoEscarpado, EventoDemo } from "./demoEscarpado.ts";
import type { Muestra } from "./evaluador.ts";

export type IdCapitulo = "zona" | "entrada" | "instructor" | "error" | "lado2" | "debriefing";
export interface Capitulo { id: IdCapitulo; titulo: string; texto: string; tInicio: number; tFin: number }

export function capitulos(demo: DemoEscarpado): Capitulo[] {
  const { entrada, error, lado2, fin } = demo.marcas;
  // El texto de cada capítulo queda al centro de la pantalla a la mitad de su tramo: los cortes ponen ahí
  // lo que cuenta (el aviso rojo cae a la mitad de «error»; la vuelta a nivel y el lado 2 van en «lado2»).
  const cortes: [IdCapitulo, number][] = [
    ["zona", Math.max(demo.muestras[0].t, entrada - 10)],
    ["entrada", entrada],
    ["instructor", entrada + 5],
    ["error", error - 1],
    ["lado2", Math.min(lado2, error + 9)],
    ["debriefing", fin - 5],
  ];
  return cortes.map(([id, tInicio], i) => ({ id, ...PAGINA_INSTRUCTOR.capitulos[id], tInicio, tFin: cortes[i + 1]?.[1] ?? fin }));
}

/** El progreso se reparte igual entre capítulos; dentro de cada uno el tiempo avanza lineal. */
export function momento(progreso: number, caps: Capitulo[]): { t: number; indice: number; local: number } {
  const p = Math.min(1, Math.max(0, progreso)) * caps.length;
  const indice = Math.min(caps.length - 1, Math.floor(p));
  const local = p - indice;
  const c = caps[indice];
  return { t: c.tInicio + (c.tFin - c.tInicio) * local, indice, local };
}

/** La última muestra con m.t <= t (o la primera). */
export function muestraEn(muestras: Muestra[], t: number): Muestra {
  let lo = 0;
  let hi = muestras.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (muestras[mid].t <= t) lo = mid;
    else hi = mid - 1;
  }
  return muestras[lo];
}

/** El mensaje que sigue en pantalla: el último dicho hace menos de `duracion` segundos. */
export function eventoVigente(eventos: EventoDemo[], t: number, duracion = 6): EventoDemo | null {
  let ultimo: EventoDemo | null = null;
  for (const e of eventos) if (e.t <= t) ultimo = e;
  return ultimo && t - ultimo.t <= duracion ? ultimo : null;
}

/** Al avanzar de `tAntes` a `t`, el último mensaje cruzado (uno solo); hacia atrás, ninguno. */
export function eventoNuevo(eventos: EventoDemo[], tAntes: number, t: number): EventoDemo | null {
  if (t <= tAntes) return null;
  let nuevo: EventoDemo | null = null;
  for (const e of eventos) if (e.t > tAntes && e.t <= t) nuevo = e;
  return nuevo;
}

/** La ruta vista desde arriba, integrando rumbo y velocidad, dentro de una caja 0..1 que conserva la proporción. */
export function trayectoria(muestras: Muestra[]): { x: number; y: number }[] {
  let x = 0;
  let y = 0;
  const crudo = muestras.map((m, i) => {
    const dt = i ? m.t - muestras[i - 1].t : 0;
    const r = (m.rumbo * Math.PI) / 180;
    x += m.velocidad * Math.sin(r) * dt;
    y -= m.velocidad * Math.cos(r) * dt;
    return { x, y };
  });
  const xs = crudo.map((p) => p.x);
  const ys = crudo.map((p) => p.y);
  const [x0, y0] = [Math.min(...xs), Math.min(...ys)];
  const lado = Math.max(Math.max(...xs) - x0, Math.max(...ys) - y0) || 1;
  const [mx, my] = [(lado - (Math.max(...xs) - x0)) / 2, (lado - (Math.max(...ys) - y0)) / 2];
  return crudo.map((p) => ({ x: (p.x - x0 + mx) / lado, y: (p.y - y0 + my) / lado }));
}
