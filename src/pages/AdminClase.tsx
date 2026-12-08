import { useEffect, useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { useAuth } from "../features/auth/AuthContext";
import { normalizarCodigo, segundosSinDatos, type MuestraClase } from "../features/clase/clase";
import { useVerClase } from "../features/clase/useClaseRealtime";
import { MapaClase } from "../features/clase/MapaClase";
import { FOUNDER_EMAIL } from "../lib/constants";
import { ROUTES } from "../lib/routes";

const VIEJO_S = 5;
const fmt = (n: number | undefined, suf = "") => (n === undefined ? "—" : `${n.toLocaleString("es-MX")}${suf}`);

function bola(b: number): string {
  if (Math.abs(b) < 0.15) return "centrada";
  return b > 0 ? "a la derecha" : "a la izquierda";
}

function datos(m: MuestraClase): [string, string][] {
  const nav = m.nav
    ? `${m.nav.mhz.toFixed(2)} · OBS ${fmt(m.nav.obs, "°")} · ${m.nav.desde === 1 ? "TO" : m.nav.desde === 2 ? "FROM" : "sin señal"}${m.nav.desv !== undefined ? ` · barra ${m.nav.desv}°` : ""}`
    : "—";
  return [
    ["Altitud", fmt(m.alt, " ft")],
    ["Velocidad", fmt(m.vel, " kt")],
    ["Rumbo", `${String(m.rumbo).padStart(3, "0")}°`],
    ["Vel. vertical", fmt(m.vs, " fpm")],
    ["Inclinación", `${Math.abs(m.incl)}°`],
    ["Bola", bola(m.bola)],
    ["AGL", fmt(m.agl, " ft")],
    ["Flaps", fmt(m.flaps)],
    ["NAV1", nav],
  ];
}

/** Panel de Erik para la clase en vivo: escribe el código del cadete y ve su vuelo. */
export function AdminClase() {
  const { user, loading: authLoading } = useAuth();
  const [texto, setTexto] = useState("");
  const [codigo, setCodigo] = useState<string | null>(null);
  const [error, setError] = useState("");
  const { estado, muestra, recibidaMs, rastro } = useVerClase(codigo);
  const [ahora, setAhora] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (authLoading) return null;
  if (user?.email !== FOUNDER_EMAIL) return <Navigate to={ROUTES.home} replace />;

  const entrar = (e: FormEvent) => {
    e.preventDefault();
    const c = normalizarCodigo(texto);
    if (!c) return setError("El código son 6 letras y números, por ejemplo K7P2QX.");
    setError("");
    setCodigo(c);
  };

  const sin = segundosSinDatos(recibidaMs, ahora);
  const viejo = sin === null || sin > VIEJO_S;
  const situacion = muestra ? (muestra.pausa ? "En pausa" : muestra.enTierra ? "En tierra" : "En vuelo") : null;

  return (
    <div>
      <PageHero eyebrow="Panel del fundador" title="Clase en vivo" description="Escribe el código que te pasó el cadete y ve su vuelo en tiempo real." />
      <Container className="space-y-6 py-12 md:py-16">
        <form onSubmit={entrar} className="flex flex-wrap items-center gap-3">
          <input
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Código, ej. K7P2QX"
            aria-label="Código de la clase"
            className="w-48 rounded-lg border border-white/15 bg-navy-950 px-4 py-2.5 font-mono uppercase tracking-widest text-white placeholder:normal-case placeholder:tracking-normal placeholder:text-white/40"
          />
          <Button type="submit">Ver vuelo</Button>
          {codigo && (
            <Button variant="secondary" type="button" onClick={() => setCodigo(null)}>
              Terminar
            </Button>
          )}
          {error && <p className="w-full text-sm text-red-300">{error}</p>}
        </form>

        {codigo && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="font-mono text-gold-300">{codigo}</span>
              {muestra ? (
                <>
                  <span className="font-semibold text-white">{muestra.nombre}</span>
                  <span className="text-white/60">· {muestra.avion}</span>
                  {situacion && <Badge tone="neutral">{situacion}</Badge>}
                  {muestra.aeropuerto && <span className="text-white/60">· cerca de {muestra.aeropuerto}</span>}
                </>
              ) : (
                <span className="text-white/60">{estado === "error" ? "No se pudo conectar al canal." : "Esperando datos del cadete…"}</span>
              )}
              {sin !== null && <Badge tone={viejo ? "red" : "green"}>{viejo ? `Sin datos desde hace ${sin} s` : `hace ${sin} s`}</Badge>}
            </div>

            {muestra && (
              <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                <MapaClase rastro={rastro} rumbo={muestra.rumbo} />
                <dl className="grid grid-cols-2 gap-3 self-start">
                  {datos(muestra).map(([k, v]) => (
                    <div key={k} className={`rounded-xl border border-white/10 bg-navy-950/60 p-3 ${k === "NAV1" ? "col-span-2" : ""}`}>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-white/50">{k}</dt>
                      <dd className="mt-1 font-mono text-xl font-semibold text-white">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        )}
      </Container>
    </div>
  );
}
