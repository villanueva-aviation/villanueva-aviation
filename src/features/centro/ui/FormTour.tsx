import { useEffect, useMemo, useState } from "react";
import { armarParadas, leerCodigos, regionPropia, type Indice, type Origen, type TourPropio } from "../tours.ts";
import { cargarIndice } from "../toursDatos";

const ORIGENES: { id: Origen; nombre: string }[] = [
  { id: "ivao-hq", nombre: "IVAO HQ" },
  { id: "ivao-div", nombre: "IVAO división" },
  { id: "beyondatc", nombre: "BeyondATC" },
  { id: "otro", nombre: "Otro" },
];

/** Alta de un tour propio, o edición (en edición los aeropuertos no cambian). */
export function FormTour({ inicial, onGuardar, onCancelar }: {
  inicial?: TourPropio;
  onGuardar: (t: Omit<TourPropio, "id">) => Promise<boolean>;
  onCancelar: () => void;
}) {
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [origen, setOrigen] = useState<Origen>(inicial?.origen ?? "ivao-div");
  const [division, setDivision] = useState(inicial?.division ?? "");
  const [enlace, setEnlace] = useState(inicial?.enlace ?? "");
  const [texto, setTexto] = useState(inicial ? inicial.paradas.map((p) => p.icao).join(" ") : "");
  const [indice, setIndice] = useState<Indice | null>(null);
  const [sinIndice, setSinIndice] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (inicial) return;
    let vivo = true;
    cargarIndice().then((i) => vivo && setIndice(i), () => vivo && setSinIndice(true));
    return () => { vivo = false; };
  }, [inicial]);

  const armado = useMemo(() => (inicial ? { paradas: inicial.paradas, error: null } : indice ? armarParadas(leerCodigos(texto), indice) : null), [inicial, indice, texto]);
  const nm = useMemo(() => {
    if (!armado || armado.error) return 0;
    return regionPropia({ id: "x", nombre: "", origen, division, enlace, paradas: armado.paradas, notas: [] }).tramos.reduce((s, t) => s + t.nm, 0);
  }, [armado, origen, division, enlace]);
  const listo = !!nombre.trim() && !!armado && !armado.error && !guardando;

  return (
    <form
      className="cm-tour-form"
      onSubmit={async (e) => {
        e.preventDefault();
        if (!listo || !armado) return;
        setGuardando(true);
        const ok = await onGuardar({
          nombre: nombre.trim(), origen, division: origen === "ivao-div" ? division.trim() : "", enlace: enlace.trim(),
          paradas: armado.paradas, notas: inicial?.notas ?? armado.paradas.slice(1).map(() => ""),
        });
        setGuardando(false);
        if (ok) onCancelar();
      }}
    >
      <h3>{inicial ? "Editar tour" : "Nuevo tour"}</h3>
      <label className="cm-campo">Nombre
        <input type="text" value={nombre} maxLength={80} onChange={(e) => setNombre(e.target.value)} placeholder="Tour de México 2026" required autoFocus />
      </label>
      <div className="cm-tour-form-fila">
        <label className="cm-campo">Origen
          <select value={origen} onChange={(e) => setOrigen(e.target.value as Origen)}>
            {ORIGENES.map((o) => <option key={o.id} value={o.id}>{o.nombre}</option>)}
          </select>
        </label>
        {origen === "ivao-div" && (
          <label className="cm-campo">División
            <input type="text" value={division} maxLength={40} onChange={(e) => setDivision(e.target.value)} placeholder="México" />
          </label>
        )}
      </div>
      <label className="cm-campo">Enlace (opcional)
        <input type="url" value={enlace} maxLength={300} onChange={(e) => setEnlace(e.target.value)} placeholder="Página del tour" />
      </label>
      <label className="cm-campo">Aeropuertos en orden
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} disabled={!!inicial} placeholder="MMGL MMMX MMUN …" spellCheck={false} />
      </label>
      <p className={`cm-tour-form-nota ${armado?.error && texto.trim() ? "mal" : ""}`} aria-live="polite">
        {inicial ? "Los aeropuertos no se cambian al editar."
          : sinIndice ? "No se pudo cargar la lista de aeropuertos. Revisa tu conexión."
          : !indice ? "Cargando aeropuertos…"
          : !texto.trim() ? "Pega los códigos OACI separados por espacio, coma o guion."
          : armado?.error ?? `${armado!.paradas.length - 1} tramos · ${nm.toLocaleString("es-MX")} nm`}
      </p>
      <div className="cm-tour-form-botones">
        <button type="button" className="cm-btn" onClick={onCancelar}>Cancelar</button>
        <button type="submit" className="cm-btn cm-btn-oro" disabled={!listo}>{guardando ? "Guardando…" : inicial ? "Guardar" : "Agregar tour"}</button>
      </div>
    </form>
  );
}
