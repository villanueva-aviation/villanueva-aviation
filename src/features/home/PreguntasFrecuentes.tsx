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
const PREGUNTAS: [string, ReactNode][] = [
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
      . Los dashes de SimHub requieren SimHub con licencia. Para las asesorías necesitas tu simulador y Discord.
    </>,
  ],
  [
    "¿Qué es gratis y qué es de pago?",
    <>
      Gratis: la Academia de 14 módulos (de Fundamentos a IFR), el test de nivel, el simulador web con su primera lección, las rutas
      VFR de México, el briefing METAR/TAF, el plan de vuelo, el peso y balance, el dash de SimHub del C152, el viraje escarpado
      del instructor virtual (beta), el diagnóstico de 30 minutos y la comunidad en Discord. De pago, en dólares: Contenido
      Exclusivo ${Number(PRECIO_CONTENIDO_EXCLUSIVO)} en un solo pago de por vida, sesión de 2 h ${PRECIO_SESION_2H}, paquete de 4
      sesiones ${PRECIO_PAQUETE_4_SESIONES}, sesiones extra ${PRECIO_SESION_1A1} la hora y la prueba «Listo para volar en red»
      ${PRECIO_PRUEBA_RED} por {INTENTOS_POR_BLOQUE} intentos.
    </>,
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
      o en <span className="select-all text-white/85">{CONTACT_EMAIL}</span>. Te confirmo la fecha por correo. Hay{" "}
      {DIAGNOSTICOS_POR_SEMANA} diagnósticos por semana y {ALUMNOS_NUEVOS_POR_MES} alumnos nuevos al mes.
    </>,
  ],
];

export function PreguntasFrecuentes() {
  return (
    <section className="border-t border-white/10 py-20 md:py-28">
      <Container>
        <div className="mx-auto max-w-3xl">
          <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-gold-500">Preguntas frecuentes</p>
          <h2 className="mt-3 font-display text-3xl font-bold leading-tight text-white text-balance sm:text-4xl">
            Lo que conviene saber antes de empezar
          </h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {PREGUNTAS.map(([pregunta, respuesta]) => (
              <details key={pregunta} className="group py-1">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-display text-lg font-semibold text-white transition-colors hover:text-gold-400 [&::-webkit-details-marker]:hidden">
                  {pregunta}
                  <ChevronDown size={20} className="shrink-0 text-gold-400 transition-transform group-open:rotate-180" />
                </summary>
                <p className="pb-5 text-base leading-relaxed text-white/70">{respuesta}</p>
              </details>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
