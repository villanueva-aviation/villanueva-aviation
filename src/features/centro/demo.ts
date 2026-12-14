// Datos de prueba para ver el Centro en desarrollo sin entrar como fundador (?demo=1). Nunca se usa en producción.
import { fechaLocal, type DatosSitio, type Tarea } from "./hoy.ts";

const dia = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return fechaLocal(d); };
let n = 0;
const t = (titulo: string, fecha: string | null, area: Tarea["area"], estado: Tarea["estado"] = "por_hacer"): Tarea => ({
  id: `demo${++n}`, titulo, fecha, area, estado, hecho_en: estado === "hecho" ? dia(0) : null, nota: "Nota de prueba", enlace: "https://villanueva-aviation.pages.dev", persona_clave: null, orden: n, created_at: "2026-12-01T00:00:00Z", textos: {}, ref: null,
});

export const TAREAS_DEMO: Tarea[] = [
  t("Subir Reel: ¿Por qué «Mayday»?", dia(0), "Redes", "hecho"),
  t("Subir Reel: Señales de luz", dia(-2), "Redes"),
  t("Probar la clase en vivo con MSFS", dia(0), "Vuelo"),
  t("Preparar sesión con David", null, "Clientes", "en_curso"),
  t("Voz del Reel de intercepción", dia(0), "Grabar"),
  t("Subir Reel: Dos aviones", dia(2), "Redes"),
  { ...t("Publicar Reel del simulador", null, "Redes", "hecho"), hecho_en: dia(-1), ref: "reel-simulador", enlace: "/simulador", textos: { fb: "¿Quieres practicar IFR y no tienes simulador en casa? ✈️\n\nAbre el simulador web gratis.", ig: "¿Practicar IFR sin simulador en casa? Sí se puede ✈️", tt: "Simulador IFR gratis en el navegador ✈️" } },
  t("Volar el Repaso general", null, "Vuelo"),
];

const r = (id: string, estado: string, fecha: string | null, hora: string | null) => ({
  id, user_id: "u", email: "demo@ejemplo.com", tipo: "revision" as const, tema: "Diagnóstico gratuito", fecha_preferida: fecha, horario_preferido: hora,
  comentarios: "Nivel: VFR\nObjetivo: PCA\nSimulador y avión: MSFS, Tecnam P2002\nPaís / zona horaria: Argentina", estado, motivo_revision: null, tiempo_escritura_segundos: null, contacto: null, respuesta: null, respuesta_en: null, respuesta_leida_en: null, created_at: new Date().toISOString(),
});

export const SITIO_DEMO: DatosSitio = {
  reservas: [r("demo-r1", "pendiente", dia(3), "18:00"), r("demo-r2", "confirmada", dia(2), "21:00"), r("demo-r3", "confirmada", dia(6), "21:00"), r("demo-r4", "confirmada", dia(0), "20:00")],
  reportes: [{ id: "demo-rep", email: "x@y.z", pagina: "/instructor", descripcion: "demo", navegador: null, estado: "abierto", created_at: new Date(Date.now() - 3 * 3_600_000).toISOString(), resuelto_at: null }],
  vuelos: 2, maniobras: 0, graduados: 1,
};

export const CRM_DEMO = {
  cadetes: [
    { user_id: "c1", email: "demo@ejemplo.com", nombre: "David Demo", created_at: "2026-11-20T00:00:00Z" },
    { user_id: "c2", email: "ana@ejemplo.com", nombre: "Ana Sin Vínculos", created_at: "2026-11-02T00:00:00Z" },
  ],
  guardadas: [
    { clave: "manual:mack", nombre: "Mack (Chile)", etapa_manual: "cliente" as const, pais: "Chile", avion: "Cabina C172", nivel: "", objetivo: "Bolsa de 8 h", origen: "manual" as const, created_at: "2026-10-23T00:00:00Z" },
  ],
  notas: [{ id: "n1", persona_clave: "manual:mack", texto: "Le mandé la propuesta en PDF.", created_at: "2026-10-23T12:00:00Z" }],
  pagos: [],
};

export const TOURS_DEMO = {
  volados: new Map([["eeuu-01", "2026-12-10"], ["eeuu-02", "2026-12-11"], ["mexico-ca-01", "2026-12-01"], ["sudamerica-01", "2026-12-03"], ["demo-ivao:1", "2026-12-05"], ["demo-ivao:2", "2026-12-07"], ["demo-ivao:3", "2026-12-09"]]),
  activo: "eeuu",
  estados: new Map([["demo-ivao:1", "validado"], ["demo-ivao:2", "reportado"]] as const),
  propios: [{
    id: "demo-ivao", nombre: "Tour de México 2026", origen: "ivao-div" as const, division: "México", enlace: "https://example.com/tour",
    paradas: [
      { icao: "MMGL", lugar: "Guadalajara International Airport", paisId: "484", lat: 20.5233, lon: -103.3101 },
      { icao: "MMMX", lugar: "Licenciado Benito Juarez International Airport", paisId: "484", lat: 19.4363, lon: -99.0721 },
      { icao: "MMUN", lugar: "Cancún International Airport", paisId: "484", lat: 21.0365, lon: -86.8771 },
      { icao: "MGGT", lugar: "La Aurora Airport", paisId: "320", lat: 14.5833, lon: -90.5275 },
      { icao: "MMMY", lugar: "Monterrey International Airport", paisId: "484", lat: 25.7785, lon: -100.107 },
    ],
    notas: ["", "Ruta: UT11 · FL350", "", ""],
  }],
};

