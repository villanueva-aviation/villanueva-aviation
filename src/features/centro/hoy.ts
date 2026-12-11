import type { Reserva } from "../admin/reservas.ts";
import type { ReporteProblema } from "../reportes/reportes.ts";
import { ROUTES } from "../../lib/routes.ts";

export type Area = "Redes" | "Grabar" | "Vuelo" | "Sitio" | "Clientes";
export type Estado = "por_hacer" | "en_curso" | "hecho";
export const AREAS: Area[] = ["Redes", "Grabar", "Vuelo", "Sitio", "Clientes"];
export const ESTADOS: { id: Estado; nombre: string }[] = [
  { id: "por_hacer", nombre: "Por hacer" },
  { id: "en_curso", nombre: "En curso" },
  { id: "hecho", nombre: "Hecho" },
];

export type Red = "fb" | "ig" | "tt" | "historia" | "discord";
export const REDES: { id: Red; nombre: string }[] = [
  { id: "fb", nombre: "Facebook" },
  { id: "ig", nombre: "Instagram" },
  { id: "tt", nombre: "TikTok" },
  { id: "historia", nombre: "Historia" },
  { id: "discord", nombre: "Discord" },
];

export interface Tarea {
  id: string;
  titulo: string;
  fecha: string | null;
  area: Area;
  estado: Estado;
  hecho_en: string | null;
  nota: string;
  enlace: string;
  persona_clave: string | null;
  orden: number;
  created_at: string;
  /** Textos listos por red (solo tareas de Redes con borrador). Vacío si la migración 0029 no se ha corrido. */
  textos: Partial<Record<Red, string>>;
  /** Nombre base del ?ref= de la publicación, p. ej. «reel-simulador». */
  ref: string | null;
}

export const fechaLocal = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const sumarDias = (f: string, n: number) => {
  const [a, m, d] = f.split("-").map(Number);
  return fechaLocal(new Date(a, m - 1, d + n));
};

/** Lo que va en las bahías de Hoy: lo de hoy y lo atrasado sin hacer, todo lo «en curso» y lo hecho hoy. */
export function tirasDeHoy(tareas: Tarea[], hoy: string): Tarea[] {
  return tareas
    .filter((t) => (t.estado === "hecho" ? t.hecho_en === hoy : t.estado === "en_curso" || (t.fecha !== null && t.fecha <= hoy)))
    .sort((a, b) => a.orden - b.orden || a.created_at.localeCompare(b.created_at));
}

export function anillo(tareas: Tarea[], hoy: string) {
  const tiras = tirasDeHoy(tareas, hoy);
  return { hechas: tiras.filter((t) => t.estado === "hecho").length, total: tiras.length };
}

export const esAtrasada = (t: Tarea, hoy: string) => t.estado !== "hecho" && t.fecha !== null && t.fecha < hoy;

export const mover = (t: Tarea, estado: Estado, hoy: string): Tarea => ({ ...t, estado, hecho_en: estado === "hecho" ? hoy : null });

export interface Eco {
  id: string;
  tipo: "reserva" | "sesion" | "reporte" | "vuelos" | "maniobras" | "graduados";
  etiqueta: string;
  tono: "ambar" | "verde";
  destino: string;
  x: number;
  y: number;
}

/** Posición estable en el radar a partir del id (hash FNV-1a), dentro de [0.12, 0.88]. */
function posicion(id: string) {
  let h = 2166136261;
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const u = (h >>> 0) / 2 ** 32, v = ((Math.imul(h, 2654435761) >>> 0) / 2 ** 32);
  return { x: 0.12 + u * 0.76, y: 0.12 + v * 0.76 };
}

