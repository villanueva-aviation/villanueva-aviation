import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ACADEMIA_MODULOS } from "../../data/academia";
import { Plane } from "lucide-react";
import { CADETE_BASE, CERTIFICADOS_BASE, LOGROS_BASE, type Certificado, type Logro } from "../../data/cadete";
import { EXAMENES_TIPO, NIVELES_INSIGNIA, REGLAS_EXAMEN_TIPO, nombreCorto } from "../../data/examenesTipo";
import { combinarResultado, nivelInsignia, type NivelInsignia } from "../examenesTipo/reglas";
import { fetchPracticosAprobados, temaInsigniaPractica } from "../admin/reservas";
import { readStorage, removeStorage, writeStorage } from "../../lib/storage";
import { useAuth } from "../auth/AuthContext";
import { fetchProgresoRemoto, guardarProgresoRemoto, type ProgresoRemoto, type QuizResult } from "./academiaProgresoRemoto";
import { marcarGraduacionTeoria } from "./graduacionTeoria";
import { reindexarLecciones } from "./migrarProgreso";

export type ModuloEstado = "disponible" | "en-progreso" | "completado";

type ProgressState = ProgresoRemoto;

const ESTADO_VACIO: ProgressState = { completadas: {}, examenes: {} };

interface ModuloProgreso {
  slug: string;
  estado: ModuloEstado;
  progresoPct: number;
  completadasCount: number;
  totalActividades: number;
}

export interface TemaDebil {
  slug: string;
  titulo: string;
  score: number;
}

const UMBRAL_REFUERZO = 75;

