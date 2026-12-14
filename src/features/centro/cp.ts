// Estudio para el examen Commercial Pilot de IVAO (solo el fundador). El contenido vive en Supabase,
// no en el código: aquí solo están los módulos y la lógica (armar examen, calificar, qué bloques se ven).

export type ModuloCpId =
  | "factores-humanos" | "meteorologia" | "fraseologia" | "procedimientos-ifr"
  | "instrumentos" | "conocimiento-avion" | "tecnicas-vuelo" | "examen-practico";

export const MODULOS_CP: { id: ModuloCpId; nombre: string }[] = [
  { id: "factores-humanos", nombre: "Factores humanos" },
  { id: "meteorologia", nombre: "Meteorología" },
  { id: "fraseologia", nombre: "Fraseología" },
  { id: "procedimientos-ifr", nombre: "Procedimientos IFR" },
  { id: "instrumentos", nombre: "Instrumentos del avión" },
  { id: "conocimiento-avion", nombre: "Conocimiento del avión" },
  { id: "tecnicas-vuelo", nombre: "Técnicas de vuelo" },
  { id: "examen-practico", nombre: "Examen práctico" },
];

export type BloqueCp =
  | { tipo: "texto"; titulo?: string; parrafos: string[] }
  | { tipo: "terminos"; items: { en: string; es: string }[] }
  | { tipo: "lista"; titulo?: string; items: string[] }
  | { tipo: "tarjetas"; tarjetas: { frente: string; reverso: string }[] }
  | { tipo: "comprobacion"; pregunta: string; opciones: string[]; correcta: number; explicacion?: string }
  | { tipo: "relacionar"; instruccion?: string; pares: { term: string; definition: string }[] }
  | { tipo: "clasificar"; instruccion: string; columnas: string[]; tarjetas: { texto: string; columna: number }[] }
  /** Los pasos van en el orden correcto; la pantalla los revuelve. */
  | { tipo: "ordenar"; instruccion: string; pasos: string[] }
  | { tipo: "escenario"; titulo?: string; inicio: string; nodos: { id: string; prompt: string; options: { label: string; next: string }[]; outcome?: { correct: boolean; feedback: string } }[] }
  /** Práctica de lectura de barbas de viento: genera una al azar cada vez (no lleva contenido). */
  | { tipo: "barbas" }
  /** Práctica de entradas a espera: reutiliza el entrenador de /entrenador/esperas (genera situaciones al azar). */
  | { tipo: "esperas" }
  /** Diagrama propio dibujado en código (ver ui/CpDiagramas.tsx). */
  | { tipo: "diagrama"; id: string };

export interface LeccionCp { id: string; modulo: ModuloCpId; orden: number; titulo: string; minutos: number; bloques: BloqueCp[] }
export interface PreguntaCp { id: string; leccion: string; modulo: ModuloCpId; pregunta: string; opciones: string[]; correcta: number; explicacion: string }
export interface IntentoCp {
  id: string; tipo: "modulo" | "final"; modulo: ModuloCpId | null;
  correctas: number; total: number; puntaje: number; oficial: number; segundos: number; fallados: string[]; creado_en: string;
}

/** Reglas del teórico CP de IVAO: 20 preguntas, 45 min, aprobado con 75. */
export const REGLAS_CP = { preguntas: 20, minutos: 45, aprobado: 75, preguntasModulo: 10 };

