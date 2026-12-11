import { supabase } from "../../lib/supabaseClient";
import { fetchTodosCadetes } from "../admin/cadetes";
import { esSinMigracion } from "./hoy.ts";
import type { CadeteBasico, Nota, Pago, PersonaGuardada } from "./personas.ts";

function revisar(error: { code?: string; message: string } | null) {
  if (!error) return;
  throw new Error(esSinMigracion(error) ? "SIN_MIGRACION_0027" : error.message);
}

export async function fetchPersonasGuardadas(): Promise<PersonaGuardada[]> {
  const { data, error } = await supabase.from("centro_personas").select("clave, nombre, etapa_manual, pais, avion, nivel, objetivo, origen, created_at");
  revisar(error);
  return (data as PersonaGuardada[]) ?? [];
}

export async function guardarPersona(p: Omit<PersonaGuardada, "created_at">): Promise<void> {
  const { error } = await supabase.from("centro_personas").upsert(p, { onConflict: "clave" });
  revisar(error);
}

export async function fetchNotas(): Promise<Nota[]> {
  const { data, error } = await supabase.from("centro_notas").select("id, persona_clave, texto, created_at").order("created_at");
  revisar(error);
  return (data as Nota[]) ?? [];
}

export async function crearNota(persona_clave: string, texto: string): Promise<Nota> {
  const { data, error } = await supabase.from("centro_notas").insert({ persona_clave, texto }).select("id, persona_clave, texto, created_at").single();
  revisar(error);
  return data as Nota;
}

/** Compras completadas (Exclusivo y sesiones). Si una consulta no está permitida todavía, esa parte queda vacía. */
export async function fetchPagos(): Promise<Pago[]> {
  const [exclusivo, sesiones] = await Promise.all([
    supabase.from("pagos").select("email, monto, moneda, estado, created_at").eq("estado", "completado"),
    supabase.from("pagos_sesiones").select("email, monto, moneda, estado, created_at").eq("estado", "completado"),
  ]);
  return [
    ...((exclusivo.data ?? []) as Omit<Pago, "tipo">[]).map((p) => ({ ...p, monto: Number(p.monto), tipo: "exclusivo" as const })),
    ...((sesiones.data ?? []) as Omit<Pago, "tipo">[]).map((p) => ({ ...p, monto: Number(p.monto), tipo: "sesion" as const })),
  ];
}

export const fetchCadetes = (): Promise<CadeteBasico[]> => fetchTodosCadetes().catch(() => []);
