import { useState } from "react";
import { avanzar, avionDe, esIvao, estadoDe, etiquetaOrigen, formatoHoras, paisesVisitados, pendientesIvao, resumen, type EstadoTramo, type Estados, type Region, type TourPropio, type Volados } from "../tours.ts";
import { Globo } from "./Globo";
import { Mapa } from "./MapaTour";
import { FormTour } from "./FormTour";

const lugarDe = (r: Region, icao: string) => r.paradas.find((p) => p.icao === icao)?.lugar ?? icao;

export interface ToursProps {
  regiones: Region[];
  volados: Volados;
  estados: Estados;
  propios: TourPropio[];
  onEstado: (tramoId: string, estado: EstadoTramo) => void;
  onCrear: (t: Omit<TourPropio, "id">) => Promise<boolean>;
  onEditar: (t: TourPropio) => Promise<boolean>;
  onBorrar: (id: string) => void;
  sinMigracion30: boolean;
  activo: string | null;
  abierta: string | null;
  onAbrir: (id: string | null) => void;
  onMarcar: (tramoId: string, volado: boolean) => void;
  onActivar: (id: string) => void;
  sinMigracion: boolean;
  aviones: Map<string, string>;
  onAvion: (tourId: string, avion: string) => void;
}

const SUGERENCIAS = ["Cessna Citation X (C750)", "Cessna 172", "Cessna 152", "Cessna 208 Caravan", "Beechcraft A36 Bonanza", "Piper PA-28R Arrow", "Piper PA-34 Seneca", "Beechcraft King Air 350", "Boeing 737-800", "Boeing 787-10", "Boeing 747-8", "Airbus A320neo", "Airbus A350", "H135"];

/** «✈ Avión: X · Cambiar», editable en su lugar. */
function AvionTour({ id, aviones, onAvion, bloqueado }: { id: string; aviones: Map<string, string>; onAvion: ToursProps["onAvion"]; bloqueado: boolean }) {
  const actual = avionDe(id, aviones);
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState(actual);
  if (!editando) return (
    <div className="cm-avion">
      ✈ Avión: <b>{actual || "sin asignar"}</b>
      <button type="button" className="cm-btn" disabled={bloqueado} onClick={() => { setTexto(actual); setEditando(true); }}>{actual ? "Cambiar" : "Asignar avión"}</button>
    </div>
  );
  return (
    <form className="cm-avion" onSubmit={(e) => { e.preventDefault(); onAvion(id, texto); setEditando(false); }}>
      ✈ Avión:
      <input autoFocus list="cm-aviones" value={texto} maxLength={80} onChange={(e) => setTexto(e.target.value)} placeholder="Ej. Boeing 737-800" />
      <datalist id="cm-aviones">{SUGERENCIAS.map((a) => <option key={a} value={a} />)}</datalist>
      <button type="submit" className="cm-btn cm-btn-oro">Guardar</button>
      <button type="button" className="cm-btn" onClick={() => setEditando(false)}>Cancelar</button>
    </form>
  );
}

function Tarjeta({ r, volados, activo, onAbrir, aviones }: { r: Region; volados: Volados; activo: string | null; onAbrir: (id: string) => void; aviones: Map<string, string> }) {
  const s = resumen(r, volados);
  return (
    <button type="button" className={`cm-region ${r.id === activo ? "activa" : ""}`} onClick={() => onAbrir(r.id)}>
      <span className="cm-region-tit"><b>{r.nombre}</b>{r.id === activo && <em>Activo</em>}</span>
      {r.propio && <small className="cm-origen">{etiquetaOrigen(r.propio)}</small>}
      {avionDe(r.id, aviones) && <small className="cm-origen">✈ {avionDe(r.id, aviones)}</small>}
      <span className="cm-region-num">{s.visitadas}/{s.total} <small>paradas</small></span>
      <span className="cm-barra"><i style={{ width: `${(s.visitadas / s.total) * 100}%` }} /></span>
      <small>{s.siguiente ? `Siguiente: ${s.siguiente.de} → ${s.siguiente.a}` : "¡Tour completo!"}</small>
    </button>
  );
}

