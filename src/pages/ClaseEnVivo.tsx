import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { useAuth } from "../features/auth/AuthContext";
import { URL_LECTOR, useLector, type EstadoLector } from "../features/instructor/useLector";
import { leerAeropuerto } from "../features/instructor/aeropuertoSim";
import type { Muestra } from "../features/instructor/evaluador";
import { generarCodigo, muestraClase } from "../features/clase/clase";
import { useCompartir } from "../features/clase/useClaseRealtime";
import { ROUTES } from "../lib/routes";

const LECTOR: Record<EstadoLector, { texto: string; tono: "green" | "red" | "neutral" }> = {
  "sin-lector": { texto: "Lector apagado", tono: "red" },
  "sin-simulador": { texto: "Lector encendido, sin simulador", tono: "neutral" },
  conectado: { texto: "Conectado a MSFS", tono: "green" },
};

/** El cadete comparte su vuelo con su instructor durante una clase 1 a 1: un código y nada más. */
export function ClaseEnVivo() {
  const { user } = useAuth();
  const { estado, muestra, aeropuerto } = useLector();
  const [codigo, setCodigo] = useState<string | null>(null);
  const nombre = useRef("Cadete");
  nombre.current = user?.nombre ?? "Cadete";

  // Lee el lector por su cuenta en cada envío: detrás de MSFS el navegador frena la lectura de la página.
  const canal = useCompartir(codigo, async () => {
    try {
      const res = await fetch(URL_LECTOR, { cache: "no-store", signal: AbortSignal.timeout(900) });
      const json = (await res.json()) as { conectado: boolean; muestra: Muestra | null; aeropuerto?: unknown };
      if (!json.conectado || !json.muestra) return null;
      return muestraClase(json.muestra, nombre.current, leerAeropuerto(json.aeropuerto)?.icao ?? null, Date.now());
    } catch {
      return null;
    }
  });

  const l = LECTOR[estado];
  return (
    <div>
      <PageHero
        eyebrow="Clase 1 a 1"
        title="Comparte tu vuelo con tu instructor"
        description="Durante tu clase por Discord, tu instructor ve tu avión en el mapa con altitud, velocidad, rumbo e inclinación, en vivo."
      />
      <Container className="max-w-2xl space-y-6 py-12 md:py-16">
        <section className="space-y-3 rounded-2xl border border-white/10 bg-navy-950/60 p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-white">1. Abre el lector y MSFS</h2>
            <Badge tone={l.tono}>{l.texto}</Badge>
          </div>
          {estado === "sin-lector" && (
            <p className="text-sm text-white/70">
              Abre el lector del instructor virtual. Si no lo tienes, bájalo en{" "}
              <Link to={ROUTES.descargas} className="text-gold-300 underline underline-offset-4">
                Descargas
              </Link>
              .
            </p>
          )}
          {estado === "sin-simulador" && <p className="text-sm text-white/70">Abre MSFS y carga tu avión; esta página lo detecta sola.</p>}
          {estado === "conectado" && muestra && (
            <p className="text-sm text-white/70">
              {muestra.titulo}
              {aeropuerto ? ` · cerca de ${aeropuerto.icao}` : ""}
            </p>
          )}
        </section>

        <section className="space-y-4 rounded-2xl border border-gold-500/30 bg-gold-500/[0.06] p-6 text-center">
          <h2 className="font-display text-lg font-semibold text-white">2. Comparte tu vuelo</h2>
          {!codigo ? (
            <>
              <Button onClick={() => setCodigo(generarCodigo())} disabled={estado !== "conectado"}>
                Compartir mi vuelo
              </Button>
              {estado !== "conectado" && <p className="text-xs text-white/55">Se activa cuando el lector esté conectado a MSFS.</p>}
            </>
          ) : (
            <>
              <p className="text-sm text-white/70">Pásale este código a tu instructor por Discord:</p>
              <p className="font-mono text-5xl font-bold tracking-[0.25em] text-gold-300">{codigo}</p>
              <p className={`text-sm ${canal === "error" ? "text-red-300" : "text-emerald-300"}`}>
                {canal === "compartiendo"
                  ? estado === "conectado"
                    ? "Compartiendo con tu instructor"
                    : "Compartiendo, pero el lector no manda datos: revisa el lector y MSFS"
                  : canal === "error"
                    ? "No se pudo conectar. Revisa tu internet y vuelve a intentar."
                    : "Conectando…"}
              </p>
              <Button variant="secondary" onClick={() => setCodigo(null)}>
                Dejar de compartir
              </Button>
            </>
          )}
          <p className="text-xs text-white/50">Solo se comparten los datos del avión mientras esta página esté abierta. No se guarda nada.</p>
        </section>
      </Container>
    </div>
  );
}
