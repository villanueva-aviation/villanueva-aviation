import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";
import { Container } from "../../components/ui/Container";
import { ROUTES } from "../../lib/routes";
import {
  ALUMNOS_NUEVOS_POR_MES,
  CONTACT_EMAIL,
  DIAGNOSTICOS_POR_SEMANA,
  DISCORD_URL,
  INTENTOS_POR_BLOQUE,
  PRECIO_CONTENIDO_EXCLUSIVO,
  PRECIO_PAQUETE_4_SESIONES,
  PRECIO_PRUEBA_RED,
  PRECIO_SESION_1A1,
  PRECIO_SESION_2H,
} from "../../lib/constants";

const enlace = "font-medium text-gold-400 underline-offset-4 hover:underline";

// Solo lo que el sitio ya dice (precios de constants.ts, requisitos de /instructor, /simulador y /descargas).
// Falta confirmar con Erik qué PC y controles recomienda; hasta entonces no se dan requisitos de hardware.
const GRATIS: [string, string][] = [
  ["Aprender", "Academia de 14 módulos (de Fundamentos a IFR) y test de nivel"],
  ["Volar", "Simulador web con su primera lección y el viraje escarpado del instructor virtual (beta)"],
  ["Planear", "Rutas VFR de México, briefing METAR/TAF, plan de vuelo y peso y balance"],
  ["Tu cabina", "Dash de SimHub del C152"],
  ["Acompañamiento", "Diagnóstico de 30 minutos y la comunidad en Discord"],
];

const DE_PAGO: [string, string][] = [
  ["Contenido Exclusivo (pago único, de por vida)", `$${Number(PRECIO_CONTENIDO_EXCLUSIVO)}`],
  ["Sesión 1 a 1 de 2 h", `$${PRECIO_SESION_2H}`],
  ["Paquete de 4 sesiones", `$${PRECIO_PAQUETE_4_SESIONES}`],
  ["Hora extra de sesión", `$${PRECIO_SESION_1A1}`],
  [`Prueba «Listo para volar en red» (${INTENTOS_POR_BLOQUE} intentos)`, `$${PRECIO_PRUEBA_RED}`],
];

const PREGUNTAS: Pregunta[] = [
  [
    "¿Villanueva Aviation es una escuela autorizada por la AFAC?",
    "No. Somos una academia digital independiente de preparación en simulador, en español. No somos una escuela de aviación certificada ni otorgamos licencias.",
  ],
  [
    "¿Lo que practico aquí cuenta como horas de vuelo?",
    "No. Todo es práctica en simulador: no cuenta como horas de vuelo ni se registra en una bitácora oficial.",
  ],
  [
    "¿Me sirve para sacar el PPL?",
    "Puedes practicar en tu simulador la teoría, la radio y los procedimientos, pero no sustituye la instrucción real. Para el PPL necesitas una escuela de aviación autorizada por la AFAC.",
  ],
  [
    "¿Qué simulador y equipo necesito?",
    <>
      Depende de lo que quieras usar. La Academia y el{" "}
      <Link to={ROUTES.simulador} className={enlace}>
        simulador web
      </Link>{" "}
      funcionan en el navegador, sin instalar nada. El instructor virtual necesita Windows, MSFS 2020 y el lector gratis de{" "}
      <Link to={ROUTES.descargas} className={enlace}>
        Descargas
      </Link>
      . Los dashes de SimHub requieren SimHub con licencia. Para las asesorías necesitas tu simulador y Discord. Lo tienes todo junto en{" "}
      <Link to={ROUTES.queNecesito} className={enlace}>
        Qué necesito para empezar
      </Link>
      .
    </>,
  ],
  [
    "¿Qué es gratis y qué es de pago?",
    <div className="grid gap-6 sm:grid-cols-2">
      <div>
        <p className="font-display text-sm font-semibold uppercase tracking-[0.15em] text-gold-400">Gratis</p>
        <dl className="mt-3 grid gap-3">
          {GRATIS.map(([grupo, cosas]) => (
            <div key={grupo}>
              <dt className="font-semibold text-white">{grupo}</dt>
              <dd className="text-white/70">{cosas}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div>
        <p className="font-display text-sm font-semibold uppercase tracking-[0.15em] text-gold-400">De pago · en dólares</p>
        <ul className="mt-3 divide-y divide-white/10">
          {DE_PAGO.map(([cosa, precio]) => (
            <li key={cosa} className="flex items-baseline justify-between gap-4 py-2">
              <span className="text-white/80">{cosa}</span>
              <span className="shrink-0 font-semibold tabular-nums text-white">{precio}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>,
  ],
  [
    "¿Cómo funciona el diagnóstico gratis?",
    <>
      Son 30 minutos por Discord con el fundador para conocerte y armar tu plan. Lo pides desde{" "}
      <Link to={ROUTES.diagnostico} className={enlace}>
        el formulario
      </Link>{" "}
      con tu cuenta gratis, o sin cuenta por{" "}
      <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className={enlace}>
        Discord
      </a>{" "}
      o en{" "}
      <a href={`mailto:${CONTACT_EMAIL}`} className={enlace}>
        {CONTACT_EMAIL}
      </a>
      . Te confirmo la fecha por correo. Hay{" "}
      {DIAGNOSTICOS_POR_SEMANA} diagnósticos por semana y {ALUMNOS_NUEVOS_POR_MES} alumnos nuevos al mes.
    </>,
  ],
];

export type Pregunta = [string, ReactNode];

/** Acordeón de preguntas; sin props es el general de la portada. */
export function PreguntasFrecuentes({
  preguntas = PREGUNTAS,
  titulo = "Lo que conviene saber antes de empezar",
}: {
  preguntas?: Pregunta[];
  titulo?: string;
}) {
  return (
    <section className="border-t border-white/10 py-20 md:py-28">
      <Container>
        <div className="mx-auto max-w-3xl">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-gold-500">Preguntas frecuentes</p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-white text-balance sm:text-4xl">
            {titulo}
          </h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {preguntas.map(([pregunta, respuesta]) => (
              <details key={pregunta} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-lg font-semibold text-white transition-colors hover:text-gold-400 [&::-webkit-details-marker]:hidden">
                  {pregunta}
                  <ChevronDown size={20} className="shrink-0 text-gold-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="pb-5 text-base leading-relaxed text-white/70">{respuesta}</div>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
