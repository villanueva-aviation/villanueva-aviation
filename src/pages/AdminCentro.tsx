import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../features/auth/AuthContext";
import { ProtectedRoute } from "../features/auth/ProtectedRoute";
import { FOUNDER_EMAIL } from "../lib/constants";
import { ROUTES } from "../lib/routes";
import { anillo, ecosDelSitio, fechaLocal, mover, tirasDeHoy, type Area, type DatosSitio, type Estado, type Tarea } from "../features/centro/hoy.ts";
import { borrarTarea, crearTarea, fetchTareas, guardarTarea } from "../features/centro/tareas";
import { fetchDelSitio } from "../features/centro/delSitio";
import { Anillo } from "../features/centro/ui/Anillo";
import { Radar } from "../features/centro/ui/Radar";
import { Bahias, type TiraFija } from "../features/centro/ui/Bahias";
import { TiraMenu } from "../features/centro/ui/TiraMenu";
import { NuevaTarea } from "../features/centro/ui/NuevaTarea";
import { ListaTareas } from "../features/centro/ui/ListaTareas";
import { DelSitio } from "../features/centro/ui/DelSitio";
import { Agenda } from "../features/centro/ui/Agenda";
import { Personas, type CambioPersona } from "../features/centro/ui/Personas";
import { armarPersonas, claveDe, visibles, type CadeteBasico, type Nota, type Pago, type Persona, type PersonaGuardada } from "../features/centro/personas.ts";
import { crearNota, fetchCadetes, fetchNotas, fetchPagos, fetchPersonasGuardadas, guardarPersona } from "../features/centro/personasDatos";
import { REGIONES, borrarTourPropio, crearTourPropio, fetchAviones, fetchToursPropios, fetchTourActivo, fetchVolados, guardarAvion, guardarEstado, guardarTourActivo, guardarTourPropio, marcarTramo } from "../features/centro/toursDatos";
import { avionDe, esIvao, pendientesIvao, regionPropia, resumen, type EstadoTramo, type Estados, type TourPropio, type Volados } from "../features/centro/tours.ts";
import { Tours } from "../features/centro/ui/Tours";
import { ComoVa } from "../features/centro/ui/ComoVa";
import { Vuelos } from "../features/centro/ui/Vuelos";
import { Cp } from "../features/centro/ui/Cp";
import type { DatosAxolojet } from "../features/centro/axolojet.ts";
import { fetchRegistros } from "../features/centro/comoVaDatos";
import type { Registro } from "../features/centro/comoVa.ts";
import "../features/centro/ui/centro.css";

type Seccion = "hoy" | "agenda" | "personas" | "como-va" | "tours" | "vuelos" | "tareas" | "sitio" | "cp";
const SECCIONES: { id: Seccion; nombre: string }[] = [
  { id: "hoy", nombre: "Hoy" },
  { id: "agenda", nombre: "Agenda" },
  { id: "personas", nombre: "Personas" },
  { id: "como-va", nombre: "Cómo va" },
  { id: "tours", nombre: "Tours" },
  { id: "vuelos", nombre: "Vuelos" },
  { id: "tareas", nombre: "Tareas" },
  { id: "sitio", nombre: "Del sitio" },
  { id: "cp", nombre: "CP IVAO" },
];
const VACIO: DatosSitio = { reservas: [], reportes: [], vuelos: 0, maniobras: 0, graduados: 0 };

/** Solo en desarrollo: ?demo=1 muestra el Centro con datos de prueba sin sesión (para revisar el diseño). */
const modoDemo = (p: URLSearchParams) => (import.meta.env.DEV ? p.get("demo") : null);

/** Ruta del Centro: protegida por sesión, salvo el modo demo de desarrollo. */
export function RutaCentro() {
  const [params] = useSearchParams();
  if (modoDemo(params)) return <AdminCentro />;
  return <ProtectedRoute><AdminCentro /></ProtectedRoute>;
}

