import { supabase } from "../../lib/supabaseClient";

export interface ReporteProblema {
  id: string;
  email: string;
  pagina: string | null;
  descripcion: string;
  navegador: string | null;
  estado: "abierto" | "resuelto";
  created_at: string;
  resuelto_at: string | null;
}

export async function enviarReporte(input: { userId: string; email: string; pagina: string | null; descripcion: string }) {
  return supabase.from("reportes_problema").insert({
    user_id: input.userId,
    email: input.email,
    pagina: input.pagina,
    descripcion: input.descripcion,
    navegador: navigator.userAgent.slice(0, 400),
  });
}

export async function fetchReportes(): Promise<ReporteProblema[]> {
  const { data, error } = await supabase
    .from("reportes_problema")
    .select("id, email, pagina, descripcion, navegador, estado, created_at, resuelto_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as ReporteProblema[]) ?? [];
}

export async function contarReportesAbiertos(): Promise<number> {
  const { count, error } = await supabase.from("reportes_problema").select("id", { count: "exact", head: true }).eq("estado", "abierto");
  if (error) throw new Error(error.message);
  return count ?? 0;
}

export async function marcarResuelto(id: string) {
  return supabase.from("reportes_problema").update({ estado: "resuelto", resuelto_at: new Date().toISOString() }).eq("id", id);
}
