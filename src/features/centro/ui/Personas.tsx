import { useState } from "react";
import { buscar, enlaceWhatsapp, ETAPAS, lineaDeTiempo, type Datos, type Etapa, type Persona } from "../personas.ts";

const NOMBRE_ETAPA = Object.fromEntries(ETAPAS.map((e) => [e.id, e.nombre])) as Record<Etapa, string>;
const COLOR_ETAPA: Record<Etapa, string> = { interesado: "#f0b24a", agendada: "#3fe0a0", cliente: "#e8c766", inactivo: "#6f839e" };
const ICONO = { reserva: "📝", sesion: "🛫", nota: "✏️", tarea: "☑", pago: "💳" } as const;
const CAMPOS: { k: keyof Datos; nombre: string }[] = [
  { k: "pais", nombre: "País" },
  { k: "avion", nombre: "Simulador y avión" },
  { k: "nivel", nombre: "Nivel" },
  { k: "objetivo", nombre: "Objetivo" },
];

export interface CambioPersona { nombre: string; etapa_manual: Etapa | null; datos: Datos }

function Etiqueta({ etapa }: { etapa: Etapa }) {
  return <span className="cm-etapa" style={{ ["--c" as string]: COLOR_ETAPA[etapa] }}>{NOMBRE_ETAPA[etapa]}</span>;
}

function Ficha({ p, onCerrar, onGuardar, onNota, bloqueado }: { p: Persona; onCerrar: () => void; onGuardar: (c: CambioPersona) => Promise<boolean>; onNota: (texto: string) => Promise<boolean>; bloqueado: boolean }) {
  const [f, setF] = useState<CambioPersona>({ nombre: p.nombre, etapa_manual: p.guardada?.etapa_manual ?? null, datos: { ...p.datos } });
  const [nota, setNota] = useState("");
  const [guardado, setGuardado] = useState(false);
  const cambiado = f.nombre !== p.nombre || f.etapa_manual !== (p.guardada?.etapa_manual ?? null) || CAMPOS.some(({ k }) => f.datos[k] !== p.datos[k]);
  return (
    <article className="cm-ficha" aria-label={`Ficha de ${p.nombre}`}>
      <div className="cm-fila" style={{ justifyContent: "space-between", alignItems: "center" }}>
        <button type="button" className="cm-btn cm-solo-movil" onClick={onCerrar}>‹ Personas</button>
        <Etiqueta etapa={p.etapa} />
      </div>
      <h2>{p.nombre}</h2>
      {p.email ? <a href={`mailto:${p.email}`} className="cm-correo">{p.email}</a> : <span className="cm-vacio" style={{ padding: 0 }}>Sin correo</span>}
      {p.contacto && (enlaceWhatsapp(p.contacto)
        ? <a href={enlaceWhatsapp(p.contacto)!} target="_blank" rel="noreferrer" className="cm-correo">WhatsApp: {p.contacto}</a>
        : <span className="cm-correo">Discord: {p.contacto}</span>)}
      {p.esCadete && <span className="cm-vacio" style={{ padding: 0 }}>Cadete registrado en el sitio</span>}

      <div className="cm-datos">
        <label className="cm-campo">Nombre<input value={f.nombre} maxLength={120} onChange={(e) => setF({ ...f, nombre: e.target.value })} disabled={bloqueado} /></label>
        <label className="cm-campo">Etapa
          <select value={f.etapa_manual ?? ""} onChange={(e) => setF({ ...f, etapa_manual: (e.target.value || null) as Etapa | null })} disabled={bloqueado}>
            <option value="">Automática ({NOMBRE_ETAPA[p.etapaSugerida]})</option>
            {ETAPAS.map((e) => <option key={e.id} value={e.id}>{e.nombre}</option>)}
          </select>
        </label>
        {CAMPOS.map(({ k, nombre }) => (
          <label key={k} className="cm-campo">{nombre}<input value={f.datos[k]} maxLength={200} onChange={(e) => setF({ ...f, datos: { ...f.datos, [k]: e.target.value } })} disabled={bloqueado} /></label>
        ))}
      </div>
      <div className="cm-fila">
        <button type="button" className="cm-btn cm-btn-oro" disabled={bloqueado || !cambiado || !f.nombre.trim()} onClick={async () => { if (await onGuardar({ ...f, nombre: f.nombre.trim() })) { setGuardado(true); setTimeout(() => setGuardado(false), 2000); } }}>
          Guardar cambios
        </button>
        {guardado && <span style={{ color: "#7fd6a4", alignSelf: "center" }}>Guardado</span>}
      </div>

      <form className="cm-nota" onSubmit={async (e) => { e.preventDefault(); const t = nota.trim(); if (t && (await onNota(t))) setNota(""); }}>
        <textarea value={nota} maxLength={2000} onChange={(e) => setNota(e.target.value)} placeholder="Agregar nota: qué le recomendaste, qué quedó pendiente…" aria-label="Nueva nota" disabled={bloqueado} />
        <button type="submit" className="cm-btn" disabled={bloqueado || !nota.trim()}>Agregar nota</button>
      </form>

      <ol className="cm-tiempo" aria-label="Línea de tiempo">
        {lineaDeTiempo(p).map((ev, i) => (
          <li key={i}>
            <span aria-hidden="true">{ICONO[ev.tipo]}</span>
            <div><small>{new Date(ev.fecha.length === 16 ? ev.fecha + ":00" : ev.fecha).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })}</small><p>{ev.texto}</p></div>
          </li>
        ))}
        {lineaDeTiempo(p).length === 0 && <li className="cm-vacio">Todavía no hay historia.</li>}
      </ol>
    </article>
  );
}

