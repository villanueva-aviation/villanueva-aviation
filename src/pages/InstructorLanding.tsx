import { Link } from "react-router-dom";
import { ArrowRight, Check, Clock } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Container } from "../components/ui/Container";
import { botonInstructor, PAGINA_INSTRUCTOR as P, PROXIMAMENTE } from "../data/paginaInstructor";
import { useAuth } from "../features/auth/AuthContext";
import { HistoriaInstructor } from "../features/instructor/HistoriaInstructor";
import { DISCORD_URL } from "../lib/constants";
import { ROUTES } from "../lib/routes";

/**
 * Página pública del instructor virtual: una historia de scroll con un viraje escarpado de demostración
 * que lleva a probarlo gratis (specs 2026-11-23 y 2026-11-29).
 */
export function InstructorLanding() {
  const { user } = useAuth();
  const boton = botonInstructor(!!user);
  const cta = (
    <Button to={boton.to} variant="primary" className="group">
      {boton.texto}
      <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
    </Button>
  );

  const portada = (
    <div className="flex flex-col justify-center py-14 md:py-20 lg:min-h-[calc(100svh-8rem)]">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">{P.eyebrow}</p>
      <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white text-balance sm:text-5xl">{P.titulo}</h1>
      <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">{P.subtitulo}</p>
      <div className="mt-8">{cta}</div>
      <p className="mt-4 text-sm text-white/55">{P.requisitos}</p>
      <p className="mt-10 hidden text-sm text-white/45 lg:block">Baja para ver un viraje escarpado con el instructor ↓</p>
    </div>
  );

  return (
    <>
      <section className="relative bg-navy-950">
        <HistoriaInstructor portada={portada} cta={cta} />
      </section>

      {/* GRATIS HOY Y LO QUE VIENE */}
      <section className="border-t border-white/10 py-16 md:py-20">
        <Container className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-gold-500/40 bg-gold-500/10 p-6">
            <h2 className="font-display text-xl font-bold text-white">Gratis hoy con tu cuenta</h2>
            <ul className="mt-4 grid gap-3">
              {P.gratis.map((g) => (
                <li key={g} className="flex gap-2 text-white/80">
                  <Check size={18} className="mt-0.5 shrink-0 text-gold-400" /> {g}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-white/65">
              {P.extras}{" "}
              <Link to={ROUTES.hojasInstructor} className="font-semibold text-gold-400 hover:text-gold-300">
                Ver las hojas
              </Link>
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-navy-900/60 p-6">
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-white">
              <Clock size={18} className="text-white/50" /> Próximamente
            </h2>
            <p className="mt-3 text-sm font-semibold text-white/80">Programa VFR</p>
            <p className="mt-1 text-sm text-white/60">{PROXIMAMENTE.vfr.join(" · ")}</p>
            <p className="mt-4 text-sm font-semibold text-white/80">Programa IFR</p>
            <p className="mt-1 text-sm text-white/60">{PROXIMAMENTE.ifr.join(" · ")}</p>
          </div>
          <p className="rounded-xl border border-gold-500/30 bg-gold-500/10 px-4 py-3 text-sm text-gold-200 md:col-span-2">
            <span className="mr-2 rounded-full bg-gold-500 px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-navy-950">Beta</span>
            {P.beta.split("Discord")[0]}
            <a href={DISCORD_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-gold-400 underline underline-offset-2">
              Discord
            </a>
            .
          </p>
        </Container>
      </section>

      {/* CIERRE */}
      <section className="border-t border-white/10 py-16 text-center md:py-24">
        <Container className="flex flex-col items-center gap-5">
          <h2 className="font-display text-3xl font-bold text-white text-balance sm:text-4xl">Ahora vuélalo tú</h2>
          <p className="max-w-xl text-white/65">{P.requisitos}</p>
          {cta}
        </Container>
      </section>
    </>
  );
}
