import type { Muestra } from "../instructor/evaluador.ts";

// Clase en vivo: el cadete comparte su vuelo con un código y Erik lo ve en /admin/clase.
// Viaja por un canal de Supabase Realtime (broadcast); no se guarda nada.

/** Sin 0/O ni 1/I, para dictarlo por Discord sin confusiones. */
export const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const LARGO = 6;

export function generarCodigo(azar: () => number = Math.random): string {
  let c = "";
  for (let i = 0; i < LARGO; i++) c += ALFABETO[Math.floor(azar() * ALFABETO.length) % ALFABETO.length];
  return c;
}

export function normalizarCodigo(texto: string): string | null {
  const c = texto.toUpperCase().replace(/[\s-]/g, "");
  return c.length === LARGO && [...c].every((ch) => ALFABETO.includes(ch)) ? c : null;
}

export const canalClase = (codigo: string) => `clase-${codigo}`;

export type MuestraClase = {
  nombre: string;
  avion: string;
  enviadoMs: number;
  lat?: number;
  lon?: number;
  alt: number;
  vel: number;
  rumbo: number;
  vs?: number;
  incl: number;
  bola: number;
  agl: number;
  flaps?: number;
  enTierra: boolean;
  pausa: boolean;
  aeropuerto: string | null;
  nav?: { mhz: number; obs?: number; desde?: 0 | 1 | 2; desv?: number };
};

const r1 = (x: number) => Math.round(x * 10) / 10;
const r2 = (x: number) => Math.round(x * 100) / 100;
const ent = (x: number | undefined) => (x === undefined ? undefined : Math.round(x));

/** Lo que viaja cada segundo: solo lo que Erik ve en su panel, redondeado. */
export function muestraClase(m: Muestra, nombre: string, aeropuerto: string | null, ahoraMs: number): MuestraClase {
  const c: MuestraClase = {
    nombre,
    avion: m.titulo,
    enviadoMs: ahoraMs,
    lat: m.lat,
    lon: m.lon,
    alt: Math.round(m.altitud),
    vel: Math.round(m.velocidad),
    rumbo: Math.round(m.rumbo) % 360,
    vs: ent(m.vs),
    incl: r1(m.inclinacion),
    bola: r2(m.bola),
    agl: Math.round(m.agl),
    flaps: m.flaps,
    enTierra: m.enTierra,
    pausa: m.pausa,
    aeropuerto,
  };
  for (const k of Object.keys(c) as (keyof MuestraClase)[]) if (c[k] === undefined) delete c[k];
  if (m.navMhz !== undefined) {
    c.nav = { mhz: m.navMhz };
    if (m.navObs !== undefined) c.nav.obs = Math.round(m.navObs);
    if (m.navDesde !== undefined) c.nav.desde = m.navDesde;
    if (m.navDesv !== undefined) c.nav.desv = r1(m.navDesv);
  }
  return c;
}

export const segundosSinDatos = (ultimaMs: number | null, ahoraMs: number): number | null =>
  ultimaMs === null ? null : Math.max(0, Math.floor((ahoraMs - ultimaMs) / 1000));

/** El rastro del avión en el mapa: sin puntos repetidos y con tope (1800 = media hora a 1 por segundo). */
export function agregarRastro(rastro: [number, number][], p: [number, number] | null, max = 1800): [number, number][] {
  if (!p) return rastro;
  const u = rastro[rastro.length - 1];
  if (u && u[0] === p[0] && u[1] === p[1]) return rastro;
  const nuevo = [...rastro, p];
  return nuevo.length > max ? nuevo.slice(nuevo.length - max) : nuevo;
}