const DIA = ["DOM", "LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB"];
const diaCorto = (f: string) => { const [a, m, d] = f.split("-").map(Number); return `${DIA[new Date(a, m - 1, d).getDay()]} ${d}`; };
const SINGULAR: Record<Eco["tipo"], string> = { reserva: "RESERVA", sesion: "SESIÓN", reporte: "REPORTE", vuelos: "VUELO POR REVISAR", maniobras: "MANIOBRA POR REVISAR", graduados: "GRADUADO POR RECONOCER" };
const cuenta = (n: number, tipo: Eco["tipo"]) => `${n} ${n === 1 ? SINGULAR[tipo] : PLURAL[tipo]}`;
const PLURAL: Record<Eco["tipo"], string> = { reserva: "RESERVAS", sesion: "SESIONES", reporte: "REPORTES", vuelos: "VUELOS POR REVISAR", maniobras: "MANIOBRAS POR REVISAR", graduados: "GRADUADOS POR RECONOCER" };
const DESTINO: Record<Eco["tipo"], string> = { reserva: ROUTES.adminReservas, sesion: ROUTES.adminReservas, reporte: ROUTES.adminReportes, vuelos: ROUTES.adminVuelosPractica, maniobras: ROUTES.adminManiobras, graduados: ROUTES.adminGraduados };

export interface DatosSitio { reservas: Reserva[]; reportes: ReporteProblema[]; vuelos: number; maniobras: number; graduados: number }

/** Lo del sitio que pide atención (ámbar) o que viene pronto (verde), como ecos del radar. */
export function ecosDelSitio(d: DatosSitio, hoy: string, ahora = Date.now(), agrupar = true): Eco[] {
  const eco = (id: string, tipo: Eco["tipo"], etiqueta: string, tono: Eco["tono"]): Eco => ({ id, tipo, etiqueta, tono, destino: DESTINO[tipo], ...posicion(id) });
  const tope = sumarDias(hoy, 7);
  const ecos: Eco[] = [];
  for (const r of d.reservas) {
    if (r.estado === "pendiente") ecos.push(eco(r.id, "reserva", `RSV · ${(r.tema ?? r.tipo).toUpperCase()} · ${r.fecha_preferida ? diaCorto(r.fecha_preferida) : "SIN FECHA"}`, "ambar"));
    else if (r.estado === "confirmada" && r.fecha_preferida && r.fecha_preferida >= hoy && r.fecha_preferida <= tope)
      ecos.push(eco(r.id, "sesion", `SESIÓN ${diaCorto(r.fecha_preferida)}${r.horario_preferido ? " " + r.horario_preferido : ""}`, "verde"));
  }
  for (const r of d.reportes)
    if (r.estado === "abierto") ecos.push(eco(r.id, "reporte", `REPORTE · ${Math.max(0, Math.floor((ahora - Date.parse(r.created_at)) / 3_600_000))} h`, "ambar"));
  for (const [tipo, n] of [["vuelos", d.vuelos], ["maniobras", d.maniobras], ["graduados", d.graduados]] as const)
    if (n > 0) ecos.push(eco(tipo, tipo, cuenta(n, tipo), "ambar"));
  if (!agrupar || ecos.length <= 8) return ecos;
  const grupos = new Map<Eco["tipo"], Eco[]>();
  for (const e of ecos) grupos.set(e.tipo, [...(grupos.get(e.tipo) ?? []), e]);
  return [...grupos].map(([tipo, es]) => (es.length === 1 ? es[0] : eco(`grupo-${tipo}`, tipo, cuenta(es.length, tipo), es[0].tono)));
}

const RENGLON = 0.105, ARRIBA = 0.06, ABAJO = 0.92;
/** Separa las etiquetas en vertical para que no se encimen (cabe hasta 8 ecos), conservando el orden por altura. */
export function acomodar(ecos: Eco[]): Eco[] {
  const orden = [...ecos].sort((a, b) => a.y - b.y);
  const ys: number[] = [];
  for (const e of orden) ys.push(Math.max(e.y, ys.length ? ys[ys.length - 1] + RENGLON : ARRIBA));
  const exceso = Math.max(0, (ys.at(-1) ?? 0) - ABAJO);
  return orden.map((e, i) => ({ ...e, y: Math.max(ARRIBA + i * RENGLON, ys[i] - exceso) }));
}

/** Solo «la tabla no existe» (migración 0026 sin correr); cualquier otro error se reporta tal cual. */
export const esSinMigracion = (e: { code?: string }) => e.code === "42P01" || e.code === "PGRST205";
