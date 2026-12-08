import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { Badge } from "../components/ui/Badge";
import { useAuth } from "../features/auth/AuthContext";
import { fetchReportes, marcarResuelto, type ReporteProblema } from "../features/reportes/reportes";
import { FOUNDER_EMAIL } from "../lib/constants";
import { ROUTES } from "../lib/routes";

const fecha = (iso: string) => new Date(iso).toLocaleString("es-MX", { dateStyle: "medium", timeStyle: "short" });
const horas = (iso: string) => Math.floor((Date.now() - new Date(iso).getTime()) / 3_600_000);

/** Los bugs que reportan los cadetes: abiertos primero, con cuántas horas llevan. */
export function AdminReportes() {
  const { user, loading } = useAuth();
  const [reportes, setReportes] = useState<ReporteProblema[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (loading || user?.email !== FOUNDER_EMAIL) return;
    fetchReportes().then(setReportes, (e: Error) => setError(e.message));
  }, [loading, user]);

  if (loading) return null;
  if (user?.email !== FOUNDER_EMAIL) return <Navigate to={ROUTES.home} replace />;

  const resolver = async (id: string) => {
    const { error: fallo } = await marcarResuelto(id);
    if (fallo) return setError(fallo.message);
    setReportes((rs) => rs?.map((r) => (r.id === id ? { ...r, estado: "resuelto", resuelto_at: new Date().toISOString() } : r)) ?? null);
  };

  const orden = [...(reportes ?? [])].sort((a, b) => (a.estado === b.estado ? 0 : a.estado === "abierto" ? -1 : 1));
  return (
    <div>
      <PageHero eyebrow="Panel del fundador" title="Reportes de problemas" description="Prometido al cadete: resuelto en 12 a 24 horas. Contéstale por correo y márcalo como resuelto." />
      <Container className="space-y-4 py-12 md:py-16">
        {error && <p className="text-sm text-red-400">{error}</p>}
        {!reportes && !error && <p className="text-sm text-white/50">Cargando...</p>}
        {reportes?.length === 0 && <p className="text-sm text-white/55">Todavía no hay reportes.</p>}
        {orden.map((r) => {
          const h = horas(r.created_at);
          return (
            <article key={r.id} className={`space-y-2 rounded-2xl border p-5 ${r.estado === "abierto" ? "border-gold-500/40 bg-gold-500/[0.05]" : "border-white/10 opacity-60"}`}>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge tone={r.estado === "resuelto" ? "green" : h >= 24 ? "red" : "gold"}>
                  {r.estado === "resuelto" ? "Resuelto" : `Abierto · hace ${h} h`}
                </Badge>
                <a href={`mailto:${r.email}?subject=${encodeURIComponent("Tu reporte en Villanueva Aviation")}`} className="text-gold-300 underline">
                  {r.email}
                </a>
                <span className="text-white/45">{fecha(r.created_at)}</span>
                {r.pagina && <span className="font-mono text-xs text-white/55">{r.pagina}</span>}
              </div>
              <p className="whitespace-pre-wrap text-sm text-white/85">{r.descripcion}</p>
              {r.navegador && <p className="text-[11px] text-white/35">{r.navegador}</p>}
              {r.estado === "abierto" && (
                <button type="button" onClick={() => resolver(r.id)} className="rounded-full border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:border-gold-500/60">
                  Marcar resuelto
                </button>
              )}
            </article>
          );
        })}
      </Container>
    </div>
  );
}
