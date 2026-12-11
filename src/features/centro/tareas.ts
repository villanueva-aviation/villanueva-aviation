import { supabase } from "../../lib/supabaseClient";
import { esSinMigracion, type Area, type Tarea } from "./hoy.ts";

const TABLA = "centro_tareas";
const COLUMNAS = "id, titulo, fecha, area, estado, hecho_en, nota, enlace, persona_clave, orden, created_at";

/** Si la migración 0026 no se ha corrido, avisa con un error reconocible en vez de una lista vacía. */
function revisar(error: { code?: string; message: string } | null) {
  if (!error) return;
  if (esSinMigracion(error)) throw new Error("SIN_MIGRACION");
  throw new Error(error.message);
}

/** Columnas de la migración 0029; sin ella se leen las de antes y textos/ref quedan vacíos. */
const CON_TEXTOS = `${COLUMNAS}, textos, ref`;
let hayTextos = true;
const completar = (t: Omit<Tarea, "textos" | "ref"> & Partial<Tarea>): Tarea => ({ ...t, textos: t.textos ?? {}, ref: t.ref ?? null });

export async function fetchTareas(): Promise<Tarea[]> {
  const leer = (cols: string) => supabase.from(TABLA).select(cols).order("orden").order("created_at");
  let r = await leer(hayTextos ? CON_TEXTOS : COLUMNAS);
  if (r.error?.code === "42703" && hayTextos) { hayTextos = false; r = await leer(COLUMNAS); }
  revisar(r.error);
  return ((r.data ?? []) as unknown as Tarea[]).map(completar);
}

export async function crearTarea(t: { titulo: string; fecha: string | null; area: Area; nota?: string; enlace?: string }): Promise<Tarea> {
  const { data, error } = await supabase.from(TABLA).insert({ ...t, nota: t.nota ?? "", enlace: t.enlace ?? "" }).select(hayTextos ? CON_TEXTOS : COLUMNAS).single();
  revisar(error);
  return completar(data as unknown as Tarea);
}

export async function guardarTarea(t: Tarea): Promise<void> {
  const { titulo, fecha, area, estado, hecho_en, nota, enlace, persona_clave, orden } = t;
  const { error } = await supabase.from(TABLA).update({ titulo, fecha, area, estado, hecho_en, nota, enlace, persona_clave, orden }).eq("id", t.id);
  revisar(error);
}

export async function borrarTarea(id: string): Promise<void> {
  const { error } = await supabase.from(TABLA).delete().eq("id", id);
  revisar(error);
}
