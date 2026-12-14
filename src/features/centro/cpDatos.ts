import { supabase } from "../../lib/supabaseClient";
import { esSinMigracion } from "./hoy.ts";
import type { IntentoCp, LeccionCp, PreguntaCp } from "./cp.ts";

function revisar(error: { code?: string; message: string } | null) {
  if (!error) return;
  throw new Error(esSinMigracion(error) ? "SIN_MIGRACION_0032" : error.message);
}

export async function fetchCp(): Promise<{ lecciones: LeccionCp[]; preguntas: PreguntaCp[]; terminadas: Set<string>; intentos: IntentoCp[] }> {
  const [l, p, a, i] = await Promise.all([
    supabase.from("centro_cp_lecciones").select("*").order("modulo").order("orden"),
    supabase.from("centro_cp_preguntas").select("*"),
    supabase.from("centro_cp_avance").select("leccion"),
    supabase.from("centro_cp_intentos").select("*").order("creado_en", { ascending: false }).limit(50),
  ]);
  for (const r of [l, p, a, i]) revisar(r.error);
  return {
    lecciones: (l.data ?? []) as LeccionCp[],
    preguntas: (p.data ?? []) as PreguntaCp[],
    terminadas: new Set(((a.data ?? []) as { leccion: string }[]).map((x) => x.leccion)),
    intentos: (i.data ?? []) as IntentoCp[],
  };
}

export async function marcarTerminada(leccion: string): Promise<void> {
  const { error } = await supabase.from("centro_cp_avance").upsert({ leccion, terminada_en: new Date().toISOString() }, { onConflict: "leccion" });
  revisar(error);
}

export async function guardarIntento(i: Omit<IntentoCp, "id" | "creado_en">): Promise<IntentoCp> {
  const { data, error } = await supabase.from("centro_cp_intentos").insert(i).select().single();
  revisar(error);
  return data as IntentoCp;
}
