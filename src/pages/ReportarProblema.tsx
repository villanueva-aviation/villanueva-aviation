import { useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { Bug } from "lucide-react";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { Button } from "../components/ui/Button";
import { useAuth } from "../features/auth/AuthContext";
import { enviarReporte } from "../features/reportes/reportes";
import { paginaDesde, revisarDescripcion } from "../features/reportes/reglas";
import { DISCORD_URL } from "../lib/constants";

/** El cadete reporta un bug; le llega al fundador en /admin/reportes. */
export function ReportarProblema() {
  const { user } = useAuth();
  const { search } = useLocation();
  const pagina = paginaDesde(search);
  const [descripcion, setDescripcion] = useState("");
  const [estado, setEstado] = useState<"idle" | "enviando" | "enviado" | "error" | "fallo">("idle");
  const [error, setError] = useState<string | null>(null);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const r = revisarDescripcion(descripcion);
    if (!r.ok) {
      setError(r.error);
      setEstado("error");
      return;
    }
    if (!user) return;
    setEstado("enviando");
    setError(null);
    const { error: fallo } = await enviarReporte({ userId: user.id, email: user.email, pagina, descripcion: r.texto });
    if (fallo) {
      setError("No se pudo enviar. Escríbenos en Discord y lo vemos ahí.");
      setEstado("fallo");
      return;
    }
    setEstado("enviado");
    setDescripcion("");
  }

  return (
    <div>
      <PageHero
        eyebrow="Soporte"
        title="Reportar un problema"
        description="¿Algo no funciona como debería? Cuéntanos qué pasó. Lo revisamos y lo resolvemos en 12 a 24 horas."
      />
      <Container className="py-12 md:py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-white/[0.03] p-6 md:p-8">
          {estado === "enviado" ? (
            <div className="space-y-2 text-center">
              <p className="text-sm text-gold-400">Recibimos tu reporte. Lo resolvemos en 12 a 24 horas.</p>
              <p className="text-sm text-white/60">Te escribimos a {user?.email} cuando esté listo.</p>
            </div>
          ) : (
            <form onSubmit={enviar} className="flex flex-col gap-5">
              {pagina && (
                <p className="text-xs text-white/50">
                  Página: <span className="font-mono text-white/70">{pagina}</span>
                </p>
              )}
              <label className="flex flex-col gap-1.5 text-sm text-white/70">
                ¿Qué pasó?
                <textarea
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  rows={6}
                  maxLength={2000}
                  placeholder="Ej. En la lección 4 el instructor no me dio el siguiente rumbo después del primer viraje. Uso MSFS 2020 con el C172."
                  className="rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-white outline-none transition-colors focus:border-gold-500/50"
                />
              </label>
              <p className="text-xs text-white/45">Ayuda mucho decir qué estabas haciendo, qué esperabas y qué pasó. Te respondemos a {user?.email}.</p>
              {error && (
                <p className="text-sm text-red-400">
                  {error}{" "}
                  {estado === "fallo" && (
                    <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="underline">
                      Abrir Discord
                    </a>
                  )}
                </p>
              )}
              <Button type="submit" variant="primary" className="w-full" disabled={estado === "enviando"}>
                <Bug size={16} /> {estado === "enviando" ? "Enviando..." : "Enviar reporte"}
              </Button>
            </form>
          )}
        </div>
      </Container>
    </div>
  );
}