/** Cuentas nuevas de prueba por día y ref para «Cómo va». */
export const REGISTROS_DEMO = [
  { dia: dia(-1), ref: "reel-simulador-fb", cuentas: 3 },
  { dia: dia(-1), ref: "reel-simulador-ig", cuentas: 1 },
  { dia: dia(-3), ref: "messenger", cuentas: 1 },
  { dia: dia(-2), ref: null, cuentas: 4 },
  { dia: dia(-35), ref: null, cuentas: 6 },
];

/** Resumen de Axolojet de prueba para «Vuelos». */
export const AXOLOJET_DEMO = {
  total: { horas: 1415.1, vuelos: 643, pilotos: 11 },
  mes: { horas: 25.8, vuelos: 11, pilotos: 3 },
  tablas: {
    meses: [
      { periodo: "2026-12", filas: [{ nombre: "Erik", vid: "443369", horas: 9.6, vuelos: 4, fpm: 230 }, { nombre: "Gonzalo", vid: "296192", horas: 9.2, vuelos: 6, fpm: 337 }] },
      { periodo: "2026-11", filas: [{ nombre: "Dirk", vid: "434686", horas: 141.3, vuelos: 28, fpm: null }, { nombre: "Gonzalo", vid: "296192", horas: 52.7, vuelos: 31, fpm: 337 }, { nombre: "Erik", vid: "443369", horas: 40.9, vuelos: 12, fpm: 210 }] },
    ],
    historico: [{ nombre: "Dirk", vid: "434686", horas: 600, vuelos: 120, fpm: null }, { nombre: "Erik", vid: "443369", horas: 300, vuelos: 90, fpm: 225 }],
  },
  aterrizajes: { masSuave: { nombre: "Erik", fpm: 23, arr: "YPPH", arrC: "Perth", avion: "B748", fecha: "2026-02-19" }, mes: [] },
  records: {},
};

/** Estudio CP de prueba: texto de relleno, nada del material de IVAO (ese vive solo en Supabase). */
export const CP_DEMO = (() => {
  const leccion = (id: string, modulo: "factores-humanos" | "meteorologia", orden: number) => ({
    id, modulo, orden, titulo: `Lección de prueba ${orden}`, minutos: 6,
    bloques: [
      { tipo: "texto" as const, titulo: "Primera idea", parrafos: ["Párrafo de prueba para revisar el diseño de la lectura.", "Segundo párrafo de prueba."] },
      { tipo: "terminos" as const, items: [{ en: "Term one", es: "Explicación del primer término." }, { en: "Term two", es: "Explicación del segundo término." }] },
      { tipo: "comprobacion" as const, pregunta: "¿Cuál es la opción correcta de prueba?", opciones: ["La primera", "La segunda", "La tercera"], correcta: 1, explicacion: "La segunda era la correcta." },
      { tipo: "lista" as const, titulo: "Puntos clave", items: ["Punto uno", "Punto dos", "Punto tres"] },
      { tipo: "tarjetas" as const, tarjetas: [{ frente: "Frente A", reverso: "Reverso A" }, { frente: "Frente B", reverso: "Reverso B" }] },
      { tipo: "comprobacion" as const, pregunta: "Segunda comprobación de prueba", opciones: ["Sí", "No", "Tal vez", "Nunca"], correcta: 0 },
      { tipo: "relacionar" as const, pares: [{ term: "Uno", definition: "Primero" }, { term: "Dos", definition: "Segundo" }, { term: "Tres", definition: "Tercero" }] },
      { tipo: "clasificar" as const, instruccion: "¿Par o impar? Toca la tarjeta y luego su columna.", columnas: ["Par", "Impar"], tarjetas: [{ texto: "2", columna: 0 }, { texto: "3", columna: 1 }, { texto: "8", columna: 0 }] },
      { tipo: "ordenar" as const, instruccion: "Pon los números en orden.", pasos: ["Uno", "Dos", "Tres", "Cuatro"] },
      { tipo: "escenario" as const, titulo: "Escenario de prueba", inicio: "a", nodos: [
        { id: "a", prompt: "¿Qué haces?", options: [{ label: "Lo correcto", next: "b" }, { label: "Lo incorrecto", next: "c" }] },
        { id: "b", prompt: "", options: [], outcome: { correct: true, feedback: "Bien hecho." } },
        { id: "c", prompt: "", options: [], outcome: { correct: false, feedback: "Eso no era." } },
      ] },
      { tipo: "barbas" as const },
      { tipo: "esperas" as const },
      ...["ils-indicadores", "ils-perfil", "circling-area", "circling-trayectoria", "cda-perfil", "nadp", "ndb-perfil", "microrafaga", "rvr", "fly-by", "esperas-entradas"].map((id) => ({ tipo: "diagrama" as const, id })),
      { tipo: "texto" as const, parrafos: ["Cierre de la lección de prueba."] },
    ],
  });
  const lecciones = [leccion("demo-hf", "factores-humanos", 1), leccion("demo-met", "meteorologia", 1)];
  const preguntas = lecciones.flatMap((l) => Array.from({ length: 12 }, (_, i) => ({
    id: `${l.id}-q${i}`, leccion: l.id, modulo: l.modulo, pregunta: `Test question ${i + 1} (${l.modulo})?`,
    opciones: i % 2 ? ["Option A", "Option B", "Option C"] : ["Option A", "Option B", "Option C", "Option D", "Option E"],
    correcta: 0, explicacion: "Explicación de prueba: la correcta es la A.",
  })));
  return { lecciones, preguntas, terminadas: new Set(["demo-hf"]), intentos: [] };
})();
