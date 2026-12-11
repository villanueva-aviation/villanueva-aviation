import { useState } from "react";
import { AREAS, type Area } from "../hoy.ts";

/** Alta rápida: título, fecha (hoy por defecto) y área. */
export function NuevaTarea({ hoy, onCrear, deshabilitado }: { hoy: string; onCrear: (t: { titulo: string; fecha: string | null; area: Area }) => Promise<boolean>; deshabilitado?: boolean }) {
  const [titulo, setTitulo] = useState("");
  const [fecha, setFecha] = useState(hoy);
  const [area, setArea] = useState<Area>("Redes");
  return (
    <form
      className="cm-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const limpio = titulo.trim();
        if (!limpio) return;
        if (await onCrear({ titulo: limpio, fecha: fecha || null, area })) setTitulo("");
      }}
    >
      <input type="text" value={titulo} maxLength={200} onChange={(e) => setTitulo(e.target.value)} placeholder="Nueva tarea…" aria-label="Nueva tarea" disabled={deshabilitado} />
      <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} aria-label="Fecha" disabled={deshabilitado} />
      <select value={area} onChange={(e) => setArea(e.target.value as Area)} aria-label="Área" disabled={deshabilitado}>
        {AREAS.map((a) => <option key={a}>{a}</option>)}
      </select>
      <button type="submit" className="cm-btn cm-btn-oro" disabled={deshabilitado}>Agregar</button>
    </form>
  );
}
