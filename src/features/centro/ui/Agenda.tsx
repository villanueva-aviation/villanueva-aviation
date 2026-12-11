import { useState } from "react";
import type { Reserva } from "../../admin/reservas.ts";
import { fechaLocal, type Tarea } from "../hoy.ts";
import { diasSemana, itemsSemana, lunesDe } from "../agenda.ts";
import { COLOR_AREA } from "./colores.ts";

const mover = (lunes: string, semanas: number) => {
  const [a, m, d] = lunes.split("-").map(Number);
  return lunesDe(fechaLocal(new Date(a, m - 1, d + semanas * 7)));
};
const etiquetaDia = (f: string) => {
  const [a, m, d] = f.split("-").map(Number);
  return new Date(a, m - 1, d).toLocaleDateString("es-MX", { weekday: "short", day: "numeric" }).replace(/\./g, "");
};

/** Semana de lunes a domingo: sesiones confirmadas (hora de México) y tareas con fecha. */
export function Agenda({ reservas, tareas, hoy, onPersona, onTarea }: { reservas: Reserva[]; tareas: Tarea[]; hoy: string; onPersona: (clave: string) => void; onTarea: (t: Tarea) => void }) {
  const [lunes, setLunes] = useState(() => lunesDe(hoy));
  const dias = itemsSemana(reservas, tareas, lunes);
  const [primero, , , , , , ultimo] = diasSemana(lunes);
  const rango = `${etiquetaDia(primero)} – ${etiquetaDia(ultimo)}`;
  return (
    <div className="cm-lista">
      <div className="cm-fila" style={{ alignItems: "center", justifyContent: "space-between" }}>
        <span className="cm-fila">
          <button type="button" className="cm-btn" aria-label="Semana anterior" onClick={() => setLunes(mover(lunes, -1))}>‹</button>
          <button type="button" className="cm-btn" onClick={() => setLunes(lunesDe(hoy))}>Esta semana</button>
          <button type="button" className="cm-btn" aria-label="Semana siguiente" onClick={() => setLunes(mover(lunes, 1))}>›</button>
        </span>
        <span style={{ color: "#9fb0c8", textTransform: "capitalize" }}>{rango}</span>
      </div>
      <div className="cm-semana">
        {Object.entries(dias).map(([fecha, items]) => (
          <section key={fecha} className={`cm-dia ${fecha === hoy ? "hoy" : ""}`} aria-label={etiquetaDia(fecha)}>
            <header>{etiquetaDia(fecha)}</header>
            {items.length === 0 && <p className="cm-vacio" style={{ padding: 0 }}>—</p>}
            {items.map((i) =>
              i.tipo === "sesion" ? (
                <button key={i.id} type="button" className="cm-chip-ag sesion" onClick={() => i.clave && onPersona(i.clave)}>
                  <b>{i.hora ?? "Sin hora"}</b> {i.titulo}
                </button>
              ) : (
                <button key={i.id} type="button" className={`cm-chip-ag ${i.tarea?.estado === "hecho" ? "hecha" : ""}`} style={{ ["--c" as string]: COLOR_AREA[i.tarea!.area] }} onClick={() => onTarea(i.tarea!)}>
                  {i.titulo}
                </button>
              ),
            )}
          </section>
        ))}
      </div>
      <p className="cm-vacio">Las sesiones están en hora de México. Toca una sesión para abrir la ficha de la persona.</p>
    </div>
  );
}
