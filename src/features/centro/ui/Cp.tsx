import { useEffect, useRef, useState } from "react";
import { Candado, Clasificar, Tarjetas } from "../../academia/rise/Bloques";
import { TermMatch } from "../../academia/TermMatch";
import { ScenarioSimulator } from "../../academia/ScenarioSimulator";
import { LectorBarbas, Ordenar } from "./CpActividades";
import { EntrenadorEsperas } from "../../entrenador/EntrenadorEsperas";
import { DiagramaCp } from "./CpDiagramas";
import {
  armarExamen, avanceModulo, bloquesVisibles, calificar, MODULOS_CP, REGLAS_CP,
  type BloqueCp, type IntentoCp, type LeccionCp, type ModuloCpId, type PreguntaCp,
} from "../cp.ts";
import { fetchCp, guardarIntento, marcarTerminada } from "../cpDatos.ts";

type Datos = Awaited<ReturnType<typeof fetchCp>>;
type Examen = { tipo: "final" | "modulo"; modulo: ModuloCpId | null; preguntas: PreguntaCp[]; inicio: number };
type Resultado = Examen & { respuestas: (number | null)[]; tiempoAgotado: boolean; segundos: number };
type Vista =
  | { v: "inicio" }
  | { v: "modulo"; m: ModuloCpId }
  | { v: "leccion"; id: string }
  | { v: "examen"; ex: Examen }
  | { v: "resultado"; r: Resultado };

const nombreDe = (m: ModuloCpId | null) => MODULOS_CP.find((x) => x.id === m)?.nombre ?? "Todos los módulos";
const reloj = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
const fecha = (iso: string) => new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short" });

