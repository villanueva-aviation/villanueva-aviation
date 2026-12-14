import { supabase } from "../../lib/supabaseClient";
import { esSinMigracion } from "./hoy.ts";
import { avionesDeAjustes, claveAvion, type EstadoTramo, type Estados, type Indice, type Region, type TourPropio, type Volados } from "./tours.ts";
import datos from "./tours.json";
import type { GeometryCollection, Topology } from "topojson-specification";

export type Paises = Topology<{ countries: GeometryCollection<{ name: string }> }>;
let mapaBase: Promise<Paises | null> | null = null;
/** Contornos de países (se descargan una sola vez y los comparten el globo y los mapas de cada tour). */
export const cargarMapa = () => (mapaBase ??= fetch("/data/paises-50m.json").then((r) => r.json() as Promise<Paises>).catch(() => null));

export const REGIONES = (datos as { regiones: Region[] }).regiones;

function revisar(error: { code?: string; message: string } | null) {
  if (!error) return;
  throw new Error(esSinMigracion(error) ? "SIN_MIGRACION_0028" : error.message);
}

export async function fetchVolados(): Promise<{ volados: Volados; estados: Estados }> {
  let r = await supabase.from("centro_tours").select("tramo_id, volado_en, estado");
  // Sin la migración 0030 la columna estado no existe: todo cuenta como volado.
  if (r.error?.code === "42703") r = await supabase.from("centro_tours").select("tramo_id, volado_en") as typeof r;
  revisar(r.error);
  const filas = (r.data ?? []) as { tramo_id: string; volado_en: string; estado?: string }[];
  return {
    volados: new Map(filas.map((x) => [x.tramo_id, x.volado_en])),
    estados: new Map(filas.flatMap((x) => (x.estado === "reportado" || x.estado === "validado" ? [[x.tramo_id, x.estado] as const] : []))),
  };
}

/** Estado de un tramo de tour propio: «pendiente» borra la fila; los demás conservan la fecha en que se voló. */
export async function guardarEstado(tramo_id: string, estado: EstadoTramo, volado_en: string): Promise<void> {
  const { error } = estado === "pendiente"
    ? await supabase.from("centro_tours").delete().eq("tramo_id", tramo_id)
    : await supabase.from("centro_tours").upsert({ tramo_id, volado_en, estado }, { onConflict: "tramo_id" });
  revisar(error);
}

function revisar30(error: { code?: string; message: string } | null) {
  if (!error) return;
  throw new Error(esSinMigracion(error) ? "SIN_MIGRACION_0030" : error.message);
}

const COLS_PROPIO = "id, nombre, origen, division, enlace, paradas, notas";

export async function fetchToursPropios(): Promise<TourPropio[]> {
  const { data, error } = await supabase.from("centro_tours_propios").select(COLS_PROPIO).order("created_at");
  revisar30(error);
  return (data ?? []) as TourPropio[];
}

export async function crearTourPropio(t: Omit<TourPropio, "id">): Promise<TourPropio> {
  const { data, error } = await supabase.from("centro_tours_propios").insert(t).select(COLS_PROPIO).single();
  revisar30(error);
  return data as TourPropio;
}

/** Edición: nombre, origen, división, enlace y notas (los aeropuertos no se cambian). */
export async function guardarTourPropio(t: TourPropio): Promise<void> {
  const { id, nombre, origen, division, enlace, notas } = t;
  const { error } = await supabase.from("centro_tours_propios").update({ nombre, origen, division, enlace, notas }).eq("id", id);
  revisar30(error);
}

/** Borra el tour y su avance. */
export async function borrarTourPropio(id: string): Promise<void> {
  const r1 = await supabase.from("centro_tours").delete().like("tramo_id", `${id}:%`);
  revisar(r1.error);
  const r2 = await supabase.from("centro_tours_propios").delete().eq("id", id);
  revisar30(r2.error);
}

let indice: Promise<Indice> | null = null;
/** Índice de aeropuertos OACI (~380 KB comprimido): solo se descarga al dar de alta un tour. */
export const cargarIndice = () => (indice ??= fetch("/data/aeropuertos-oaci.json").then((r) => (r.ok ? (r.json() as Promise<Indice>) : Promise.reject(new Error(String(r.status))))).catch((e) => { indice = null; throw e; }));

export async function marcarTramo(tramo_id: string, volado_en: string | null): Promise<void> {
  const { error } = volado_en
    ? await supabase.from("centro_tours").upsert({ tramo_id, volado_en }, { onConflict: "tramo_id" })
    : await supabase.from("centro_tours").delete().eq("tramo_id", tramo_id);
  revisar(error);
}

export async function fetchTourActivo(): Promise<string | null> {
  const { data, error } = await supabase.from("centro_ajustes").select("valor").eq("clave", "tour_activo").maybeSingle();
  revisar(error);
  return (data as { valor: string } | null)?.valor || null;
}

export async function guardarTourActivo(id: string): Promise<void> {
  const { error } = await supabase.from("centro_ajustes").upsert({ clave: "tour_activo", valor: id }, { onConflict: "clave" });
  revisar(error);
}

export async function fetchAviones(): Promise<Map<string, string>> {
  const { data, error } = await supabase.from("centro_ajustes").select("clave, valor").like("clave", "avion:%");
  revisar(error);
  return avionesDeAjustes((data ?? []) as { clave: string; valor: string }[]);
}

/** Vacío = quitar el avión elegido (vuelve al de siempre). */
export async function guardarAvion(tourId: string, avion: string): Promise<void> {
  const { error } = avion.trim()
    ? await supabase.from("centro_ajustes").upsert({ clave: claveAvion(tourId), valor: avion.trim().slice(0, 80) }, { onConflict: "clave" })
    : await supabase.from("centro_ajustes").delete().eq("clave", claveAvion(tourId));
  revisar(error);
}
