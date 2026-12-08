import { Link } from "react-router-dom";
import { ArrowRight, Lock } from "lucide-react";
import { ROUTES } from "../../../lib/routes";

/** Lo que ve quien no tiene cuenta en un capítulo o etapa cerrada: qué hay detrás y cómo seguir. */
export function CandadoCuenta({ titulo, temas, href }: { titulo: string; temas: string[]; href: string }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-gold-500/30 bg-gold-500/[0.06] px-6 py-12 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full border border-gold-500/40 bg-gold-500/10 text-gold-400">
        <Lock size={18} />
      </span>
      <p className="font-display text-[11px] font-semibold uppercase tracking-wider text-gold-500">Necesitas una cuenta gratis</p>
      <h3 className="font-display text-xl font-semibold text-white">{titulo}</h3>
      {temas.length > 0 && (
        <ul className="flex max-w-xl flex-wrap justify-center gap-2">
          {temas.map((t) => (
            <li key={t} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-white/70">
              {t}
            </li>
          ))}
        </ul>
      )}
      <Link
        to={href}
        className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-5 py-2.5 text-sm font-semibold text-navy-950 transition-transform duration-200 hover:scale-[1.03]"
      >
        Crea tu cuenta gratis y sigue
        <ArrowRight size={15} />
      </Link>
      <Link to={ROUTES.asesorias} className="text-xs text-white/55 underline-offset-4 transition-colors hover:text-gold-400 hover:underline">
        ¿Prefieres que te guíe en persona? Clases 1 a 1
      </Link>
    </div>
  );
}