/** Estudio para el examen Commercial Pilot de IVAO. Carga su propio contenido (Supabase, solo el fundador). */
export function Cp({ demo }: { demo: string | null }) {
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(() => (import.meta.env.DEV && demo === "sinmigracion" ? "SIN_MIGRACION_0032" : null));
  const [vista, setVista] = useState<Vista>({ v: "inicio" });

  useEffect(() => {
    if (import.meta.env.DEV && demo) {
      if (demo === "sinmigracion") return;
      import("../demo").then(({ CP_DEMO }) => setDatos({ ...CP_DEMO, lecciones: CP_DEMO.lecciones as LeccionCp[], preguntas: CP_DEMO.preguntas as PreguntaCp[] }));
      return;
    }
    fetchCp().then(setDatos, (e: Error) => setError(e.message));
  }, [demo]);

  if (error === "SIN_MIGRACION_0032") return <div className="cm-aviso" role="alert">Falta la migración 0032. Córrela en Supabase → SQL Editor y luego el SQL del contenido.</div>;
  if (error) return <div className="cm-aviso" role="alert">No pude cargar el estudio CP: {error}</div>;
  if (!datos) return <p className="cm-vacio">Cargando el estudio CP…</p>;

  const empezar = (tipo: Examen["tipo"], modulo: ModuloCpId | null) => {
    const banco = modulo ? datos.preguntas.filter((p) => p.modulo === modulo) : datos.preguntas;
    const n = tipo === "final" ? REGLAS_CP.preguntas : REGLAS_CP.preguntasModulo;
    setVista({ v: "examen", ex: { tipo, modulo, preguntas: armarExamen(banco, n), inicio: Date.now() } });
  };

  const terminar = (ex: Examen, respuestas: (number | null)[], tiempoAgotado: boolean) => {
    const r: Resultado = { ...ex, respuestas, tiempoAgotado, segundos: Math.round((Date.now() - ex.inicio) / 1000) };
    setVista({ v: "resultado", r });
    const c = calificar(ex.preguntas, respuestas, tiempoAgotado);
    const intento = { tipo: ex.tipo, modulo: ex.modulo, correctas: c.correctas, total: c.total, puntaje: c.puntaje, oficial: c.oficial, segundos: r.segundos, fallados: c.fallados };
    const agregar = (i: IntentoCp) => setDatos((d) => d && { ...d, intentos: [i, ...d.intentos] });
    if (demo) agregar({ ...intento, id: crypto.randomUUID(), creado_en: new Date().toISOString() });
    else guardarIntento(intento).then(agregar, (e: Error) => setError(e.message));
  };

  const terminarLeccion = (id: string, modulo: ModuloCpId) => {
    setDatos((d) => d && { ...d, terminadas: new Set([...d.terminadas, id]) });
    if (!demo) marcarTerminada(id).catch((e: Error) => setError(e.message));
    setVista({ v: "modulo", m: modulo });
  };

  if (vista.v === "leccion") {
    const l = datos.lecciones.find((x) => x.id === vista.id)!;
    return <Leccion key={l.id} leccion={l} terminada={datos.terminadas.has(l.id)} onVolver={() => setVista({ v: "modulo", m: l.modulo })} onTerminar={() => terminarLeccion(l.id, l.modulo)} />;
  }
  if (vista.v === "examen") {
    const seg = demo ? Number(new URLSearchParams(location.search).get("segundos")) || null : null;
    return <Prueba ex={vista.ex} limite={vista.ex.tipo === "final" ? seg ?? REGLAS_CP.minutos * 60 : null} onTerminar={terminar} onSalir={() => setVista({ v: "inicio" })} />;
  }
  if (vista.v === "resultado") return <VerResultado r={vista.r} onVolver={() => setVista(vista.r.modulo ? { v: "modulo", m: vista.r.modulo } : { v: "inicio" })} />;

  if (vista.v === "modulo") {
    const lecciones = datos.lecciones.filter((l) => l.modulo === vista.m).sort((a, b) => a.orden - b.orden);
    const banco = datos.preguntas.filter((p) => p.modulo === vista.m).length;
    const intentos = datos.intentos.filter((i) => i.tipo === "modulo" && i.modulo === vista.m);
    return (
      <div className="cm-lista" style={{ gap: 18 }}>
        <div><button type="button" className="cm-btn" onClick={() => setVista({ v: "inicio" })}>← Módulos</button></div>
        <section className="cm-grupo">
          <h2>{nombreDe(vista.m)} · lecciones</h2>
          <div className="cm-lista">
            {lecciones.map((l) => (
              <div key={l.id} className="cm-item" style={{ gridTemplateColumns: "auto 1fr auto" }}>
                <span aria-label={datos.terminadas.has(l.id) ? "Terminada" : "Pendiente"}>{datos.terminadas.has(l.id) ? "✓" : "○"}</span>
                <button type="button" className="txt" onClick={() => setVista({ v: "leccion", id: l.id })}>
                  <strong>{l.titulo}</strong><span className="meta">{l.minutos} min · {l.bloques.filter((b) => b.tipo === "comprobacion").length} comprobaciones</span>
                </button>
                <button type="button" className="cm-btn" onClick={() => setVista({ v: "leccion", id: l.id })}>{datos.terminadas.has(l.id) ? "Repasar" : "Empezar"}</button>
              </div>
            ))}
          </div>
        </section>
        <section className="cm-grupo">
          <h2>Examen del módulo</h2>
          <div className="cm-item" style={{ gridTemplateColumns: "1fr auto" }}>
            <span>{Math.min(banco, REGLAS_CP.preguntasModulo)} preguntas al azar de {banco} · sin tiempo · ves la explicación al contestar
              {intentos[0] && <span className="meta">Último: {intentos[0].puntaje}/100 el {fecha(intentos[0].creado_en)} · mejor: {Math.max(...intentos.map((i) => i.puntaje))}/100</span>}
            </span>
            <button type="button" className="cm-btn cm-btn-oro" disabled={!banco} onClick={() => empezar("modulo", vista.m)}>Empezar</button>
          </div>
        </section>
      </div>
    );
  }

  const finales = datos.intentos.filter((i) => i.tipo === "final");
  const modulosConBanco = new Set(datos.preguntas.map((p) => p.modulo)).size;
  return (
    <div className="cm-lista" style={{ gap: 18 }}>
      <section className="cm-cp-simulacro">
        <div>
          <small>Simulacro del examen teórico</small>
          <h2>{REGLAS_CP.preguntas} preguntas · {REGLAS_CP.minutos} min · aprobado con {REGLAS_CP.aprobado}</h2>
          <p>Banco: {datos.preguntas.length} preguntas de {modulosConBanco} {modulosConBanco === 1 ? "módulo" : "módulos"}
            {datos.preguntas.length < REGLAS_CP.preguntas && ` · por ahora salen ${datos.preguntas.length}`}.
            {finales[0] && ` Último: ${finales[0].oficial}/100 (${finales[0].oficial >= REGLAS_CP.aprobado ? "aprobado" : "no aprobado"}) el ${fecha(finales[0].creado_en)}.`}
          </p>
        </div>
        <button type="button" className="cm-btn cm-btn-oro" disabled={!datos.preguntas.length} onClick={() => empezar("final", null)}>Empezar simulacro</button>
      </section>
      <section className="cm-grupo">
        <h2>Módulos</h2>
        <div className="cm-regiones">
          {MODULOS_CP.map((m) => {
            const a = avanceModulo(datos.lecciones, datos.terminadas, m.id);
            return (
              <button key={m.id} type="button" className="cm-region" disabled={!a.total} onClick={() => setVista({ v: "modulo", m: m.id })}>
                <strong>{m.nombre}</strong>
                {a.total ? <small>{a.hechas} de {a.total} lecciones</small> : <small>Llega en la parte {m.id === "fraseologia" || m.id === "procedimientos-ifr" ? 2 : 3}</small>}
                {a.total > 0 && <span className="cm-cp-barra"><i style={{ width: `${(100 * a.hechas) / a.total}%` }} /></span>}
              </button>
            );
          })}
        </div>
      </section>
      {finales.length > 0 && (
        <section className="cm-grupo">
          <h2>Tus simulacros</h2>
          <div className="cm-lista">
            {finales.slice(0, 8).map((i) => (
              <div key={i.id} className="cm-item" style={{ gridTemplateColumns: "auto 1fr auto" }}>
                <strong className={i.oficial >= REGLAS_CP.aprobado ? "cm-cp-ok" : "cm-cp-mal"}>{i.oficial}</strong>
                <span>{i.correctas}/{i.total} correctas · {reloj(i.segundos)}{i.oficial !== i.puntaje && ` · se acabó el tiempo (habrías sacado ${i.puntaje})`}</span>
                <small style={{ color: "#9fb0c8" }}>{fecha(i.creado_en)}</small>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Bloque({ b, tema }: { b: BloqueCp; tema: string }) {
  if (b.tipo === "texto") return <section className="cm-cp-lectura">{b.titulo && <h3>{b.titulo}</h3>}{b.parrafos.map((p, i) => <p key={i}>{p}</p>)}</section>;
  if (b.tipo === "lista") return <section className="cm-cp-lectura">{b.titulo && <h3>{b.titulo}</h3>}<ul>{b.items.map((x, i) => <li key={i}>{x}</li>)}</ul></section>;
  if (b.tipo === "terminos") return (
    <section className="cm-cp-terminos">
      {b.items.map((t) => <div key={t.en}><dt lang="en">{t.en}</dt><dd>{t.es}</dd></div>)}
    </section>
  );
  if (b.tipo === "tarjetas") return <Tarjetas tarjetas={b.tarjetas.map((t) => ({ tema, ...t }))} />;
  if (b.tipo === "relacionar") return (
    <section className="cm-cp-act"><small>Relaciona</small><p>{b.instruccion ?? "Une cada término con su significado."}</p>
      <TermMatch pairs={b.pares.map((x, i) => ({ id: String(i), ...x }))} /></section>
  );
  if (b.tipo === "clasificar") return <Clasificar datos={b} />;
  if (b.tipo === "ordenar") return <Ordenar instruccion={b.instruccion} pasos={b.pasos} />;
  if (b.tipo === "escenario") return (
    <section className="cm-cp-act"><small>Escenario · tú decides</small>{b.titulo && <p>{b.titulo}</p>}
      <ScenarioSimulator tree={Object.fromEntries(b.nodos.map((n) => [n.id, n]))} startId={b.inicio} /></section>
  );
  if (b.tipo === "barbas") return <LectorBarbas />;
  if (b.tipo === "diagrama") return <DiagramaCp id={b.id} />;
  if (b.tipo === "esperas") return <section className="cm-cp-act"><small>Practica</small><EntrenadorEsperas /></section>;
  return null;
}

function Leccion({ leccion, terminada, onVolver, onTerminar }: { leccion: LeccionCp; terminada: boolean; onVolver: () => void; onTerminar: () => void }) {
  // ponytail: las comprobaciones contestadas no se guardan; al recargar se vuelven a contestar (solo se guarda «terminada»).
  const [abiertas, setAbiertas] = useState(0);
  const visibles = bloquesVisibles(leccion.bloques, abiertas);
  let n = 0;
  return (
    <div className="cm-lista" style={{ gap: 22, maxWidth: 760 }}>
      <div><button type="button" className="cm-btn" onClick={onVolver}>← {nombreDe(leccion.modulo)}</button></div>
      <header className="cm-cp-titulo"><small>{nombreDe(leccion.modulo)} · {leccion.minutos} min</small><h2>{leccion.titulo}</h2></header>
      {leccion.bloques.slice(0, visibles).map((b, i) => {
        if (b.tipo !== "comprobacion") return <Bloque key={i} b={b} tema={leccion.titulo} />;
        const k = n++;
        return (
          <div key={i} className="cm-lista" style={{ gap: 8 }}>
            <Candado pregunta={{ id: `${leccion.id}-${i}`, pregunta: b.pregunta, opciones: b.opciones, correcta: b.correcta }} abiertoDeInicio={false} onAbrir={() => setAbiertas((a) => Math.max(a, k + 1))} />
            {b.explicacion && k < abiertas && <p className="cm-cp-explica">{b.explicacion}</p>}
          </div>
        );
      })}
      {visibles === leccion.bloques.length && (
        <div><button type="button" className="cm-btn cm-btn-oro" onClick={onTerminar}>{terminada ? "Listo, volver" : "Marcar como terminada"}</button></div>
      )}
    </div>
  );
}

function Prueba({ ex, limite, onTerminar, onSalir }: { ex: Examen; limite: number | null; onTerminar: (ex: Examen, r: (number | null)[], agotado: boolean) => void; onSalir: () => void }) {
  const [resp, setResp] = useState<(number | null)[]>(() => ex.preguntas.map(() => null));
  const [i, setI] = useState(0);
  const [resta, setResta] = useState(limite ?? 0);
  const respRef = useRef(resp);
  const finRef = useRef(onTerminar);
  useEffect(() => { respRef.current = resp; finRef.current = onTerminar; });
  const modulo = ex.tipo === "modulo";

  useEffect(() => {
    if (limite === null) return;
    const t = setInterval(() => {
      const r = limite - Math.floor((Date.now() - ex.inicio) / 1000);
      setResta(r);
      if (r <= 0) { clearInterval(t); finRef.current(ex, respRef.current, true); }
    }, 500);
    return () => clearInterval(t);
  }, [ex, limite]);

  const p = ex.preguntas[i];
  const elegida = resp[i];
  const revelada = modulo && elegida !== null;
  const blancas = resp.filter((r) => r === null).length;
  const entregar = () => {
    if (blancas && !confirm(`Te faltan ${blancas} sin contestar. ¿Entregar de todos modos?`)) return;
    onTerminar(ex, resp, false);
  };

  return (
    <div className="cm-lista" style={{ gap: 16, maxWidth: 760 }}>
      <div className="cm-cp-barra-ex">
        <button type="button" className="cm-btn" onClick={() => confirm("¿Salir? Este intento no se guarda.") && onSalir()}>Salir</button>
        <span>{ex.tipo === "final" ? "Simulacro" : nombreDe(ex.modulo)} · {i + 1} de {ex.preguntas.length}</span>
        {limite !== null && <strong className={`cm-cp-reloj ${resta <= 300 ? "poco" : ""}`} aria-live="off">{reloj(resta)}</strong>}
      </div>
      <nav className="cm-cp-numeros" aria-label="Preguntas">
        {ex.preguntas.map((_, k) => (
          <button key={k} type="button" aria-current={k === i ? "step" : undefined} className={resp[k] !== null ? "hecha" : ""} onClick={() => setI(k)}>{k + 1}</button>
        ))}
      </nav>
      <section className="cm-cp-pregunta">
        <h3 lang="en">{p.pregunta}</h3>
        <div className="cm-lista" style={{ gap: 8 }}>
          {p.opciones.map((o, k) => {
            let c = k === elegida ? "elegida" : "";
            if (revelada) c = k === p.correcta ? "bien" : k === elegida ? "mal" : "apagada";
            return (
              <button key={k} type="button" lang="en" className={`cm-cp-op ${c}`} disabled={revelada}
                onClick={() => setResp((r) => r.map((x, j) => (j === i ? k : x)))}>
                <b>{String.fromCharCode(65 + k)}</b>{o}
              </button>
            );
          })}
        </div>
        {revelada && <p className="cm-cp-explica">{elegida === p.correcta ? "¡Correcto! " : "No. "}{p.explicacion}</p>}
      </section>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button type="button" className="cm-btn" disabled={i === 0} onClick={() => setI(i - 1)}>← Anterior</button>
        {i < ex.preguntas.length - 1
          ? <button type="button" className="cm-btn" onClick={() => setI(i + 1)}>Siguiente →</button>
          : null}
        <button type="button" className="cm-btn cm-btn-oro" style={{ marginLeft: "auto" }} onClick={entregar}>Entregar</button>
      </div>
    </div>
  );
}

function VerResultado({ r, onVolver }: { r: Resultado; onVolver: () => void }) {
  const c = calificar(r.preguntas, r.respuestas, r.tiempoAgotado);
  return (
    <div className="cm-lista" style={{ gap: 18, maxWidth: 760 }}>
      <section className={`cm-cp-nota ${c.aprobado ? "ok" : "mal"}`}>
        <small>{r.tipo === "final" ? "Simulacro del examen teórico" : `Examen · ${nombreDe(r.modulo)}`}</small>
        <strong>{c.oficial}<span>/100</span></strong>
        <p>{c.aprobado ? "Aprobado" : "No aprobado"} · {c.correctas} de {c.total} correctas · {reloj(r.segundos)}</p>
        {r.tiempoAgotado && <p>Se acabó el tiempo, así que la nota oficial es 0. Con lo que contestaste habrías sacado {c.puntaje}.</p>}
        {c.reforzar.length > 0 && <p>Refuerza: {c.reforzar.map(nombreDe).join(", ")}.</p>}
      </section>
      <section className="cm-grupo">
        <h2>Revisión</h2>
        <div className="cm-lista" style={{ gap: 10 }}>
          {r.preguntas.map((p, k) => {
            const bien = r.respuestas[k] === p.correcta;
            return (
              <div key={p.id} className={`cm-cp-rev ${bien ? "ok" : "mal"}`}>
                <strong lang="en">{k + 1}. {p.pregunta}</strong>
                <span lang="en">{r.respuestas[k] === null ? "Sin contestar" : `Tu respuesta: ${p.opciones[r.respuestas[k]!]}`}</span>
                {!bien && <span lang="en">Correcta: {p.opciones[p.correcta]}</span>}
                {p.explicacion && <small>{p.explicacion}</small>}
              </div>
            );
          })}
        </div>
      </section>
      <div><button type="button" className="cm-btn cm-btn-oro" onClick={onVolver}>Volver</button></div>
    </div>
  );
}