/** Manifiesto propio y botón de instalar, solo mientras el Centro está abierto. */
function useInstalable() {
  const [aviso, setAviso] = useState<(Event & { prompt: () => Promise<void> }) | null>(null);
  useEffect(() => {
    const link = Object.assign(document.createElement("link"), { rel: "manifest", href: "/centro.webmanifest" });
    const meta = Object.assign(document.createElement("meta"), { name: "theme-color", content: "#060e1a" });
    document.head.append(link, meta);
    const alAviso = (e: Event) => { e.preventDefault(); setAviso(e as Event & { prompt: () => Promise<void> }); };
    window.addEventListener("beforeinstallprompt", alAviso);
    return () => { link.remove(); meta.remove(); window.removeEventListener("beforeinstallprompt", alAviso); };
  }, []);
  return aviso ? () => aviso.prompt().finally(() => setAviso(null)) : null;
}

export function AdminCentro() {
  const { user, loading } = useAuth();
  const [params, setParams] = useSearchParams();
  const demo = modoDemo(params);
  const seccion = (SECCIONES.find((s) => s.id === params.get("s"))?.id ?? "hoy") as Seccion;
  const [hoy, setHoy] = useState(() => fechaLocal(new Date()));
  const [tareas, setTareas] = useState<Tarea[] | null>(null);
  const [sitio, setSitio] = useState<DatosSitio>(VACIO);
  const [error, setError] = useState<string | null>(null);
  const [abiertaId, setAbierta] = useState<string | null>(null);
  const [crm, setCrm] = useState<{ cadetes: CadeteBasico[]; guardadas: PersonaGuardada[]; notas: Nota[]; pagos: Pago[] }>({ cadetes: [], guardadas: [], notas: [], pagos: [] });
  const [sinMigracion27, setSinMigracion27] = useState(false);
  const [volados, setVolados] = useState<Volados>(() => new Map());
  const [tourActivo, setTourActivo] = useState<string | null>(null);
  const [aviones, setAviones] = useState<Map<string, string>>(new Map());
  const [sinMigracion28, setSinMigracion28] = useState(false);
  const [estados, setEstados] = useState<Estados>(() => new Map());
  const [propios, setPropios] = useState<TourPropio[]>([]);
  const [sinMigracion30, setSinMigracion30] = useState(false);
  const [registros, setRegistros] = useState<Registro[] | null>(null);
  const [sinMigracion29, setSinMigracion29] = useState(false);
  const [axolojet, setAxolojet] = useState<{ datos: DatosAxolojet | null; error: boolean }>({ datos: null, error: false });
  const instalar = useInstalable();
  const esFundador = !!demo || user?.email === FOUNDER_EMAIL;

  const cargar = useCallback(async () => {
    if (import.meta.env.DEV && demo) {
      const { TAREAS_DEMO, SITIO_DEMO, CRM_DEMO, TOURS_DEMO, REGISTROS_DEMO, AXOLOJET_DEMO } = await import("../features/centro/demo");
      if (demo === "sinmigracion") { setSinMigracion27(true); setSinMigracion28(true); setSinMigracion29(true); setSinMigracion30(true); return setError("SIN_MIGRACION"); }
      setTareas(TAREAS_DEMO);
      setSitio(SITIO_DEMO);
      setCrm(CRM_DEMO);
      setVolados(new Map(TOURS_DEMO.volados));
      setEstados(new Map(TOURS_DEMO.estados));
      setPropios(TOURS_DEMO.propios);
      setTourActivo(TOURS_DEMO.activo);
      setRegistros(REGISTROS_DEMO);
      setAxolojet({ datos: AXOLOJET_DEMO, error: false });
      return;
    }
    fetchDelSitio().then(setSitio);
    fetchTareas().then(setTareas, (e: Error) => setError(e.message));
    const faltante = (e: Error) => { if (e.message === "SIN_MIGRACION_0027") setSinMigracion27(true); return []; };
    Promise.all([fetchCadetes(), fetchPersonasGuardadas().catch(faltante), fetchNotas().catch(faltante), fetchPagos()])
      .then(([cadetes, guardadas, notas, pagos]) => setCrm({ cadetes, guardadas, notas, pagos }));
    const sin28 = (e: Error) => { if (e.message === "SIN_MIGRACION_0028") setSinMigracion28(true); else setError(e.message); };
    fetchVolados().then((v) => { setVolados(v.volados); setEstados(v.estados); }, sin28);
    fetchToursPropios().then(setPropios, (e: Error) => { if (e.message === "SIN_MIGRACION_0030") setSinMigracion30(true); else setError(e.message); });
    fetchTourActivo().then(setTourActivo, sin28);
    fetchAviones().then(setAviones, () => {});
    // Cuentas nuevas de los últimos ~13 meses, para comparar cualquier mes con el anterior.
    const desde = new Date(); desde.setMonth(desde.getMonth() - 13, 1);
    fetch("/api/axolojet").then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((datos: DatosAxolojet) => setAxolojet({ datos, error: false }), () => setAxolojet({ datos: null, error: true }));
    fetchRegistros(fechaLocal(desde), fechaLocal(new Date())).then(setRegistros, (e: Error) => { if (e.message === "SIN_MIGRACION_0029") setSinMigracion29(true); });
  }, [demo]);

  useEffect(() => {
    if (loading || !esFundador) return;
    cargar();
    // Cada 5 min (y al volver a la ventana) se refresca lo del sitio y cambia de día si pasó la medianoche.
    const refrescar = () => { setHoy(fechaLocal(new Date())); if (!demo) fetchDelSitio().then(setSitio); };
    const id = setInterval(refrescar, 5 * 60_000);
    const vis = () => document.visibilityState === "visible" && refrescar();
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", vis); };
  }, [loading, esFundador, cargar, demo]);

  const ecos = useMemo(() => ecosDelSitio(sitio, hoy), [sitio, hoy]);
  const ecosTodos = useMemo(() => ecosDelSitio(sitio, hoy, undefined, false), [sitio, hoy]);
  const tiras = useMemo(() => tirasDeHoy(tareas ?? [], hoy), [tareas, hoy]);
  const avance = useMemo(() => anillo(tareas ?? [], hoy), [tareas, hoy]);
  const regiones = useMemo(() => [...propios.map(regionPropia), ...REGIONES], [propios]);
  const regionActiva = regiones.find((r) => r.id === tourActivo);
  const siguienteTramo = regionActiva ? resumen(regionActiva, volados).siguiente : null;
  const fijas: TiraFija[] = useMemo(
    () => [
      ...sitio.reservas.filter((r) => r.estado === "confirmada" && r.fecha_preferida === hoy)
        .map((r) => ({ id: r.id, titulo: `Sesión ${r.horario_preferido ?? ""} · ${r.tema ?? "asesoría"}`, detalle: "CLIENTES · HOY" })),
      ...(regionActiva && siguienteTramo
        ? [{ id: "tour", titulo: `Volar ${siguienteTramo.de} → ${siguienteTramo.a} · ${regionActiva.paradas.find((p) => p.icao === siguienteTramo.a)?.lugar ?? ""}`, detalle: `VUELO · TOUR ${regionActiva.nombre.toUpperCase()} · ${siguienteTramo.nm} NM${avionDe(regionActiva.id, aviones) ? ` · ${avionDe(regionActiva.id, aviones).toUpperCase()}` : ""}`, area: "Vuelo" as const, onClick: () => setParams((p) => { const n = new URLSearchParams(p); n.set("s", "tours"); n.set("t", regionActiva.id); n.delete("p"); return n; }) }]
        : []),
      // Tours de IVAO con tramos volados que falta reportar.
      ...regiones.filter((r) => r.propio && esIvao(r.propio.origen)).flatMap((r) => {
        const { porReportar: pr } = pendientesIvao(r, volados, estados);
        return pr.length ? [{ id: `rep-${r.id}`, titulo: `Reportar en IVAO: ${pr[0].de} → ${pr[0].a}${pr.length > 1 ? ` (+${pr.length - 1})` : ""}`, detalle: `VUELO · ${r.nombre.toUpperCase()}`, area: "Vuelo" as const, onClick: () => setParams((p) => { const n = new URLSearchParams(p); n.set("s", "tours"); n.set("t", r.id); n.delete("p"); return n; }) }] : [];
      }),
    ],
    [sitio, hoy, regionActiva, siguienteTramo, setParams, regiones, volados, estados, aviones],
  );

  const personas = useMemo(() => armarPersonas({ ...crm, reservas: sitio.reservas, tareas: tareas ?? [] }, hoy), [crm, sitio.reservas, tareas, hoy]);
  const paraElegir = useMemo(() => visibles(personas).map((p) => ({ clave: p.clave, nombre: p.nombre })), [personas]);

  if (loading && !demo) return null;
  if (!esFundador) return <Navigate to={ROUTES.home} replace />;

  /** Cambio optimista: se ve al instante y se revierte si Supabase falla. */
  const aplicar = async (nueva: Tarea | null, vieja: Tarea, accion: () => Promise<void>) => {
    setTareas((ts) => (ts ?? []).flatMap((x) => (x.id !== vieja.id ? [x] : nueva ? [nueva] : [])));
    if (demo) return;
    try { await accion(); setError(null); }
    catch { setTareas((ts) => (ts ?? []).some((x) => x.id === vieja.id) ? (ts ?? []).map((x) => (x.id === vieja.id ? vieja : x)) : [...(ts ?? []), vieja]); setError("No se pudo guardar. Revisa tu conexión."); }
  };
  const moverTarea = (t: Tarea, e: Estado) => { const n = mover(t, e, hoy); setAbierta(null); aplicar(n, t, () => guardarTarea(n)); };
  const guardar = (n: Tarea) => { const vieja = tareas?.find((x) => x.id === n.id); setAbierta(null); if (vieja) aplicar(n, vieja, () => guardarTarea(n)); };
  const borrar = (t: Tarea) => { setAbierta(null); aplicar(null, t, () => borrarTarea(t.id)); };
  const crear = async (d: { titulo: string; fecha: string | null; area: Area }) => {
    if (demo) { setTareas((ts) => [...(ts ?? []), { id: `demo-${Date.now()}`, ...d, estado: "por_hacer", hecho_en: null, nota: "", enlace: "", persona_clave: null, orden: 999, created_at: new Date().toISOString(), textos: {}, ref: null }]); return true; }
    try { const t = await crearTarea(d); setTareas((ts) => [...(ts ?? []), t]); setError(null); return true; }
    catch { setError("No se pudo agregar la tarea. Revisa tu conexión."); return false; }
  };
  const ir = (s: Seccion, persona?: string | null, tour?: string | null) => setParams((p) => {
    const n = new URLSearchParams(p);
    if (s === "hoy") n.delete("s"); else n.set("s", s);
    if (persona) n.set("p", persona); else n.delete("p");
    if (tour) n.set("t", tour); else n.delete("t");
    return n;
  });
  const marcar = async (id: string, ok: boolean) => {
    const antes = volados;
    const n = new Map(volados);
    if (ok) n.set(id, hoy); else n.delete(id);
    setVolados(n);
    if (demo) return;
    try { await marcarTramo(id, ok ? hoy : null); setError(null); }
    catch { setVolados(antes); setError("No se pudo guardar el tramo. Revisa tu conexión."); }
  };
  /** Estado de un tramo de tour propio (optimista). */
  const cambiarEstado = async (id: string, e: EstadoTramo) => {
    const antes = { volados, estados };
    const fecha = volados.get(id) ?? hoy;
    const v = new Map(volados), es = new Map(estados);
    if (e === "pendiente") v.delete(id); else v.set(id, fecha);
    if (e === "reportado" || e === "validado") es.set(id, e); else es.delete(id);
    setVolados(v); setEstados(es);
    if (demo) return;
    try { await guardarEstado(id, e, fecha); setError(null); }
    catch { setVolados(antes.volados); setEstados(antes.estados); setError("No se pudo guardar el tramo. Revisa tu conexión."); }
  };
  const crearTour = async (d: Omit<TourPropio, "id">) => {
    if (demo) { setPropios((ts) => [...ts, { ...d, id: `demo-${Date.now()}` }]); return true; }
    try { const t = await crearTourPropio(d); setPropios((ts) => [...ts, t]); setError(null); return true; }
    catch { setError("No se pudo guardar el tour. Revisa tu conexión."); return false; }
  };
  const editarTour = async (t: TourPropio) => {
    const antes = propios;
    setPropios((ts) => ts.map((x) => (x.id === t.id ? t : x)));
    if (demo) return true;
    try { await guardarTourPropio(t); setError(null); return true; }
    catch { setPropios(antes); setError("No se pudo guardar el tour. Revisa tu conexión."); return false; }
  };
  const borrarTour = async (id: string) => {
    const antes = propios;
    setPropios((ts) => ts.filter((x) => x.id !== id));
    ir("tours", null, null);
    if (demo) return;
    try { await borrarTourPropio(id); setError(null); }
    catch { setPropios(antes); setError("No se pudo borrar el tour. Revisa tu conexión."); }
  };
  const activar = async (id: string) => {
    const antes = tourActivo;
    setTourActivo(id);
    if (demo) return;
    try { await guardarTourActivo(id); setError(null); }
    catch { setTourActivo(antes); setError("No se pudo cambiar el tour activo. Revisa tu conexión."); }
  };
  const cambiarAvion = async (id: string, avion: string) => {
    const antes = aviones;
    const n = new Map(aviones); if (avion.trim()) n.set(id, avion.trim()); else n.delete(id);
    setAviones(n);
    if (demo) return;
    try { await guardarAvion(id, avion); setError(null); }
    catch { setAviones(antes); setError("No se pudo guardar el avión del tour. Revisa tu conexión."); }
  };
  const abrirPersona = (clave: string | null) => { setAbierta(null); ir("personas", clave); };
  const guardarCambio = async (p: Persona, c: CambioPersona): Promise<boolean> => {
    const fila = { clave: p.clave, nombre: c.nombre, etapa_manual: c.etapa_manual, ...c.datos, origen: p.guardada?.origen ?? "editado" } as const;
    const antes = crm.guardadas;
    setCrm((x) => ({ ...x, guardadas: [...x.guardadas.filter((g) => g.clave !== p.clave), { ...fila, created_at: p.guardada?.created_at ?? new Date().toISOString() }] }));
    if (demo) return true;
    try { await guardarPersona(fila); setError(null); return true; }
    catch { setCrm((x) => ({ ...x, guardadas: antes })); setError("No se pudo guardar la ficha. Revisa tu conexión."); return false; }
  };
  const agregarNota = async (p: Persona, texto: string): Promise<boolean> => {
    if (demo) { setCrm((x) => ({ ...x, notas: [...x.notas, { id: `demo-${Date.now()}`, persona_clave: p.clave, texto, created_at: new Date().toISOString() }] })); return true; }
    try { const n = await crearNota(p.clave, texto); setCrm((x) => ({ ...x, notas: [...x.notas, n] })); setError(null); return true; }
    catch { setError("No se pudo guardar la nota. Revisa tu conexión."); return false; }
  };
  const nuevoContacto = async (nombre: string, email: string): Promise<string | null> => {
    const clave = email ? claveDe(email) : `manual:${crypto.randomUUID()}`;
    if (personas.some((p) => p.clave === clave)) return clave;
    const fila = { clave, nombre, etapa_manual: null, pais: "", avion: "", nivel: "", objetivo: "", origen: "manual" } as const;
    if (!demo) {
      try { await guardarPersona(fila); setError(null); }
      catch { setError("No se pudo crear el contacto. Revisa tu conexión."); return null; }
    }
    setCrm((x) => ({ ...x, guardadas: [...x.guardadas, { ...fila, created_at: new Date().toISOString() }] }));
    return clave;
  };
  const abierta = tareas?.find((t) => t.id === abiertaId) ?? null;
  const ambar = ecosTodos.filter((e) => e.tono === "ambar").length;
  const sinMigracion = error === "SIN_MIGRACION";

  const nav = (cls?: string) => SECCIONES.map((s) => (
    <button key={s.id} type="button" className={`cm-nav ${cls ?? ""}`} aria-current={seccion === s.id ? "page" : undefined} onClick={() => ir(s.id)}>
      <span>{s.nombre}</span>
      {s.id === "sitio" && ambar > 0 && <span className="cm-num">{ambar}</span>}
    </button>
  ));

  return (
    <div className="cm">
      <aside className="cm-lado">
        <div className="cm-marca">
          <img src="/images/centro-marca.webp" alt="" width={84} height={74} />
          <span>VILLANUEVA<small>Centro de mando</small></span>
        </div>
        {nav()}
        <div className="cm-lado-pie">
          {instalar && <button type="button" className="cm-btn cm-btn-oro" onClick={instalar}>Instalar programa</button>}
          <Link to={ROUTES.home} className="cm-btn" style={{ textAlign: "center" }}>Ir al sitio</Link>
        </div>
      </aside>

      <main className="cm-main" key={seccion}>
        <div className="cm-titulo">
          <img className="cm-logo-movil" src="/images/centro-marca.webp" alt="Villanueva Aviation" width={36} height={32} />
          <h1>{SECCIONES.find((s) => s.id === seccion)!.nombre}</h1>
          <p>{new Date().toLocaleDateString("es-MX", { weekday: "long", day: "numeric", month: "long" })}</p>
        </div>
        {sinMigracion && <div className="cm-aviso">Falta correr la migración 0026 (<code>centro_tareas</code>) en Supabase → SQL Editor. Lo del sitio sí se muestra.</div>}
        {error && !sinMigracion && <div className="cm-aviso" role="alert">{error}</div>}
        {!tareas && !error && <p className="cm-vacio">Cargando…</p>}

        {seccion === "hoy" && (
          <>
            <div className="cm-top">
              <Anillo {...avance} />
              <Radar ecos={ecos} />
            </div>
            {tareas && <Bahias tiras={tiras} fijas={fijas} hoy={hoy} onMover={moverTarea} onAbrir={(t) => setAbierta(t.id)} />}
            <NuevaTarea hoy={hoy} onCrear={crear} deshabilitado={sinMigracion} />
          </>
        )}
        {seccion === "agenda" && (
          <Agenda reservas={sitio.reservas} tareas={tareas ?? []} hoy={hoy} onPersona={abrirPersona} onTarea={(t) => setAbierta(t.id)} />
        )}
        {seccion === "personas" && (
          <Personas
            personas={personas}
            abierta={params.get("p")}
            onAbrir={abrirPersona}
            onGuardar={guardarCambio}
            onNota={agregarNota}
            onNuevo={nuevoContacto}
            sinMigracion={sinMigracion27}
          />
        )}
        {seccion === "como-va" && (
          <ComoVa tareas={tareas ?? []} reservas={sitio.reservas} pagos={crm.pagos} registros={registros} sinMigracion={sinMigracion29} />
        )}
        {seccion === "tours" && (
          <Tours
            regiones={regiones}
            volados={volados}
            estados={estados}
            propios={propios}
            onEstado={cambiarEstado}
            onCrear={crearTour}
            onEditar={editarTour}
            onBorrar={borrarTour}
            sinMigracion30={sinMigracion30}
            activo={tourActivo}
            abierta={params.get("t")}
            onAbrir={(id) => ir("tours", null, id)}
            onMarcar={marcar}
            onActivar={activar}
            sinMigracion={sinMigracion28}
            aviones={aviones}
            onAvion={cambiarAvion}
          />
        )}
        {seccion === "vuelos" && <Vuelos datos={axolojet.datos} error={axolojet.error} />}
        {seccion === "cp" && <Cp demo={demo} />}
        {seccion === "tareas" && tareas && (
          <>
            <NuevaTarea hoy={hoy} onCrear={crear} />
            <ListaTareas tareas={tareas} hoy={hoy} onMover={moverTarea} onAbrir={(t) => setAbierta(t.id)} />
          </>
        )}
        {seccion === "sitio" && <DelSitio ecos={ecosTodos} />}
      </main>

      <nav className="cm-abajo" aria-label="Secciones">{nav()}</nav>

      {abierta && (
        <TiraMenu
          key={abierta.id}
          t={abierta}
          onCerrar={() => setAbierta(null)}
          onMover={(e) => moverTarea(abierta, e)}
          onGuardar={guardar}
          onBorrar={() => borrar(abierta)}
          personas={paraElegir}
          onPersona={abrirPersona}
        />
      )}
    </div>
  );
}
