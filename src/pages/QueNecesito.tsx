import type { LucideIcon } from "lucide-react";
import { ArrowRight, Gauge, GraduationCap, Headset, MonitorPlay, Users } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { DISCORD_URL } from "../lib/constants";
import { ROUTES } from "../lib/routes";

// Solo requisitos que el sitio ya publica (/simulador, /instructor, /descargas, /asesorias).
// Sin mínimos de PC, RAM o GPU ni otros simuladores hasta que Erik los confirme.
const PARTES: { icono: LucideIcon; nombre: string; necesitas: string; to: string; cta: string }[] = [
  {
    icono: GraduationCap,
    nombre: "Academia",
    necesitas: "Solo el navegador, sin instalar nada. Creas una cuenta gratis para entrar y guardar tu progreso.",
    to: ROUTES.academia,
    cta: "Ir a la Academia",
  },
  {
    icono: MonitorPlay,
    nombre: "Simulador web",
    necesitas: "Solo el navegador. No necesitas simulador en casa ni instalar nada.",
    to: ROUTES.simulador,
    cta: "Probar el simulador",
  },
  {
    icono: Headset,
    nombre: "Instructor virtual (beta)",
    necesitas: "Windows, MSFS 2020 y el lector gratis que bajas de Descargas.",
    to: ROUTES.instructor,
    cta: "Conocer el instructor",
  },
  {
    icono: Gauge,
    nombre: "Dashes de SimHub",
    necesitas: "SimHub con licencia y una pantalla extra donde mostrar los instrumentos.",
    to: ROUTES.descargas,
    cta: "Ver Descargas",
  },
  {
    icono: Users,
    nombre: "Asesorías 1 a 1",
    necesitas: "Tu simulador de vuelo y Discord para la llamada.",
    to: ROUTES.asesorias,
    cta: "Ver las asesorías",
  },
];

export function QueNecesito() {
  return (
    <>
      <PageHero
        eyebrow="Antes de empezar"
        title="Qué necesito para empezar"
        description="Depende de lo que quieras usar. Esto es lo que pide cada parte del sitio."
      />
      <section className="py-16 md:py-24">
        <Container>
          <ul className="mx-auto max-w-3xl divide-y divide-white/10 border-y border-white/10">
            {PARTES.map(({ icono: Icono, nombre, necesitas, to, cta }) => (
              <li key={nombre} className="grid gap-3 py-6 sm:grid-cols-[2.5rem_1fr_auto] sm:items-center sm:gap-5">
                <Icono size={26} strokeWidth={1.6} className="text-gold-400" aria-hidden />
                <div>
                  <h2 className="font-display text-lg font-semibold text-white">{nombre}</h2>
                  <p className="mt-1 text-base leading-relaxed text-white/70">{necesitas}</p>
                </div>
                <Link
                  to={to}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gold-400 underline-offset-4 hover:underline"
                >
                  {cta} <ArrowRight size={14} />
                </Link>
              </li>
            ))}
          </ul>
          <p className="mx-auto mt-8 max-w-3xl text-sm leading-relaxed text-white/55">
            ¿Dudas con tu equipo? Pregunta en{" "}
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="text-gold-400 underline-offset-4 hover:underline">
              Discord
            </a>{" "}
            o en tu{" "}
            <Link to={ROUTES.diagnostico} className="text-gold-400 underline-offset-4 hover:underline">
              diagnóstico gratis
            </Link>
            .
          </p>
        </Container>
      </section>
    </>
  );
}