export function Tours(props: ToursProps) {
  const { regiones, volados, activo, abierta, onAbrir, onMarcar, onActivar, sinMigracion, propios, onCrear, sinMigracion30, aviones, onAvion } = props;
  const [nuevo, setNuevo] = useState(false);
  const region = regiones.find((r) => r.id === abierta);
  const aviso = sinMigracion && <div className="cm-aviso">Falta correr la migración 0028 (<code>centro_tours</code>) en Supabase → SQL Editor. Puedes ver las rutas, pero no marcar tramos.</div>;

  if (region?.propio) {
    const t = propios.find((x) => x.id === region.id);
    return t ? <DetallePropio {...props} region={region} tour={t} aviso={aviso} /> : null;
  }

  if (!region) {
    const sellos = paisesVisitados(regiones, volados).size;
    const fijos = regiones.filter((r) => !r.propio), mios = regiones.filter((r) => r.propio);
    return (
      <div className="cm-tours">
        {aviso}
        <div className="cm-pasaporte">
          <Globo regiones={regiones} volados={volados} />
          <p>{sellos === 1 ? "1 país sellado" : `${sellos} países sellados`} · {regiones.length} tours</p>
        </div>
        <div className="cm-tours-cab">
          <h2>Tus tours</h2>
          {!nuevo && !sinMigracion30 && <button type="button" className="cm-btn cm-btn-oro" onClick={() => setNuevo(true)}>+ Tour</button>}
        </div>
        {sinMigracion30 && <div className="cm-aviso">Para agregar tours de IVAO o BeyondATC falta correr la migración 0030 (<code>centro_tours_propios</code>) en Supabase → SQL Editor.</div>}
        {nuevo && <FormTour onGuardar={onCrear} onCancelar={() => setNuevo(false)} />}
        {mios.length > 0
          ? <div className="cm-regiones">{mios.map((r) => <Tarjeta key={r.id} r={r} volados={volados} activo={activo} onAbrir={onAbrir} aviones={aviones} />)}</div>
          : !nuevo && !sinMigracion30 && <p className="cm-vacio">Agrega aquí tus tours de IVAO HQ, de una división o de BeyondATC.</p>}
        <div className="cm-tours-cab"><h2>Tours por región</h2></div>
        <div className="cm-regiones">{fijos.map((r) => <Tarjeta key={r.id} r={r} volados={volados} activo={activo} onAbrir={onAbrir} aviones={aviones} />)}</div>
      </div>
    );
  }

  const s = resumen(region, volados);
  return (
    <div className="cm-tours">
      {aviso}
      <div className="cm-tour-cab">
        <button type="button" className="cm-btn" onClick={() => onAbrir(null)}>← Todos los tours</button>
        <h2>{region.nombre}</h2>
        {region.id === activo
          ? <span className="cm-etapa">Tour activo</span>
          : <button type="button" className="cm-btn cm-btn-oro" disabled={sinMigracion} onClick={() => onActivar(region.id)}>Hacer tour activo</button>}
      </div>
      <AvionTour key={region.id} id={region.id} aviones={aviones} onAvion={onAvion} bloqueado={sinMigracion} />
      <div className="cm-tour-datos">
        <div><b>{s.visitadas}/{s.total}</b><small>paradas</small></div>
        <div><b>{s.nm.toLocaleString("es-MX")}</b><small>nm volados</small></div>
        <div><b>{formatoHoras(s.min)}</b><small>horas aprox.</small></div>
      </div>
      <Mapa regiones={regiones} volados={volados} region={region} />
      <div className="cm-siguiente">
        {s.siguiente ? (
          <>Siguiente tramo: <b>{s.siguiente.de} → {s.siguiente.a}</b> · {lugarDe(region, s.siguiente.a)} · {s.siguiente.nm.toLocaleString("es-MX")} nm · {formatoHoras(s.siguiente.min)}
            {s.siguiente.avisos.map((a) => <span key={a} className="cm-tramo-aviso">{a}</span>)}</>
        ) : <b>¡Tour completo!</b>}
      </div>
      <ol className="cm-tramos">
        {region.tramos.map((t, i) => {
          const fecha = volados.get(t.id);
          return (
            <li key={t.id} className={fecha ? "hecho" : ""}>
              <input type="checkbox" id={`tr-${t.id}`} checked={!!fecha} disabled={sinMigracion} onChange={(e) => onMarcar(t.id, e.target.checked)} aria-label={`Marcar ${lugarDe(region, t.a)} como volado`} />
              <label htmlFor={`tr-${t.id}`}>
                <b>{i + 1}. {lugarDe(region, t.a)}</b>
                <small><code>{t.de} → {t.a}</code>{fecha && ` · volado el ${fecha}`}</small>
                {t.avisos.map((a) => <span key={a} className="cm-tramo-aviso">{a}</span>)}
              </label>
              <span className="cm-tramo-num"><b>{t.nm.toLocaleString("es-MX")} nm</b>{formatoHoras(t.min)}</span>
            </li>
          );
        })}
      </ol>
      <p className="cm-vacio">Distancias en línea recta entre aeropuertos; el tiempo supone unos 470 kt más rodaje. Tu plan real de SimBrief será un poco más largo.</p>
    </div>
  );
}

const NOMBRE_ESTADO: Record<EstadoTramo, string> = { pendiente: "Pendiente", volado: "Volado", reportado: "Reportado", validado: "Validado" };
const ORDEN: EstadoTramo[] = ["pendiente", "volado", "reportado", "validado"];

