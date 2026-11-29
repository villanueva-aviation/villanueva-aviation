import { LECCIONES, LECCIONES_IFR, REPASO } from "../features/instructor/lecciones.ts";
import { ROUTES } from "../lib/routes.ts";

// Textos de la página pública /instructor (spec 2026-11-23). Todo va como beta y nada de lo
// que es «solo fundador» se presenta como abierto.

/** El botón principal: sin sesión pasa por el registro y vuelve a la maniobra gratis. */
export function botonInstructor(conSesion: boolean): { texto: string; to: string } {
  return conSesion
    ? { texto: "Prueba el viraje escarpado", to: ROUTES.instructorVirajeEscarpado }
    : { texto: "Crea tu cuenta y prueba el viraje escarpado gratis", to: `${ROUTES.ingresar}?from=${encodeURIComponent(ROUTES.instructorVirajeEscarpado)}` };
}

/** Lo que viene, leído de las lecciones reales (la 2 = 3 y la 11 = 12 salen una vez; sin el repaso ni el checkride IFR). */
export const PROXIMAMENTE = {
  vfr: [...new Set(LECCIONES.filter((l) => l.numero !== REPASO).map((l) => l.nombre.es))],
  ifr: LECCIONES_IFR.filter((l) => l.disponible).map((l) => l.nombre.es),
};

export const PAGINA_INSTRUCTOR = {
  eyebrow: "Instructor virtual · beta",
  titulo: "Un instructor que te califica mientras vuelas",
  subtitulo:
    "Lee tu avión en MSFS 2020, te guía con voz en español o inglés y al aterrizar te dice qué hiciste bien y qué corregir, con las tolerancias de un checkride.",
  pasos: [
    { titulo: "Abre el lector", texto: "Un programa chico y gratis que lee tu avión en MSFS 2020. Solo funciona dentro de tu PC." },
    { titulo: "Vuela el C172", texto: "El instructor te habla mientras vuelas: te dice cuándo empezar, qué cuidar y cuándo te sales de las tolerancias." },
    { titulo: "Recibe tu debriefing", texto: "Al terminar ves tu calificación, cada error con su explicación y en qué parte del vuelo pasó." },
  ],
  debriefing: {
    titulo: "Tu vuelo, revisado punto por punto",
    texto: "Dale play o arrastra la gráfica: es el vuelo demo completo. Abajo ves los instrumentos en cada momento y lo que te dijo el instructor; las marcas rojas son los errores.",
    img: "/images/instructor-debriefing.jpg",
    alt: "Debriefing de un vuelo de demostración: la ruta sobre un mapa satelital con los errores numerados",
  },
  funciones: [
    {
      titulo: "Un programa de lecciones",
      texto: "Las maniobras de la escuela en orden, de familiarización a toques y despegues, con práctica y checkride en cada una.",
      lecciones: true,
    },
    {
      titulo: "Checklist por voz",
      texto: "Lee el checklist en voz alta y el instructor revisa en el simulador que de verdad lo hiciste. C172, C152 y Arrow.",
      // Sin captura hasta que Erik la saque volando: agregar img y alt aquí.
    },
    {
      titulo: "Hojas para imprimir",
      texto: "Los briefings de cada maniobra y los checklists por voz en PDF, gratis, para tenerlos junto al simulador.",
      img: "/images/instructor-hojas.jpg",
      alt: "Hojas imprimibles de briefings y checklists",
    },
  ],
  gratis: ["El viraje escarpado en el C172, en práctica y en checkride, con tres niveles de dificultad", "Las hojas imprimibles de briefings y checklists"],
  beta: "El instructor virtual está en beta: lo mejoramos cada semana. Si algo falla o tienes una idea, cuéntanos en el Discord.",
  requisitos: "Necesitas Windows, MSFS 2020 y el lector gratis de Descargas.",
  /** La historia de scroll (spec 2026-11-29): un capítulo por momento del vuelo de demostración. */
  capitulos: {
    zona: { titulo: "Llegas a la zona", texto: "Vas recto y nivelado a 3,500 pies en el C172. El instructor lee tu avión en vivo desde el simulador." },
    entrada: { titulo: "Entras a 45°", texto: "Inclinas a 45° y empiezas el giro de 360°. El instructor anota tu rumbo y tu altitud de entrada." },
    instructor: { titulo: "El instructor te habla", texto: "Mientras giras te dice qué sigue y qué cuidar, en español o en inglés, como alguien sentado a tu lado." },
    error: { titulo: "Te sales de tolerancia", texto: "Pierdes 130 pies, más de los ±100 que se permiten, y en ese mismo segundo te dice cómo corregir." },
    lado2: { titulo: "Lo corriges del otro lado", texto: "Ahora a la derecha. Ya sabes qué cuidar y este viraje sale limpio." },
    debriefing: { titulo: "Tu debriefing", texto: "Al terminar ves tu calificación y cada error explicado: qué pasó, en qué momento y cómo corregirlo." },
  },
};
