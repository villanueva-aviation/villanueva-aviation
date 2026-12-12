import type { Reserva } from "../admin/reservas.ts";
import type { Tarea } from "./hoy.ts";

export type Etapa = "interesado" | "agendada" | "cliente" | "inactivo";
export const ETAPAS: { id: Etapa; nombre: string }[] = [
  { id: "interesado", nombre: "Interesado" },
  { id: "agendada", nombre: "Sesión agendada" },
  { id: "cliente", nombre: "Cliente" },
  { id: "inactivo", nombre: "Inactivo" },
];

export interface PersonaGuardada {
  clave: string;
  nombre: string;
  etapa_manual: Etapa | null;
  pais: string;
  avion: string;
  nivel: string;
  objetivo: string;
  origen: "manual" | "editado";
  created_at: string;
}
export interface Nota { id: string; persona_clave: string; texto: string; created_at: string }
export interface Pago { email: string; monto: number; moneda: string; estado: string; created_at: string; tipo: "exclusivo" | "sesion" }
export interface CadeteBasico { user_id: string; email: string; nombre: string | null; created_at: string }
export interface Datos { nivel: string; objetivo: string; avion: string; pais: string }

export interface Persona {
  clave: string;
  nombre: string;
  email: string | null;
  etapa: Etapa;
  etapaSugerida: Etapa;
  datos: Datos;
  /** WhatsApp o Discord que dejó en su última solicitud. */
  contacto: string;
  reservas: Reserva[];
  notas: Nota[];
  tareas: Tarea[];
  pagos: Pago[];
  esCadete: boolean;
  guardada: PersonaGuardada | null;
  actividad: string;
}

/** Enlace de WhatsApp si el contacto parece un número (8+ dígitos); si no, null (será un usuario de Discord). */
export function enlaceWhatsapp(contacto: string): string | null {
  const digitos = contacto.replace(/\D/g, "");
  return digitos.length >= 8 && !/[a-z]/i.test(contacto) ? `https://wa.me/${digitos}` : null;
}

export const claveDe = (email: string) => email.trim().toLowerCase();

const ETIQUETAS: [keyof Datos, string][] = [["nivel", "Nivel:"], ["objetivo", "Objetivo:"], ["avion", "Simulador y avión:"], ["pais", "País / zona horaria:"]];

/** Lee los datos que el formulario de diagnóstico guarda en `comentarios` («Nivel: …», etc.). Texto libre → vacío. */
export function datosDeComentarios(texto: string | null): Datos {
  const d: Datos = { nivel: "", objetivo: "", avion: "", pais: "" };
  for (const linea of (texto ?? "").split(/\r?\n/))
    for (const [k, etiqueta] of ETIQUETAS) if (linea.startsWith(etiqueta)) d[k] = linea.slice(etiqueta.length).trim();
  return d;
}

function sugerir(p: Pick<Persona, "reservas" | "pagos">, hoy: string): Etapa {
  if (p.pagos.some((x) => x.estado === "completado")) return "cliente";
  if (p.reservas.some((r) => r.estado === "confirmada" && (r.fecha_preferida ?? "") >= hoy)) return "agendada";
  if (p.reservas.some((r) => r.estado === "pendiente")) return "interesado";
  return "inactivo";
}