function barajar<T>(lista: T[], rand: () => number): T[] {
  const c = [...lista];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function barajarOpciones(p: PreguntaCp, rand: () => number): PreguntaCp {
  const orden = barajar(p.opciones.map((_, i) => i), rand);
  return { ...p, opciones: orden.map((i) => p.opciones[i]), correcta: orden.indexOf(p.correcta) };
}

/** Cada módulo aporta en proporción a su tamaño en el banco (al menos una); cambia el orden de preguntas y opciones. */
export function armarExamen(banco: PreguntaCp[], n: number, rand: () => number = Math.random): PreguntaCp[] {
  let elegidas: PreguntaCp[];
  if (banco.length <= n) elegidas = banco;
  else {
    const porModulo = new Map<ModuloCpId, PreguntaCp[]>();
    for (const p of banco) porModulo.set(p.modulo, [...(porModulo.get(p.modulo) ?? []), p]);
    const tomadas: PreguntaCp[] = [];
    const sobrantes: PreguntaCp[] = [];
    for (const ps of porModulo.values()) {
      const cuota = Math.max(1, Math.floor((ps.length / banco.length) * n));
      const m = barajar(ps, rand);
      tomadas.push(...m.slice(0, cuota));
      sobrantes.push(...m.slice(cuota));
    }
    elegidas = [...tomadas, ...barajar(sobrantes, rand)].slice(0, n);
  }
  return barajar(elegidas, rand).map((p) => barajarOpciones(p, rand));
}

export function calificar(preguntas: PreguntaCp[], respuestas: (number | null)[], tiempoAgotado: boolean) {
  const bien = preguntas.map((p, i) => respuestas[i] === p.correcta);
  const correctas = bien.filter(Boolean).length;
  const total = preguntas.length;
  const puntaje = total ? Math.round((100 * correctas) / total) : 0;
  const oficial = tiempoAgotado ? 0 : puntaje;

  const porModulo = new Map<ModuloCpId, { ok: number; n: number }>();
  preguntas.forEach((p, i) => {
    const m = porModulo.get(p.modulo) ?? { ok: 0, n: 0 };
    porModulo.set(p.modulo, { ok: m.ok + (bien[i] ? 1 : 0), n: m.n + 1 });
  });
  const reforzar = [...porModulo]
    .map(([id, m]) => ({ id, pct: (100 * m.ok) / m.n }))
    .filter((m) => m.pct < REGLAS_CP.aprobado)
    .sort((a, b) => a.pct - b.pct)
    .map((m) => m.id);

  return {
    correctas, total, puntaje, oficial,
    aprobado: oficial >= REGLAS_CP.aprobado,
    reforzar,
    fallados: preguntas.filter((_, i) => !bien[i]).map((p) => p.id),
  };
}

/** Cuántos bloques se ven: hasta la primera comprobación todavía sin contestar, inclusive. */
export function bloquesVisibles(bloques: BloqueCp[], abiertas: number): number {
  let vistas = 0;
  for (let i = 0; i < bloques.length; i++) {
    if (bloques[i].tipo === "comprobacion") {
      if (vistas === abiertas) return i + 1;
      vistas++;
    }
  }
  return bloques.length;
}

export function avanceModulo(lecciones: LeccionCp[], terminadas: Set<string>, modulo: ModuloCpId) {
  const del = lecciones.filter((l) => l.modulo === modulo);
  return { hechas: del.filter((l) => terminadas.has(l.id)).length, total: del.length };
}

/** Cuántas posiciones quedaron en su lugar: `propuesta[i]` es el índice original del paso puesto en la posición i. */
export const revisarOrden = (propuesta: number[]): boolean[] => propuesta.map((p, i) => p === i);

export const RUMBOS = [
  { grados: 360, nombre: "Norte" }, { grados: 45, nombre: "Noreste" }, { grados: 90, nombre: "Este" }, { grados: 135, nombre: "Sureste" },
  { grados: 180, nombre: "Sur" }, { grados: 225, nombre: "Suroeste" }, { grados: 270, nombre: "Oeste" }, { grados: 315, nombre: "Noroeste" },
];

/** Triángulo 50 kt, barba larga 10 kt, barba corta 5 kt. */
export function partesBarba(kt: number) {
  return { triangulos: Math.floor(kt / 50), largas: Math.floor((kt % 50) / 10), cortas: kt % 10 >= 5 ? 1 : 0 };
}

/** Una barba de práctica: 5–125 kt, desde uno de los 8 rumbos, temperatura de carta en altura (a veces positiva). */
export function barbaAlAzar(rand: () => number = Math.random) {
  const kt = 5 * (1 + Math.floor(rand() * 25));
  const desde = RUMBOS[Math.floor(rand() * RUMBOS.length)].grados;
  const temp = rand() < 0.15 ? 1 + Math.floor(rand() * 10) : -(20 + Math.floor(rand() * 41));
  return { kt, desde, temp };
}

/** Dónde quedan las agujas del ILS según dónde está el avión respecto al haz: apuntan hacia el haz. */
export type LadoIls = "izquierda" | "centro" | "derecha";
export type AlturaIls = "arriba" | "centro" | "abajo";
export function agujasIls(avion: LadoIls, altura: AlturaIls): { loc: -1 | 0 | 1; gs: -1 | 0 | 1 } {
  return {
    loc: avion === "derecha" ? -1 : avion === "izquierda" ? 1 : 0,
    gs: altura === "abajo" ? 1 : altura === "arriba" ? -1 : 0,
  };
}

/** Área de maniobra visual (circling) por categoría: velocidad máxima y radio desde el umbral (NM). */
export const CIRCLING_CAT = [
  { cat: "A", kt: 100, radio: 1.68 },
  { cat: "B", kt: 135, radio: 2.66 },
  { cat: "C", kt: 180, radio: 4.2 },
  { cat: "D", kt: 205, radio: 5.28 },
  { cat: "E", kt: 240, radio: 6.94 },
] as const;