/** Lista con buscador + ficha de la persona abierta. */
export function Personas({ personas, abierta, onAbrir, onGuardar, onNota, onNuevo, sinMigracion }: {
  personas: Persona[];
  abierta: string | null;
  onAbrir: (clave: string | null) => void;
  onGuardar: (p: Persona, c: CambioPersona) => Promise<boolean>;
  onNota: (p: Persona, texto: string) => Promise<boolean>;
  onNuevo: (nombre: string, email: string) => Promise<string | null>;
  sinMigracion: boolean;
}) {
  const [q, setQ] = useState("");
  const [nuevo, setNuevo] = useState<{ nombre: string; email: string } | null>(null);
  const lista = buscar(personas, q);
  const p = personas.find((x) => x.clave === abierta) ?? null;
  return (
    <div className={`cm-personas ${p ? "con-ficha" : ""}`}>
      {sinMigracion && <div className="cm-aviso" style={{ gridColumn: "1 / -1" }}>Falta correr la migración 0027 (<code>centro_personas</code>) en Supabase → SQL Editor. Puedes ver a las personas, pero no guardar notas ni cambios.</div>}
      <div className="cm-lista cm-col-lista">
        <div className="cm-fila">
          <input className="cm-buscar" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar nombre, correo, país…" aria-label="Buscar persona" />
          <button type="button" className="cm-btn" onClick={() => setNuevo({ nombre: "", email: "" })} disabled={sinMigracion}>+ Contacto</button>
        </div>
        {nuevo && (
          <form className="cm-form" style={{ gridTemplateColumns: "1fr" }} onSubmit={async (e) => { e.preventDefault(); const clave = await onNuevo(nuevo.nombre.trim(), nuevo.email.trim()); if (clave) { setNuevo(null); onAbrir(clave); } }}>
            <input type="text" value={nuevo.nombre} maxLength={120} onChange={(e) => setNuevo({ ...nuevo, nombre: e.target.value })} placeholder="Nombre" aria-label="Nombre" autoFocus />
            <input type="email" value={nuevo.email} maxLength={200} onChange={(e) => setNuevo({ ...nuevo, email: e.target.value })} placeholder="Correo (opcional)" aria-label="Correo" />
            <span className="cm-fila"><button type="submit" className="cm-btn cm-btn-oro" disabled={!nuevo.nombre.trim()}>Crear</button><button type="button" className="cm-btn" onClick={() => setNuevo(null)}>Cancelar</button></span>
          </form>
        )}
        {lista.length === 0 && <p className="cm-vacio">{q ? "Nadie coincide con la búsqueda." : "Aquí aparecerá quien reserve una sesión, y los contactos que agregues."}</p>}
        {lista.map((x) => (
          <button key={x.clave} type="button" className="cm-item cm-persona" aria-current={x.clave === abierta ? "true" : undefined} onClick={() => onAbrir(x.clave)}>
            <span className="cm-avatar" aria-hidden="true">{x.nombre.slice(0, 1).toUpperCase()}</span>
            <span style={{ display: "grid", textAlign: "left", minWidth: 0 }}>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.nombre}</span>
              <span className="meta">{[x.datos.pais, x.datos.avion].filter(Boolean).join(" · ") || (x.esCadete ? "Cadete" : "Contacto")}</span>
            </span>
            <Etiqueta etapa={x.etapa} />
          </button>
        ))}
      </div>
      {p ? (
        <Ficha key={p.clave} p={p} onCerrar={() => onAbrir(null)} onGuardar={(c) => onGuardar(p, c)} onNota={(t) => onNota(p, t)} bloqueado={sinMigracion} />
      ) : (
        <p className="cm-vacio cm-sin-ficha">Elige a alguien para ver su ficha.</p>
      )}
    </div>
  );
}
