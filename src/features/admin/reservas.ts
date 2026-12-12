import { supabase } from "../../lib/supabaseClient";
import { PREFIJO_INSIGNIA_PRACTICA, PREFIJO_PROYECTO_FINAL } from "../payments/reglasSesiones";
import type { RespuestaReserva } from "./respuesta";

export interface Reserva {
  id: string;
  user_id: string;
  email: string;
  tipo: "revision" | "examen";
  tema: string | null;
  fecha_preferida: string | null;
  horario_preferido: string | null;
  comentarios: string | null;
  estado: string;
  motivo_revision: string | null;
  tiempo_escritura_segundos: number | null;
  contacto: string | null;
  respuesta: string | null;
  respuesta_en: string | null;
  respuesta_leida_en: string | null;
  created_at: string;
}

const COLUMNS =
  "id, user_id, email, tipo, tema, fecha_preferida, horario_preferido, comentarios, estado, motivo_revision, tiempo_escritura_segundos, contacto, respuesta, respuesta_en, respuesta_leida_en, created_at";

export async function fetchTodasReservas(): Promise<Reserva[]> {
  const { data } = await supabase.from("reservas").select(COLUMNS).order("created_at", { ascending: false });
  return (data as Reserva[]) ?? [];
}

export async function actualizarEstadoReserva(id: string, estado: string) {
  return supabase.from("reservas").update({ estado, motivo_revision: null }).eq("id", id);
}

export async function rechazarReserva(id: string, motivo: string) {
  return supabase.from("reservas").update({ estado: "rechazada", motivo_revision: motivo }).eq("id", id);
}

/** Mensaje del fundador que el cadete verá al entrar a su cuenta. Vacío = borrar el mensaje. */
export async function enviarRespuesta(id: string, texto: string) {
  const respuesta = texto.trim() || null;
  return supabase.from("reservas").update({ respuesta, respuesta_en: respuesta ? new Date().toISOString() : null, respuesta_leida_en: null }).eq("id", id);
}

/** Respuestas del fundador a las solicitudes del cadete actual (RLS limita a las suyas). */
export async function fetchMisRespuestas(): Promise<RespuestaReserva[]> {
  const { data, error } = await supabase.from("reservas").select("id, tipo, tema, respuesta, respuesta_en, respuesta_leida_en").not("respuesta", "is", null);
  return error ? [] : ((data ?? []) as RespuestaReserva[]);
}

export async function marcarRespuestaLeida(id: string) {
  return supabase.rpc("marcar_respuesta_leida", { p_id: id });
}

export const temaProyectoFinal = (moduloTitulo: string) => `${PREFIJO_PROYECTO_FINAL} ${moduloTitulo}`;

export const temaInsigniaPractica = (modelo: string) => `${PREFIJO_INSIGNIA_PRACTICA} ${modelo}`;

/** Temas de los vuelos prácticos que el fundador ya aprobó (estado "completada") a este cadete. */
export async function fetchPracticosAprobados(userId: string): Promise<string[]> {
  const { data } = await supabase
    .from("reservas")
    .select("tema")
    .eq("user_id", userId) // el fundador puede leer todas las filas; aquí solo cuentan las suyas
    .eq("estado", "completada")
    .like("tema", `${PREFIJO_INSIGNIA_PRACTICA}%`);
  return (data ?? []).map((r) => r.tema as string);
}

/** Reservas propias (cadete) que coinciden con un tema exacto, más recientes primero. RLS ya limita a las del usuario actual. */
export async function fetchMisReservasPorTema(tema: string): Promise<Reserva[]> {
  const { data } = await supabase
    .from("reservas")
    .select(COLUMNS)
    .eq("tema", tema)
    .order("created_at", { ascending: false });
  return (data as Reserva[]) ?? [];
}

export async function contarReservasPendientes(): Promise<number> {
  const { count } = await supabase
    .from("reservas")
    .select("id", { count: "exact", head: true })
    .eq("estado", "pendiente");
  return count ?? 0;
}
