import { supabase } from "../../lib/supabaseClient";
import { esSinMigracion } from "./hoy.ts";
import type { Region, Volados } from "./tours.ts";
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

export async function fetchVolados(): Promise<Volados> {
  const { data, error } = await supabase.from("centro_tours").select("tramo_id, volado_en");
  revisar(error);
  return new Map(((data ?? []) as { tramo_id: string; volado_en: string }[]).map((x) => [x.tramo_id, x.volado_en]));
}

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