function DetallePropio({ region, tour, aviso, volados, estados, activo, onAbrir, onActivar, onEstado, onEditar, onBorrar, sinMigracion, aviones, onAvion }: ToursProps & { region: Region; tour: TourPropio; aviso: React.ReactNode }) {
  const [editando, setEditando] = useState(false);
  const ivao = esIvao(tour.origen);
  const s = resumen(region, volados);
  const p = pendientesIvao(region, volados, estados);
  const nota = (i: number) => {
    const t = window.prompt(`Nota del tramo ${i + 1} (ruta, nivel, avión…)`, tour.notas[i] ?? "");
    if (t === null) return;
    const notas = region.tramos.map((_, k) => (k === i ? t.trim().slice(0, 300) : tour.notas[k] ?? ""));
    onEditar({ ...tour, notas });
  };
  return (
    <div className="cm-tours">
      {aviso}
      <div className="cm-tour-cab">
        <button type="button" className="cm-btn" onClick={() => onAbrir(null)}>← Todos los tours</button>
        <h2>{region.nombre}</h2>
        <span className="cm-etapa" style={{ "--c": "#7fb8ff" } as React.CSSProperties}>{etiquetaOrigen(tour)}</span>
        {region.id === activo
          ? <span className="cm-etapa">Tour activo</span>
          : <button type="button" className="cm-btn cm-btn-oro" disabled={sinMigracion} onClick={() => onActivar(region.id)}>Hacer tour activo</button>}
      </div>
      <AvionTour key={region.id} id={region.id} aviones={aviones} onAvion={onAvion} bloqueado={sinMigracion} />
      {editando && <FormTour inicial={tour} onGuardar={(d) => onEditar({ ...tour, ...d })} onCancelar={() => setEditando(false)} />}
      <div className="cm-tour-datos">
        <div><b>{s.visitadas}/{s.total}</b><small>paradas</small></div>
        <div><b>{s.nm.toLocaleString("es-MX")}</b><small>nm volados</small></div>
        {ivao && <div><b>{p.porReportar.length}</b><small>por reportar</small></div>}
        {ivao && <div><b>{p.porValidar.length}</b><small>por validar</small></div>}
      </div>
      <Mapa regiones={[region]} volados={volados} region={region} />
      <div className="cm-siguiente">
        {s.siguiente
          ? <>Siguiente tramo: <b>{s.siguiente.de} → {s.siguiente.a}</b> · {lugarDe(region, s.siguiente.a)} · {s.siguiente.nm.toLocaleString("es-MX")} nm</>
          : <b>¡Tour completo!</b>}
      </div>
      <ol className="cm-tramos cm-tramos-propios">
        {region.tramos.map((t, i) => {
          const e = estadoDe(t.id, volados, estados);
          const sig = avanzar(e, ivao), ant = ORDEN[ORDEN.indexOf(e) - 1];
          return (
            <li key={t.id} className={e !== "pendiente" ? "hecho" : ""}>
              <button type="button" className={`cm-estado cm-estado-${e}`} disabled={sinMigracion || sig === e} onClick={() => onEstado(t.id, sig)}
                title={sig === e ? NOMBRE_ESTADO[e] : `Pasar a ${NOMBRE_ESTADO[sig].toLowerCase()}`}>{NOMBRE_ESTADO[e]}</button>
              <div>
                <b>{i + 1}. {lugarDe(region, t.a)}</b>
                <small><code>{t.de} → {t.a}</code>{volados.get(t.id) && ` · volado el ${volados.get(t.id)}`}</small>
                {t.nota && <span className="cm-tramo-nota">{t.nota}</span>}
                <span className="cm-tramo-acc">
                  <button type="button" onClick={() => nota(i)}>{t.nota ? "Editar nota" : "Nota"}</button>
                  {ant && <button type="button" disabled={sinMigracion} onClick={() => onEstado(t.id, ant)}>Regresar a {NOMBRE_ESTADO[ant].toLowerCase()}</button>}
                </span>
              </div>
              <span className="cm-tramo-num"><b>{t.nm.toLocaleString("es-MX")} nm</b></span>
            </li>
          );
        })}
      </ol>
      <div className="cm-tour-pie">
        {tour.enlace && /^https?:\/\//.test(tour.enlace) && <a className="cm-btn" href={tour.enlace} target="_blank" rel="noopener noreferrer">Página del tour ↗</a>}
        {!editando && <button type="button" className="cm-btn" onClick={() => setEditando(true)}>Editar</button>}
        <button type="button" className="cm-btn cm-btn-peligro" onClick={() => { if (window.confirm(`¿Borrar «${tour.nombre}» y su avance? No se puede deshacer.`)) onBorrar(tour.id); }}>Borrar tour</button>
      </div>
      <p className="cm-vacio">{ivao ? "Toca el estado de cada tramo para avanzarlo: volado, reportado en IVAO y validado. " : ""}Distancias en línea recta entre aeropuertos.</p>
    </div>
  );
}
