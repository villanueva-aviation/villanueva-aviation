import type { Reserva } from "../admin/reservas.ts";
import { fechaLocal, type Tarea } from "./hoy.ts";
import { claveDe } from "./personas.ts";

const aFecha = (f: string) => { const [a, m, d] = f.split("-").map(Number); return new Date(a, m - 1, d); };

/** Lunes de la semana de la fecha (las semanas van de lunes a domingo). */
export const lunesDe = (f: string) => { const d = aFecha(f); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fechaLocal(d); };
export const diasSemana = (lunes: string) =>
  Array.from({ length: 7 }, (_, i) => { const d = aFecha(lunes); d.setDate(d.getDate() + i); return fechaLocal(d); });

export interface ItemAgenda { id: string; tipo: "sesion" | "tarea"; hora: string | null; titulo: string; clave?: string; tarea?: Tarea }

/** Sesiones confirmadas (por hora) y luego tareas con fecha, para cada día de la semana. */
export function itemsSemana(reservas: Reserva[], tareas: Tarea[], lunes: string): Record<string, ItemAgenda[]> {
  const dias: Record<string, ItemAgenda[]> = Object.fromEntries(diasSemana(lunes).map((f) => [f, []]));
  for (const r of reservas)
    if (r.estado === "confirmada" && r.fecha_preferida && dias[r.fecha_preferida])
      dias[r.fecha_preferida].push({ id: r.id, tipo: "sesion", hora: r.horario_preferido, titulo: r.tema ?? "Sesión", clave: claveDe(r.email) });
  for (const f of Object.keys(dias)) dias[f].sort((a, b) => (a.hora ?? "99").localeCompare(b.hora ?? "99"));
  for (const t of tareas) if (t.fecha && dias[t.fecha]) dias[t.fecha].push({ id: t.id, tipo: "tarea", hora: null, titulo: t.titulo, tarea: t });
  return dias;
}
