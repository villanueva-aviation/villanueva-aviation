import { Link, useLocation } from "react-router-dom";
import { Bug } from "lucide-react";
import type { Idioma } from "./idiomaInstructor";
import { ROUTES } from "../../lib/routes";

/** Para que el cadete reporte un bug sin perder su sesión: abre en otra pestaña y lleva la página donde estaba. */
export function EnlaceReportar({ idioma }: { idioma: Idioma }) {
  const { pathname } = useLocation();
  return (
    <Link
      to={`${ROUTES.reportarProblema}?desde=${encodeURIComponent(pathname)}`}
      target="_blank"
      className="inline-flex items-center gap-1.5 text-xs text-white/50 underline underline-offset-2 hover:text-gold-300"
    >
      <Bug size={12} />
      {idioma === "en" ? "Something not working? Report a problem (in Spanish)" : "¿Algo falla? Reportar un problema"}
    </Link>
  );
}