interface ProgressContextValue {
  modulos: ModuloProgreso[];
  moduloProgreso: (slug: string) => ModuloProgreso;
  isActividadCompletada: (slug: string, actividadId: string) => boolean;
  completarActividad: (slug: string, actividadId: string) => void;
  registrarExamen: (slug: string, actividadId: string, score: number, passed: boolean) => void;
  examenResultado: (slug: string) => QuizResult | null;
  /** Exámenes teóricos por avión (insignias "Experto en …"). */
  registrarExamenTipo: (clave: string, score: number, passed: boolean) => void;
  examenTipoResultado: (clave: string) => QuizResult | null;
  /** Nivel de la insignia de un avión: teórico guardado aquí + vuelo práctico aprobado por el fundador. */
  nivelInsigniaAvion: (clave: string) => NivelInsignia | null;
  progresoGeneralPct: number;
  temasDebiles: TemaDebil[];
  xp: number;
  nivel: number;
  horasSimulador: number;
  moduloActualSlug: string;
  logros: Logro[];
  certificados: Certificado[];
  loading: boolean;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

const LEGACY_STORAGE_KEY = "cadet-progress";

// Los exámenes por avión se guardan junto a los de los módulos, con este prefijo en la clave.
const PREFIJO_TIPO = "tipo-";

function estadoDeModulo(completadasCount: number, total: number): ModuloEstado {
  if (completadasCount === 0) return "disponible";
  if (completadasCount >= total) return "completado";
  return "en-progreso";
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState<ProgressState>(ESTADO_VACIO);
  const [loading, setLoading] = useState(true);
  const [practicos, setPracticos] = useState<string[]>([]);

  useEffect(() => {
    if (!user) return setPracticos([]);
    fetchPracticosAprobados(user.id).then(setPracticos);
  }, [user]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      // Sin cuenta, el avance vive en el navegador con la clave legada: al registrarse se migra solo.
      const local = readStorage<ProgressState | null>(LEGACY_STORAGE_KEY, null);
      setState(local ? { ...local, completadas: reindexarLecciones(local.completadas ?? {}).completadas } : ESTADO_VACIO);
      setLoading(false);
      return;
    }

    let cancelado = false;
    setLoading(true);

    fetchProgresoRemoto(user.id).then(async (remoto) => {
      if (cancelado) return;
      if (remoto) {
        // Un módulo pudo partirse desde la última vez que entró: las lecciones
        // que cambiaron de módulo se reubican una sola vez y se persisten.
        const { completadas, cambio } = reindexarLecciones(remoto.completadas ?? {});
        const alDia = cambio ? { ...remoto, completadas } : remoto;
        if (cambio) await guardarProgresoRemoto(user.id, alDia);
        if (!cancelado) {
          setState(alDia);
          setLoading(false);
        }
        return;
      }
      // Sin fila remota todavía: si hay progreso legado en este navegador
      // (de antes de que esto viviera en Supabase), lo migramos una sola vez.
      const legado = readStorage<ProgressState | null>(LEGACY_STORAGE_KEY, null);
      const inicial = legado
        ? { ...legado, completadas: reindexarLecciones(legado.completadas ?? {}).completadas }
        : ESTADO_VACIO;
      if (legado) {
        await guardarProgresoRemoto(user.id, inicial);
        removeStorage(LEGACY_STORAGE_KEY);
      }
      if (!cancelado) {
        setState(inicial);
        setLoading(false);
      }
    });

    return () => {
      cancelado = true;
    };
  }, [user, authLoading]);

  const persist = (next: ProgressState) => {
    setState(next);
    if (user) guardarProgresoRemoto(user.id, next);
    else writeStorage(LEGACY_STORAGE_KEY, next);
  };

  const value = useMemo<ProgressContextValue>(() => {
    const modulos: ModuloProgreso[] = ACADEMIA_MODULOS.map((modulo) => {
      const completadas = state.completadas[modulo.slug] ?? [];
      const total = modulo.actividades.length;
      const estado = estadoDeModulo(completadas.length, total);
      return {
        slug: modulo.slug,
        estado,
        progresoPct: total === 0 ? 0 : Math.round((completadas.length / total) * 100),
        completadasCount: completadas.length,
        totalActividades: total,
      };
    });

    const totalActividades = modulos.reduce((sum, m) => sum + m.totalActividades, 0);
    const totalCompletadas = modulos.reduce((sum, m) => sum + m.completadasCount, 0);
    const progresoGeneralPct = totalActividades === 0 ? 0 : Math.round((totalCompletadas / totalActividades) * 100);
    const xp = totalCompletadas * CADETE_BASE.xpPorActividad;
    const nivel = Math.max(1, Math.floor(xp / CADETE_BASE.xpPorNivel) + 1);

    const moduloActual = modulos.find((m) => m.estado === "en-progreso" || m.estado === "disponible") ?? modulos[modulos.length - 1];

    const temasDebiles: TemaDebil[] = Object.entries(state.examenes)
      .filter(([slug]) => !slug.startsWith(PREFIJO_TIPO))
      .map(([slug, r]) => ({
        slug,
        titulo: ACADEMIA_MODULOS.find((m) => m.slug === slug)?.titulo ?? slug,
        score: r.score,
      }))
      .filter((t) => t.score < UMBRAL_REFUERZO)
      .sort((a, b) => a.score - b.score);

    const meteorologiaCompletada = modulos.find((m) => m.slug === "meteorologia")?.estado === "completado";
    const comunicacionesCompletada = modulos.find((m) => m.slug === "comunicaciones")?.estado === "completado";
    const vfrCompletado = modulos.find((m) => m.slug === "vfr")?.estado === "completado";
    const algunaPerfecta = Object.values(state.examenes).some((r) => r.score === 100);

    const nivelInsigniaAvion = (clave: string) => {
      const ex = EXAMENES_TIPO.find((e) => e.clave === clave);
      const practico = Boolean(ex && practicos.includes(temaInsigniaPractica(ex.modelo)));
      return nivelInsignia(state.examenes[`${PREFIJO_TIPO}${clave}`] ?? null, practico, REGLAS_EXAMEN_TIPO.dominio);
    };

    // Una insignia por avión que sube de nivel: Bronce, Plata, Oro.
    const SIGUIENTE: Record<NivelInsignia, string> = {
      bronce: "Siguiente: Plata, con el vuelo práctico evaluado.",
      plata: `Siguiente: Oro, con ${REGLAS_EXAMEN_TIPO.dominio} % en el teórico.`,
      oro: "Nivel máximo.",
    };
    const logrosTipo: Logro[] = EXAMENES_TIPO.map((ex) => {
      const avion = nombreCorto(ex);
      const nivel = nivelInsigniaAvion(ex.clave);
      return {
        id: `${PREFIJO_TIPO}${ex.clave}`,
        titulo: NIVELES_INSIGNIA[nivel ?? "bronce"].titulo(avion),
        descripcion: nivel
          ? `Nivel ${NIVELES_INSIGNIA[nivel].medalla}. ${SIGUIENTE[nivel]}`
          : `Aprueba el examen teórico del ${ex.modelo} para el nivel Bronce (simulador).`,
        icon: Plane,
        desbloqueado: nivel !== null,
        nivel: nivel ?? undefined,
      };
    });

    const logrosBase = LOGROS_BASE.map((logro) => {
      switch (logro.id) {
        case "primer-vuelo":
          return { ...logro, desbloqueado: totalCompletadas > 0 };
        case "meteorologo":
          return { ...logro, desbloqueado: meteorologiaCompletada };
        case "comunicador":
          return { ...logro, desbloqueado: comunicacionesCompletada };
        case "piloto-vfr":
          return { ...logro, desbloqueado: vfrCompletado };
        case "francotirador":
          return { ...logro, desbloqueado: algunaPerfecta };
        case "cadete-destacado":
          return { ...logro, desbloqueado: nivel >= 3 };
        default:
          return logro;
      }
    });
    const logros = [...logrosBase, ...logrosTipo];

    const certificados: Certificado[] = CERTIFICADOS_BASE.map((cert) => {
      const modulo = modulos.find((m) => m.slug === cert.id);
      const obtenido = modulo?.estado === "completado";
      return { ...cert, obtenido, fecha: obtenido ? new Date().toLocaleDateString("es-ES") : null };
    });

    return {
      modulos,
      moduloProgreso: (slug: string) => modulos.find((m) => m.slug === slug) ?? modulos[0],
      isActividadCompletada: (slug: string, actividadId: string) =>
        (state.completadas[slug] ?? []).includes(actividadId),
      completarActividad: (slug: string, actividadId: string) => {
        const current = state.completadas[slug] ?? [];
        if (current.includes(actividadId)) return;
        persist({ ...state, completadas: { ...state.completadas, [slug]: [...current, actividadId] } });
      },
      registrarExamen: (slug: string, actividadId: string, score: number, passed: boolean) => {
        const current = state.completadas[slug] ?? [];
        const nextCompletadas = passed && !current.includes(actividadId) ? [...current, actividadId] : current;
        persist({
          ...state,
          completadas: { ...state.completadas, [slug]: nextCompletadas },
          examenes: { ...state.examenes, [slug]: { score, passed } },
        });
      },
      examenResultado: (slug: string) => state.examenes[slug] ?? null,
      registrarExamenTipo: (clave: string, score: number, passed: boolean) => {
        const llave = `${PREFIJO_TIPO}${clave}`;
        const resultado = combinarResultado(state.examenes[llave] ?? null, score, passed, new Date().toISOString());
        persist({ ...state, examenes: { ...state.examenes, [llave]: resultado } });
      },
      examenTipoResultado: (clave: string) => state.examenes[`${PREFIJO_TIPO}${clave}`] ?? null,
      nivelInsigniaAvion,
      progresoGeneralPct,
      temasDebiles,
      xp,
      nivel,
      horasSimulador: CADETE_BASE.horasSimulador,
      moduloActualSlug: moduloActual.slug,
      logros,
      certificados,
      loading,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, loading, practicos]);

  useEffect(() => {
    if (!loading && user && value.progresoGeneralPct === 100) {
      marcarGraduacionTeoria(user.id, user.email);
    }
  }, [loading, user, value.progresoGeneralPct]);

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used within ProgressProvider");
  return ctx;
}