/** Junta reservas, cadetes, contactos guardados, notas, tareas y pagos en una persona por correo (en minúsculas). */
export function armarPersonas(
  d: { reservas: Reserva[]; cadetes: CadeteBasico[]; guardadas: PersonaGuardada[]; notas: Nota[]; tareas: Tarea[]; pagos: Pago[] },
  hoy: string,
): Persona[] {
  const m = new Map<string, Persona>();
  const de = (clave: string, email: string | null) => {
    let p = m.get(clave);
    if (!p) {
      p = {
        clave, nombre: "", email, etapa: "inactivo", etapaSugerida: "inactivo", datos: { nivel: "", objetivo: "", avion: "", pais: "" }, contacto: "",
        reservas: [], notas: [], tareas: [], pagos: [], esCadete: false, guardada: null, actividad: "",
      };
      m.set(clave, p);
    }
    return p;
  };
  const toca = (p: Persona, f: string) => { if (f > p.actividad) p.actividad = f; };

  for (const c of d.cadetes) {
    const p = de(claveDe(c.email), c.email);
    p.esCadete = true;
    p.nombre ||= c.nombre ?? "";
    toca(p, c.created_at);
  }
  for (const r of [...d.reservas].sort((a, b) => a.created_at.localeCompare(b.created_at))) {
    const p = de(claveDe(r.email), r.email);
    p.reservas.push(r);
    const leidos = datosDeComentarios(r.comentarios);
    for (const k of Object.keys(leidos) as (keyof Datos)[]) if (leidos[k]) p.datos[k] = leidos[k];
    if (r.contacto?.trim()) p.contacto = r.contacto.trim();
    toca(p, r.created_at);
  }
  for (const x of d.pagos) { const p = de(claveDe(x.email), x.email); p.pagos.push(x); toca(p, x.created_at); }
  for (const g of d.guardadas) {
    const p = de(g.clave, g.clave.includes("@") ? g.clave : null);
    p.guardada = g;
    if (g.nombre) p.nombre = g.nombre;
    for (const k of ["nivel", "objetivo", "avion", "pais"] as const) if (g[k]) p.datos[k] = g[k];
    toca(p, g.created_at);
  }
  for (const nota of d.notas) { const p = m.get(nota.persona_clave); if (p) { p.notas.push(nota); toca(p, nota.created_at); } }
  for (const t of d.tareas) { const p = t.persona_clave ? m.get(t.persona_clave) : undefined; if (p) { p.tareas.push(t); toca(p, t.created_at); } }

  for (const p of m.values()) {
    p.nombre ||= p.email ? p.email.split("@")[0] : "Sin nombre";
    p.etapaSugerida = sugerir(p, hoy);
    p.etapa = p.guardada?.etapa_manual ?? p.etapaSugerida;
  }
  return [...m.values()].sort((a, b) => b.actividad.localeCompare(a.actividad));
}

/** Los cadetes registrados solo se listan si tienen algo ligado; los demás orígenes siempre. */
export const visibles = (ps: Persona[]) =>
  ps.filter((p) => !p.esCadete || p.reservas.length || p.notas.length || p.tareas.length || p.pagos.length || p.guardada);

const plano = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Busca en todas las personas (incluye cadetes sin vínculos) por nombre, correo o datos. */
export function buscar(ps: Persona[], q: string) {
  const t = plano(q.trim());
  if (!t) return visibles(ps);
  return ps.filter((p) => plano([p.nombre, p.email ?? "", ...Object.values(p.datos)].join(" ")).includes(t));
}

export interface Evento { fecha: string; tipo: "reserva" | "sesion" | "nota" | "tarea" | "pago"; texto: string }

const ESTADO_RESERVA: Record<string, string> = { pendiente: "Pidió", confirmada: "Confirmada:", rechazada: "Rechazada:" };

/** Historia de la persona, lo más reciente primero. */
export function lineaDeTiempo(p: Persona): Evento[] {
  const ev: Evento[] = [];
  for (const r of p.reservas) {
    ev.push({ fecha: r.created_at, tipo: "reserva", texto: `${ESTADO_RESERVA[r.estado] ?? r.estado} ${r.tema ?? r.tipo}` });
    if (r.estado === "confirmada" && r.fecha_preferida)
      ev.push({ fecha: `${r.fecha_preferida}T${r.horario_preferido ?? "00:00"}`, tipo: "sesion", texto: `Sesión${r.horario_preferido ? ` ${r.horario_preferido}` : ""} (hora de México)` });
  }
  for (const n of p.notas) ev.push({ fecha: n.created_at, tipo: "nota", texto: n.texto });
  for (const t of p.tareas) ev.push({ fecha: t.fecha ?? t.created_at, tipo: "tarea", texto: `${t.estado === "hecho" ? "✓ " : ""}${t.titulo}` });
  for (const x of p.pagos)
    ev.push({ fecha: x.created_at, tipo: "pago", texto: `${x.tipo === "exclusivo" ? "Compró Contenido Exclusivo" : "Pagó una sesión"} ($${x.monto} ${x.moneda})` });
  return ev.sort((a, b) => b.fecha.localeCompare(a.fecha));
}
