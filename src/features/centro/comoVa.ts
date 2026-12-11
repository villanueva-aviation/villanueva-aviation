import { PREFIJO_DIAGNOSTICO } from "../payments/reglasSesiones.ts";
import type { Red, Tarea } from "./hoy.ts";

/** Cuentas nuevas de un día (hora de México) con un ?ref=, como las devuelve centro_registros. */
export interface Registro { dia: string; ref: string | null; cuentas: number }
export interface Resumen { cuentas: number; diagnosticos: number; compras: number; sesiones: number; ingresos: number }
export interface Origen { base: string | null; total: number; redes: { ref: string; cuentas: number }[] }
export interface Publicacion { id: string; titulo: string; fecha: string; ref: string | null; cuentas: number | null }

const SITIO = "https://villanueva-aviation.pages.dev";
const SUFIJO = /-(fb|ig|tt|historia|discord)$/;

const mesFmt = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City", year: "numeric", month: "2-digit" });
/** «AAAA-MM» de un instante, en hora de México. */
export const mesMexico = (iso: string) => mesFmt.format(new Date(iso)).slice(0, 7);

export function mesAnterior(mes: string): string {
  const [a, m] = mes.split("-").map(Number);
  return m === 1 ? `${a - 1}-12` : `${a}-${String(m - 1).padStart(2, "0")}`;
}

/** «reel-simulador-fb» → «reel-simulador»: las variantes por red de una misma publicación. */
export const refBase = (ref: string) => ref.replace(SUFIJO, "");

export function resumenMes(
  d: { registros: Registro[]; reservas: { tema: string | null; created_at: string }[]; pagos: { tipo: "exclusivo" | "sesion"; monto: number; created_at: string }[] },
  mes: string,
): Resumen {
  const pagos = d.pagos.filter((p) => mesMexico(p.created_at) === mes);
  return {
    cuentas: d.registros.filter((r) => r.dia.startsWith(mes)).reduce((s, r) => s + r.cuentas, 0),
    diagnosticos: d.reservas.filter((r) => r.tema?.startsWith(PREFIJO_DIAGNOSTICO) && mesMexico(r.created_at) === mes).length,
    compras: pagos.filter((p) => p.tipo === "exclusivo").length,
    sesiones: pagos.filter((p) => p.tipo === "sesion").length,
    ingresos: Math.round(pagos.reduce((s, p) => s + p.monto, 0) * 100) / 100,
  };
}

/** Cuentas del mes por publicación (con detalle por red), de más a menos; «Sin origen» (base null) al final. */
export function porOrigen(registros: Registro[], mes: string): Origen[] {
  const grupos = new Map<string | null, Map<string, number>>();
  let sin = 0;
  for (const r of registros) {
    if (!r.dia.startsWith(mes)) continue;
    if (!r.ref) { sin += r.cuentas; continue; }
    const base = refBase(r.ref);
    const g = grupos.get(base) ?? new Map<string, number>();
    g.set(r.ref, (g.get(r.ref) ?? 0) + r.cuentas);
    grupos.set(base, g);
  }
  const filas: Origen[] = [...grupos].map(([base, g]) => ({
    base,
    total: [...g.values()].reduce((s, n) => s + n, 0),
    redes: [...g].map(([ref, cuentas]) => ({ ref, cuentas })).sort((a, b) => b.cuentas - a.cuentas || a.ref.localeCompare(b.ref)),
  }));
  filas.sort((a, b) => b.total - a.total || String(a.base).localeCompare(String(b.base)));
  return sin ? [...filas, { base: null, total: sin, redes: [] }] : filas;
}

/** Tareas de Redes palomeadas en el mes, la más reciente primero, con las cuentas que trajo su ref desde ese día. */
export function publicaciones(tareas: Tarea[], registros: Registro[], mes: string): Publicacion[] {
  return tareas
    .filter((t) => t.area === "Redes" && t.estado === "hecho" && t.hecho_en?.startsWith(mes))
    .map((t) => ({
      id: t.id,
      titulo: t.titulo,
      fecha: t.hecho_en!,
      ref: t.ref,
      cuentas: t.ref ? registros.filter((r) => r.ref && refBase(r.ref) === t.ref && r.dia >= t.hecho_en!).reduce((s, r) => s + r.cuentas, 0) : null,
    }))
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

/** Enlace de la publicación con su ?ref=<base>-<red>. Acepta ruta («/simulador») o URL completa. */
export function enlaceConRef(enlace: string, ref: string, red: Red): string {
  const u = new URL(enlace || "/", SITIO);
  u.searchParams.set("ref", `${ref}-${red}`);
  return u.toString();
}
