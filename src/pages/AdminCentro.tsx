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
import "../features/centro/ui/centro.css";

type Seccion = "hoy" | "tareas" | "sitio";
const SECCIONES: { id: Seccion; nombre: string }[] = [
  { id: "hoy", nombre: "Hoy" },
  { id: "tareas", nombre: "Tareas" },
  { id: "sitio", nombre: "Del sitio" },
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
  const instalar = useInstalable();
  const esFundador = !!demo || user?.email === FOUNDER_EMAIL;

  const cargar = useCallback(async () => {
    if (import.meta.env.DEV && demo) {
      const { TAREAS_DEMO, SITIO_DEMO } = await import("../features/centro/demo");
      if (demo === "sinmigracion") return setError("SIN_MIGRACION");
      setTareas(TAREAS_DEMO);
      setSitio(SITIO_DEMO);
      return;
    }
    fetchDelSitio().then(setSitio);
    fetchTareas().then(setTareas, (e: Error) => setError(e.message));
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
  const fijas: TiraFija[] = useMemo(
    () => sitio.reservas.filter((r) => r.estado === "confirmada" && r.fecha_preferida === hoy)
      .map((r) => ({ id: r.id, titulo: `Sesión ${r.horario_preferido ?? ""} · ${r.tema ?? "asesoría"}`, detalle: "CLIENTES · HOY" })),
    [sitio, hoy],
  );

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
    if (demo) { setTareas((ts) => [...(ts ?? []), { id: `demo-${Date.now()}`, ...d, estado: "por_hacer", hecho_en: null, nota: "", enlace: "", persona_clave: null, orden: 999, created_at: new Date().toISOString() }]); return true; }
    try { const t = await crearTarea(d); setTareas((ts) => [...(ts ?? []), t]); setError(null); return true; }
    catch { setError("No se pudo agregar la tarea. Revisa tu conexión."); return false; }
  };
  const ir = (s: Seccion) => setParams((p) => { const n = new URLSearchParams(p); if (s === "hoy") n.delete("s"); else n.set("s", s); return n; });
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
        <div className="cm-marca">VILLANUEVA<small>Centro de mando</small></div>
        {nav()}
        <div className="cm-lado-pie">
          {instalar && <button type="button" className="cm-btn cm-btn-oro" onClick={instalar}>Instalar programa</button>}
          <Link to={ROUTES.home} className="cm-btn" style={{ textAlign: "center" }}>Ir al sitio</Link>
        </div>
      </aside>

      <main className="cm-main">
        <div className="cm-titulo">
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
        />
      )}
    </div>
  );
}
