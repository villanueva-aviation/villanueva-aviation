import { useState } from "react";
import { AREAS, ESTADOS, esAtrasada, type Area, type Estado, type Tarea } from "../hoy.ts";
import { COLOR_AREA, diaLargo } from "./colores.ts";

/** Todas las tareas, filtrables por área y estado. La casilla marca hecho; tocar el título abre sus acciones. */
export function ListaTareas({ tareas, hoy, onMover, onAbrir }: { tareas: Tarea[]; hoy: string; onMover: (t: Tarea, e: Estado) => void; onAbrir: (t: Tarea) => void }) {
  const [area, setArea] = useState<Area | null>(null);
  const [estado, setEstado] = useState<Estado | "pendientes">("pendientes");
  const lista = tareas
    .filter((t) => (!area || t.area === area) && (estado === "pendientes" ? t.estado !== "hecho" : t.estado === estado))
    .sort((a, b) => (a.fecha ?? "9999").localeCompare(b.fecha ?? "9999") || a.titulo.localeCompare(b.titulo));
  const chip = (activo: boolean, txt: string, fn: () => void) => <button key={txt} type="button" className="cm-chip" aria-pressed={activo} onClick={fn}>{txt}</button>;
  return (
    <div className="cm-lista">
      <div className="cm-fila">
        {chip(estado === "pendientes", "Pendientes", () => setEstado("pendientes"))}
        {ESTADOS.map((e) => chip(estado === e.id, e.nombre, () => setEstado(e.id)))}
      </div>
      <div className="cm-fila">
        {chip(area === null, "Todas", () => setArea(null))}
        {AREAS.map((a) => chip(area === a, a, () => setArea(a)))}
      </div>
      {lista.length === 0 && <p className="cm-vacio">Nada con estos filtros.</p>}
      {lista.map((t) => (
        <div key={t.id} className="cm-item">
          <input type="checkbox" checked={t.estado === "hecho"} onChange={(e) => onMover(t, e.target.checked ? "hecho" : "por_hacer")} aria-label={`Marcar «${t.titulo}» como hecha`} style={{ width: 22, height: 22, accentColor: "#7fd6a4" }} />
          <button type="button" className="txt" onClick={() => onAbrir(t)}>
            <span style={{ textDecoration: t.estado === "hecho" ? "line-through" : undefined, opacity: t.estado === "hecho" ? 0.6 : 1 }}>{t.titulo}</span>
            <span className="meta">
              <span><span className="cm-punto" style={{ ["--c" as string]: COLOR_AREA[t.area] }} /> {t.area}</span>
              <span>{t.fecha ? diaLargo(t.fecha) : "Sin fecha"}</span>
              {t.estado === "en_curso" && <span style={{ color: "#7fd6a4" }}>En curso</span>}
              {esAtrasada(t, hoy) && <span style={{ color: "#ff8f80" }}>Atrasada</span>}
            </span>
          </button>
          <span />
        </div>
      ))}
    </div>
  );
}
