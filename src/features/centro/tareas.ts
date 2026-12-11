import { supabase } from "../../lib/supabaseClient";
import type { Area, Tarea } from "./hoy.ts";

const TABLA = "centro_tareas";
const COLUMNAS = "id, titulo, fecha, area, estado, hecho_en, nota, enlace, persona_clave, orden, created_at";

/** Si la migración 0026 no se ha corrido, avisa con un error reconocible en vez de una lista vacía. */
function revisar(error: { code?: string; message: string } | null) {
  if (!error) return;
  if (error.code === "42P01" || error.code === "PGRST205" || error.message.includes(TABLA)) throw new Error("SIN_MIGRACION");
  throw new Error(error.message);
}

export async function fetchTareas(): Promise<Tarea[]> {
  const { data, error } = await supabase.from(TABLA).select(COLUMNAS).order("orden").order("created_at");
  revisar(error);
  return (data as Tarea[]) ?? [];
}

export async function crearTarea(t: { titulo: string; fecha: string | null; area: Area; nota?: string; enlace?: string }): Promise<Tarea> {
  const { data, error } = await supabase.from(TABLA).insert({ ...t, nota: t.nota ?? "", enlace: t.enlace ?? "" }).select(COLUMNAS).single();
  revisar(error);
  return data as Tarea;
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
