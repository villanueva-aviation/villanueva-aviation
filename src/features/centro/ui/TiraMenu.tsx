import { useState } from "react";
import { AREAS, ESTADOS, type Area, type Estado, type Tarea } from "../hoy.ts";

/** Acciones de una tarea: mover, editar, cambiar fecha, abrir enlace, borrar. Sirve en touch y con teclado. */
export function TiraMenu({ t, onCerrar, onMover, onGuardar, onBorrar }: { t: Tarea; onCerrar: () => void; onMover: (e: Estado) => void; onGuardar: (t: Tarea) => void; onBorrar: () => void }) {
  const [f, setF] = useState(t);
  const enlaceOk = /^https?:\/\//i.test(t.enlace);
  return (
    <div className="cm-hoja-fondo" onClick={onCerrar} onKeyDown={(e) => e.key === "Escape" && onCerrar()}>
      <div className="cm-hoja" role="dialog" aria-modal="true" aria-label={t.titulo} onClick={(e) => e.stopPropagation()}>
        <h2>{t.titulo}</h2>
        <div className="cm-fila" aria-label="Mover a">
          {ESTADOS.filter((e) => e.id !== t.estado).map((e) => (
            <button key={e.id} type="button" className="cm-btn" onClick={() => onMover(e.id)}>Mover a {e.nombre}</button>
          ))}
          {enlaceOk && <a className="cm-btn" href={t.enlace} target="_blank" rel="noopener noreferrer">Abrir enlace ↗</a>}
        </div>
        <label className="cm-campo">Título<input value={f.titulo} maxLength={200} onChange={(e) => setF({ ...f, titulo: e.target.value })} autoFocus /></label>
        <div className="cm-fila" style={{ display: "grid", gridTemplateColumns: "1fr 1fr" }}>
          <label className="cm-campo">Fecha (vacía = sin fecha)<input type="date" value={f.fecha ?? ""} onChange={(e) => setF({ ...f, fecha: e.target.value || null })} /></label>
          <label className="cm-campo">Área<select value={f.area} onChange={(e) => setF({ ...f, area: e.target.value as Area })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</select></label>
        </div>
        <label className="cm-campo">Nota<textarea value={f.nota} maxLength={2000} onChange={(e) => setF({ ...f, nota: e.target.value })} /></label>
        <label className="cm-campo">Enlace<input type="url" value={f.enlace} maxLength={500} placeholder="https://…" onChange={(e) => setF({ ...f, enlace: e.target.value })} /></label>
        <div className="cm-fila" style={{ justifyContent: "space-between" }}>
          <button type="button" className="cm-btn" style={{ color: "#ff8f80", borderColor: "#6b3434" }} onClick={() => { if (confirm(`¿Borrar «${t.titulo}»? No se puede deshacer.`)) onBorrar(); }}>Borrar</button>
          <span className="cm-fila">
            <button type="button" className="cm-btn" onClick={onCerrar}>Cancelar</button>
            <button type="button" className="cm-btn cm-btn-oro" onClick={() => { if (f.titulo.trim()) onGuardar({ ...f, titulo: f.titulo.trim(), enlace: f.enlace.trim() }); }}>Guardar</button>
          </span>
        </div>
      </div>
    </div>
  );
}
