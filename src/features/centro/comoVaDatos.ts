import { supabase } from "../../lib/supabaseClient";
import type { Registro } from "./comoVa.ts";

/** Cuentas nuevas por día y ?ref= (solo conteos). Sin la migración 0029 la función no existe: SIN_MIGRACION_0029. */
export async function fetchRegistros(desde: string, hasta: string): Promise<Registro[]> {
  const { data, error } = await supabase.rpc("centro_registros", { desde, hasta });
  if (error) throw new Error(error.code === "PGRST202" || error.code === "42883" ? "SIN_MIGRACION_0029" : error.message);
  return ((data ?? []) as Registro[]).map((r) => ({ dia: r.dia, ref: r.ref, cuentas: Number(r.cuentas) }));
}
