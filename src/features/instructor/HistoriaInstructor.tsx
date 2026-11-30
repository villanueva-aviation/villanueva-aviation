import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { demoEscarpado } from "./demoEscarpado";
import { EscenaVuelo } from "./EscenaVuelo";
import { virajes } from "./fondoViraje";
import { TomaDeFondo } from "./TomaDeFondo";
import { capitulos, eventoNuevo, momento, type Capitulo } from "./historia";
import { useVoz } from "./useVoz";
import { paraVoz } from "./voz";

function useReducirMovimiento(): boolean {
  const [r, setR] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cambio = () => setR(mq.matches);
    mq.addEventListener("change", cambio);
    return () => mq.removeEventListener("change", cambio);
  }, []);
  return r;
}

/** El segundo que congela cada capítulo cuando no hay animación: donde hay mensaje del instructor a la vista. */
function tFijo(c: Capitulo, eventos: { t: number }[]): number {
  if (c.id === "instructor") return c.tInicio + 0.5;
  if (c.id === "error") {
    const e = eventos.find((x) => x.t >= c.tInicio && x.t <= c.tFin);
    if (e) return e.t + 0.5;
  }
  return c.id === "lado2" ? (c.tInicio + c.tFin) / 2 : c.tFin;
}

const Texto = ({ c, activo, n }: { c: Capitulo; activo: boolean; n: number }) => (
  <div className={`transition-opacity duration-500 ${activo ? "opacity-100" : "opacity-40"}`}>
    <p className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">{String(n).padStart(2, "0")}</p>
    <h2 className="mt-2 font-display text-3xl font-bold leading-tight text-white text-balance sm:text-4xl">{c.titulo}</h2>
    <p className="mt-3 max-w-md text-base leading-relaxed text-white/70 sm:text-lg">{c.texto}</p>
  </div>
);

/**
 * La historia de scroll de /instructor (spec 2026-11-29): la escena se queda fija y el vuelo de demostración
 * avanza con el scroll. El tiempo sale solo de la posición actual (saltar con Fin o Inicio cae en el lugar correcto).
 */
export function HistoriaInstructor({ portada, cta }: { portada: ReactNode; cta: ReactNode }) {
  const demo = useMemo(() => demoEscarpado(), []);
  const caps = useMemo(() => capitulos(demo), [demo]);
  const reducido = useReducirMovimiento();
  const caja = useRef<HTMLDivElement>(null);
  const [progreso, setProgreso] = useState(0);
  const { t, indice } = momento(progreso, caps);
  const tramosToma = useMemo(() => virajes(demo), [demo]);

  useEffect(() => {
    if (reducido) return;
    let raf = 0;
    const medir = () => {
      raf = 0;
      const el = caja.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // 0 cuando el primer capítulo llega al centro de la ventana, 1 cuando el último sale de él.
      setProgreso(r.height > 0 ? (window.innerHeight / 2 - r.top) / r.height : 0);
    };
    const pedir = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    pedir();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    window.addEventListener("orientationchange", pedir);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      window.removeEventListener("orientationchange", pedir);
    };
  }, [reducido]);

  // Voz: apagada hasta que la piden; solo hacia adelante y un mensaje a la vez.
  const voz = useVoz("es", () => null);
  const [escuchar, setEscuchar] = useState(false);
  const tAntes = useRef(t);
  useEffect(() => {
    const antes = tAntes.current;
    tAntes.current = t;
    if (!escuchar) return;
    const e = eventoNuevo(demo.eventos, antes, t);
    if (e) voz.decir(paraVoz(e.texto, "es"), e.tipo === "aviso" ? "aviso" : "orden");
  }, [t, escuchar, demo, voz]);
  const callar = voz.vaciar;
  useEffect(() => {
    if (escuchar) return;
    callar();
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [escuchar, callar]);
  useEffect(() => () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  // La toma real detrás de toda la historia, fija a la ventana; el degradado deja leer el texto.
  const fondo = (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <TomaDeFondo t={t} virajes={tramosToma} fijo={reducido} />
        <div className="absolute inset-0 bg-navy-950/30 lg:bg-gradient-to-r lg:from-navy-950/80 lg:via-navy-950/20 lg:to-transparent" />
      </div>
    </div>
  );

  if (reducido) {
    return (
      <div className="relative">
        {fondo}
        <div className="relative">{portada}</div>
        <div className="relative mx-auto grid max-w-6xl gap-16 px-6 py-16 md:px-8">
          {caps.map((c, k) => (
            <div key={c.id} className="grid items-center gap-8 lg:grid-cols-[1fr_minmax(0,32rem)]">
              <div>
                <Texto c={c} activo n={k + 1} />
                {c.id === "debriefing" && <div className="mt-8">{cta}</div>}
              </div>
              <EscenaVuelo demo={demo} t={tFijo(c, demo.eventos)} capitulo={c.id} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const botonVoz = (
    <button
      type="button"
      onClick={() => setEscuchar((v) => !v)}
      aria-pressed={escuchar}
      className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-navy-950/80 px-3 py-1.5 text-xs font-semibold text-white/80 backdrop-blur transition-colors hover:border-gold-500/50 hover:text-white"
    >
      {escuchar ? <VolumeX size={14} /> : <Volume2 size={14} />}
      {escuchar ? "Silenciar al instructor" : "Escuchar al instructor"}
    </button>
  );

  return (
    <div className="relative">
      {fondo}
      <div className="relative mx-auto grid max-w-[100rem] px-6 md:px-8 lg:grid-cols-[1fr_minmax(0,34rem)] lg:gap-16 lg:px-10">
        {/* Escena: arriba en celular (fija solo si la ventana es alta), a la derecha en escritorio. */}
        {/* Hijo directo de la rejilla: así lo fijo dura toda la historia (en celular y en escritorio). */}
        <div className="z-10 order-2 -mx-6 self-start bg-navy-950/90 px-6 pb-2 pt-3 backdrop-blur [@media(min-height:600px)]:sticky [@media(min-height:600px)]:top-[5.5rem] lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mx-0 lg:bg-transparent lg:px-0 lg:pt-0 lg:backdrop-blur-none lg:[@media(min-height:600px)]:top-[max(7rem,calc(50svh-17rem))]">
          <div className="mx-auto max-w-sm lg:max-w-none">
            <EscenaVuelo demo={demo} t={t} capitulo={caps[indice].id} />
            {botonVoz}
          </div>
        </div>
        <div className="order-1 lg:order-none lg:col-start-1 lg:row-start-1">{portada}</div>
        <div ref={caja} className="order-3 lg:order-none lg:col-start-1 lg:row-start-2">
          {caps.map((c, k) => (
            <div key={c.id} className="flex min-h-[85svh] items-end pb-10 lg:min-h-[100svh] lg:items-center lg:pb-0">
              <div className="w-full rounded-2xl bg-navy-950/80 p-4 backdrop-blur lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
                <Texto c={c} activo={k === indice} n={k + 1} />
                {c.id === "debriefing" && <div className="mt-8">{cta}</div>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
