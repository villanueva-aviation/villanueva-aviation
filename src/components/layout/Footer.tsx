import { Link, NavLink } from "react-router-dom";
import { Bug, Compass, Headphones, ListChecks, MessageCircle, MessageSquareText, Timer } from "lucide-react";
import { NAV_LINKS, ROUTES } from "../../lib/routes";
import { CONTACT_EMAIL, DISCORD_URL, SITE } from "../../lib/constants";
import { RUTAS_EN } from "../../lib/idioma";
import { Logo } from "./Logo";
import { SuscribirseForm } from "../../features/newsletter/SuscribirseForm";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-gold-500/15 bg-navy-950">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-30" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px overflow-hidden">
        <div className="animate-shimmer h-full w-1/3 bg-gradient-to-r from-transparent via-gold-400/80 to-transparent" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 py-14 md:px-10 lg:px-16">
        <div className="flex flex-col gap-10 md:flex-row md:justify-between">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 font-display text-base font-semibold text-gold-400">{SITE.tagline}</p>
            <p className="mt-2 text-sm leading-relaxed text-white/55">
              {SITE.description}
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="mt-3 block text-sm text-white/50 transition-colors hover:text-gold-400"
            >
              {CONTACT_EMAIL}
            </a>
            <a
              href={DISCORD_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-gold-500/50 hover:text-gold-400"
            >
              <MessageCircle size={16} />
              Únete a nuestro Discord
            </a>
            <Link
              to={ROUTES.queNecesito}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-gold-500/50 hover:text-gold-400"
            >
              <ListChecks size={16} />
              Qué necesito para empezar
            </Link>
            <Link
              to={ROUTES.feedback}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-gold-500/50 hover:text-gold-400"
            >
              <MessageSquareText size={16} />
              Comparte tu experiencia
            </Link>
            <Link
              to={ROUTES.reportarProblema}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-gold-500/50 hover:text-gold-400"
            >
              <Bug size={16} />
              Reportar un problema
            </Link>
            <Link
              to={ROUTES.entrenadorEsperas}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-gold-500/50 hover:text-gold-400"
            >
              <Timer size={16} />
              Entrenador de esperas
            </Link>
            <Link
              to={ROUTES.gimnasioAutorizaciones}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-gold-500/50 hover:text-gold-400"
            >
              <Headphones size={16} />
              Gimnasio de autorizaciones
            </Link>
            <Link
              to={ROUTES.resumenHsi}
              className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-gold-500/50 hover:text-gold-400"
            >
              <Compass size={16} />
              Resumen de movimientos HSI
            </Link>
            <div className="mt-6">
              <SuscribirseForm origen="footer" titulo="Recibe avisos de clases y guías nuevas" />
            </div>
          </div>

          <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={({ isActive }) =>
                  `group flex items-center gap-1.5 rounded-full border px-3 py-2 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "border-gold-500/40 bg-gold-500/10 text-gold-400 shadow-[0_0_16px_rgba(212,175,55,0.25)]"
                      : "border-transparent text-white/60 hover:border-white/10 hover:bg-white/5 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <link.icon
                      size={14}
                      strokeWidth={1.75}
                      className={
                        isActive
                          ? "text-gold-400"
                          : "text-white/40 transition-transform duration-200 group-hover:scale-110 group-hover:text-gold-400"
                      }
                    />
                    {link.label}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE.name}. Todos los derechos reservados.</p>
          <div className="flex items-center gap-4">
            <p>Academia digital independiente. No somos una escuela de aviación certificada ni otorgamos licencias.</p>
            <Link to={ROUTES.legal} className="shrink-0 transition-colors hover:text-gold-400">
              Legal
            </Link>
            <Link to={RUTAS_EN.home} lang="en" hrefLang="en" className="shrink-0 transition-colors hover:text-gold-400">
              English
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
