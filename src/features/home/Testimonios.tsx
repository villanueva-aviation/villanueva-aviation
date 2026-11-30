import { Container } from "../../components/ui/Container";
import type { Testimonio } from "../../data/testimonios";

/** Citas de cadetes reales. Sin testimonios no se pinta nada (ni título): mejor nada que relleno. */
export function Testimonios({ lista, titulo = "Lo que dicen los cadetes" }: { lista: Testimonio[]; titulo?: string }) {
  if (lista.length === 0) return null;
  return (
    <section className="border-t border-white/10 py-20 md:py-28">
      <Container>
        <p className="font-display text-xs font-semibold uppercase tracking-[0.25em] text-gold-500">Testimonios</p>
        <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold leading-tight text-white text-balance sm:text-4xl">{titulo}</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {lista.map((t) => (
            <figure key={t.nombre + t.texto.slice(0, 20)} className="flex flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-6">
              <span aria-hidden className="font-display text-5xl leading-none text-gold-500/60">“</span>
              <blockquote className="mt-2 flex-1 text-base leading-relaxed text-white/80">{t.texto}</blockquote>
              <figcaption className="mt-5 border-t border-white/10 pt-4">
                <p className="font-semibold text-white">{t.nombre}</p>
                <p className="text-sm text-white/50">{t.detalle}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
