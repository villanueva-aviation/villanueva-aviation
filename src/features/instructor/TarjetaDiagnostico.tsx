import { CalendarClock } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { ROUTES } from "../../lib/routes";
import { RUTAS_EN } from "../../lib/idioma";
import type { Idioma } from "./idiomaInstructor";

const T = {
  es: { titulo: "¿Quieres que revise tu progreso contigo?", detalle: "Diagnóstico 1 a 1 gratis · 30 min por Discord", boton: "Agendar mi diagnóstico", ruta: ROUTES.diagnostico },
  en: { titulo: "Want me to review your progress with you?", detalle: "Free 1-on-1 assessment · 30 min on Discord", boton: "Book my assessment", ruta: RUTAS_EN.assessment },
};

/** Al final del debriefing: invitación al diagnóstico gratis, marcada con ?ref=debriefing. */
export function TarjetaDiagnostico({ idioma }: { idioma: Idioma }) {
  const t = T[idioma];
  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-gold-500/30 bg-gold-500/[0.06] p-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <CalendarClock size={20} className="mt-0.5 shrink-0 text-gold-400" />
        <div>
          <p className="font-display font-semibold text-white">{t.titulo}</p>
          <p className="text-sm text-white/65">{t.detalle}</p>
        </div>
      </div>
      <Button to={`${t.ruta}?ref=debriefing`} className="shrink-0">
        {t.boton}
      </Button>
    </div>
  );
}
