import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EnlaceReportar } from "../features/instructor/EnlaceReportar";
import { useAuth } from "../features/auth/AuthContext";
import type { Idioma } from "../features/instructor/idiomaInstructor";
import { fetchMisLecciones } from "../features/instructor/intentos";
import { claveLeccion, estadoLeccion, estadoLeccionWeb, LECCIONES_IFR } from "../features/instructor/lecciones";
import { usePremiumAccess } from "../features/payments/usePremiumAccess";
import type { TemaIfr } from "../data/teoriaIfr";
import { FOUNDER_EMAIL } from "../lib/constants";
import { ROUTES } from "../lib/routes";

/** La teoría con dibujos de cada lección que ya la tiene. */
const TEORIA: Partial<Record<number, TemaIfr>> = { 1: "interceptacion", 2: "rutas", 3: "arcos", 4: "esperas", 5: "llegada" };

const T = {
  es: {
    titulo: "Instructor virtual IFR",
    intro: "Navegación con VOR en el avión que quieras, de la plataforma a la plataforma: teoría, práctica y examen por tema.",
    proximamente: "Próximamente",
    exclusivo: "Exclusivo",
    candado: "Incluido en Contenido Exclusivo",
    verExclusivo: "Ver Contenido Exclusivo",
    ultimo: "Último vuelo",
    teoria: "Teoría con dibujos",
    volver: "Volver al programa VFR",
    simWeb: "Volar en el simulador web",
  },
  en: {
    titulo: "IFR virtual instructor",
    intro: "VOR navigation in the aircraft of your choice, from ramp to ramp: theory, practice and a graded flight for each topic.",
    proximamente: "Coming soon",
    exclusivo: "Exclusive",
    candado: "Included in Exclusive Content",
    verExclusivo: "See Exclusive Content",
    ultimo: "Last flight",
    teoria: "Illustrated theory",
    volver: "Back to the VFR program",
    simWeb: "Fly it in the web simulator",
  },
};

function leerIdioma(): Idioma {
  try {
    return localStorage.getItem("instructor-idioma") === "en" ? "en" : "es";
  } catch {
    return "es";
  }
}

/** El menú del programa IFR: las 6 lecciones; abiertas las que ya existen, con la misma regla de acceso que el VFR. */
export function InstructorIfr() {
  const { user } = useAuth();
  const { hasAccess } = usePremiumAccess();
  const [idioma] = useState<Idioma>(leerIdioma);
  const t = T[idioma];
  const [ultimoVuelo, setUltimoVuelo] = useState<Record<string, string>>({});
  useEffect(() => {
    if (!user) return;
    let vivo = true;
    fetchMisLecciones()
      .then((ls) => {
        const m: Record<string, string> = {};
        for (const x of ls) m[x.maniobra] ??= x.id;
        if (vivo) setUltimoVuelo(m);
      })
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [user]);

  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-6">
      <h1 className="font-display text-xl font-bold text-white">{t.titulo}</h1>
      <p className="text-sm text-white/70">{t.intro}</p>
      <ol className="space-y-1.5">
        {LECCIONES_IFR.map((l) => {
          const acceso = { fundador: user?.email === FOUNDER_EMAIL, exclusivo: hasAccess };
          const e = estadoLeccion(l, acceso);
          const web = estadoLeccionWeb(l, acceso) === "abierta";
          const tema = TEORIA[l.numero];
          const fila = (
            <span className="flex items-baseline justify-between gap-3">
              <span><span className="mr-2 font-mono text-white/50">{l.numero}</span>{l.nombre[idioma]}</span>
              {e === "proximamente" && <span className="shrink-0 text-xs text-white/50">{t.proximamente}</span>}
              {e === "candado" && <span className="shrink-0 rounded-full bg-gold-500/20 px-2 py-0.5 text-xs font-semibold text-gold-200">{t.exclusivo}</span>}
            </span>
          );
          return (
            <li key={l.numero}>
              {e === "abierta" ? (
                <Link to={ROUTES.instructorIfrLeccion(l.numero)} className="block rounded-xl border border-gold-500/60 bg-gold-500/10 px-4 py-2.5 font-semibold text-white hover:bg-gold-500/20">{fila}</Link>
              ) : (
                <div aria-disabled="true" className="rounded-xl border border-white/10 px-4 py-2.5 text-white opacity-60">{fila}</div>
              )}
              <span className="ml-4 mt-0.5 flex gap-4 text-xs">
                {e === "abierta" && ultimoVuelo[claveLeccion(l)] && (
                  <Link to={ROUTES.instructorVuelo(ultimoVuelo[claveLeccion(l)])} className="text-gold-300 underline">{t.ultimo}</Link>
                )}
                {e === "abierta" && tema && <Link to={ROUTES.instructorIfrTeoria(tema)} className="text-gold-300 underline">{t.teoria}</Link>}
                {web && <Link to={`${ROUTES.simuladorVolar}?leccion=${l.numero}`} className="text-gold-300 underline">{t.simWeb}</Link>}
              </span>
            </li>
          );
        })}
      </ol>
      {LECCIONES_IFR.some((l) => estadoLeccion(l, { fundador: user?.email === FOUNDER_EMAIL, exclusivo: hasAccess }) === "candado") && (
        <p className="text-sm text-gold-300">
          {t.candado} · <Link to={ROUTES.contenidoExclusivo} target="_blank" className="underline">{t.verExclusivo}</Link>
        </p>
      )}
      <Link to={ROUTES.instructorPrograma} className="block text-center text-sm text-white/60 underline">{t.volver}</Link>
      <EnlaceReportar idioma={idioma} />
    </div>
  );
}
