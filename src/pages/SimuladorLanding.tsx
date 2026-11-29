import { useEffect, useRef, useState, type ReactNode } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "../components/ui/Button";
import { Container } from "../components/ui/Container";
import { Reveal } from "../components/ui/Reveal";
import { CLAVE_AERONAVE, OPCIONES } from "../features/simulador/ElegirLugar";
import { ROUTES } from "../lib/routes";

// Página que presenta el simulador web (pestaña «Simulador», nov 2026). El simulador vive en /simulador/volar.
// Clips grabados del sitio en vivo (public/videos/simulador; los scripts están en remotion-video/scripts/grabar-sim).

const reducirMovimiento = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Clip en bucle que solo se reproduce mientras se ve (y nunca con «reducir movimiento»: queda el póster). */
function Clip({ nombre, className = "", carga = "none" }: { nombre: string; className?: string; carga?: "none" | "auto" }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || reducirMovimiento()) return;
    const o = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.2 });
    o.observe(v);
    return () => o.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src={`/videos/simulador/${nombre}.mp4`}
      poster={`/videos/simulador/${nombre}.jpg`}
      muted
      loop
      playsInline
      preload={carga}
      aria-hidden
      className={className}
    />
  );
}

/** Marco de pantalla con brillo dorado detrás. */
function Pantalla({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative isolate ${className}`}>
      <div aria-hidden className="pointer-events-none absolute -inset-8 -z-10 bg-[radial-gradient(closest-side,rgba(76,201,240,0.18),transparent)] blur-2xl" />
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-navy-950 shadow-[0_30px_80px_rgba(0,0,0,0.55)] ring-1 ring-gold-500/20">{children}</div>
    </div>
  );
}

// Frases reales del instructor IFR, en el orden en que las dice.
const FRASES: { texto: string; ok?: boolean }[] = [
  { texto: "Sintoniza 117.30 en NAV1, GDL." },
  { texto: "Intercepta el radial 240 alejándote y sube a 9,000 pies." },
  { texto: "Aprobado. Calificación: 100 de 100.", ok: true },
];

/** Las frases aparecen una por una cuando la conversación entra en pantalla. */
function Conversacion() {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(() => (reducirMovimiento() ? FRASES.length : 0));
  useEffect(() => {
    const el = ref.current;
    if (!el || n === FRASES.length) return;
    let relojes: number[] = [];
    const o = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      o.disconnect();
      relojes = FRASES.map((_, i) => window.setTimeout(() => setN(i + 1), 400 + i * 1300));
    }, { threshold: 0.4 });
    o.observe(el);
    return () => {
      o.disconnect();
      relojes.forEach(clearTimeout);
    };
    // Solo al montar: una vez que empieza, sigue sola.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={ref} className="grid min-h-[15rem] content-start gap-3" aria-live="polite">
      {FRASES.slice(0, n).map((f) => (
        <p
          key={f.texto}
          className={`animate-fade-up justify-self-start rounded-2xl rounded-bl-sm border px-4 py-3 font-semibold text-white ${
            f.ok ? "border-emerald-400/70 bg-emerald-500/15" : "border-[#4cc9f0]/50 bg-[#4cc9f0]/10"
          }`}
        >
          <span aria-hidden>🎧 </span>
          {f.texto}
        </p>
      ))}
    </div>
  );
}

const FUNCIONES: { titulo: string; texto: string; clip?: string; conversacion?: boolean }[] = [
  {
    titulo: "Cualquier aeropuerto o VOR, en 213 países",
    texto: "Busca por ciudad, código OACI o VOR. Despega desde la plataforma, la cabecera o un helipuerto, o empieza en el aire sobre un VOR, con el viento que tú pongas.",
    clip: "lugar",
  },
  {
    titulo: "Instrumentos para volar IFR de verdad",
    texto: "PFD con el terreno de abajo, HSI con VOR y GPS, piloto automático, radios NAV y COM, y un mapa de navegación. Lo que necesitas para interceptar, seguir y regresar a la estación.",
    clip: "instrumentos",
  },
  {
    titulo: "Un instructor IFR que te habla",
    texto: "Te da los ejercicios por voz, te califica y al final te explica tu vuelo sobre el mapa: radiales, rutas pasadas, arcos DME, esperas y un vuelo mezclado. La lección 1 es gratis con tu cuenta; de la 2 a la 5, en Contenido Exclusivo.",
    conversacion: true,
  },
  {
    titulo: "¿Tramo largo? Rapidez ×8",
    texto: "Sube a ×2, ×4 u ×8 mientras vas hacia el VOR, y el instructor lleva el reloj a la misma rapidez. Bájala cuando empiece lo bueno.",
    clip: "rapidez",
  },
];

const CIFRAS = [
  ["4", "aeronaves"],
  ["213", "países"],
  ["5", "lecciones IFR"],
  ["0", "cosas que instalar"],
] as const;

export function SimuladorLanding() {
  const { search } = useLocation();
  const navegar = useNavigate();
  // Los enlaces viejos (/simulador?leccion=N) llevan directo al simulador.
  if (new URLSearchParams(search).has("leccion")) return <Navigate to={`${ROUTES.simuladorVolar}${search}`} replace />;

  const volarCon = (a: string) => {
    try {
      localStorage.setItem(CLAVE_AERONAVE, a);
    } catch {
      /* sin almacenamiento: el simulador vuelve a preguntar */
    }
    navegar(ROUTES.simuladorVolar);
  };
  const volar = (
    <Button to={ROUTES.simuladorVolar} variant="primary" className="group">
      Volar ahora · gratis
      <ArrowRight size={16} className="transition-transform duration-200 group-hover:translate-x-0.5" />
    </Button>
  );

  return (
    <>
      {/* PORTADA: el despegue real del H135 en MMMX de fondo */}
      <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-end overflow-hidden bg-navy-950">
        <Clip nombre="despegue" carga="auto" className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover opacity-45 blur-[1px]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--color-navy-950)_8%,rgba(6,14,26,0.55)_55%,rgba(6,14,26,0.85))]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_30%_80%,rgba(212,175,55,0.16),transparent_60%)]" />
        <Container className="w-full pb-14 pt-24 md:pb-20">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-400">
            <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[10px] tracking-wider text-navy-950">Nuevo</span>
            Simulador web gratis
          </p>
          <h1 className="mt-5 max-w-4xl font-display text-5xl font-extrabold leading-[0.98] tracking-tight text-white text-balance sm:text-7xl">
            Vuela IFR en tu <span className="bg-gradient-to-r from-gold-300 to-gold-500 bg-clip-text text-transparent">navegador</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/75 sm:text-xl">
            Helicóptero, C172, Bonanza o Seneca, con terreno real, instrumentos IFR y un instructor que te habla. Sin simulador en casa y sin instalar nada.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            {volar}
            <a href="#aeronaves" className="inline-flex items-center gap-1 font-semibold text-white/80 hover:text-white">
              Ver qué trae <ChevronDown size={16} />
            </a>
          </div>
          <ul className="mt-10 flex flex-wrap gap-2 text-sm text-white/80">
            {["En la computadora o el celular", "Sin cuenta para volar", "Solo para simulación"].map((c) => (
              <li key={c} className="rounded-full border border-white/15 bg-white/5 px-3 py-1 backdrop-blur">{c}</li>
            ))}
          </ul>
        </Container>
      </section>

      {/* AERONAVES */}
      <section id="aeronaves" className="scroll-mt-20 border-t border-white/10 py-16 md:py-24">
        <Container>
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">Elige y despega</p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">¿Qué vas a volar hoy?</h2>
          </Reveal>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {OPCIONES.map(({ a, titulo, texto }, i) => (
              <Reveal key={a} delay={i * 90}>
                <button
                  type="button"
                  onClick={() => volarCon(a)}
                  className="group grid h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-navy-900/60 text-left transition duration-300 hover:-translate-y-1.5 hover:border-gold-500/70 hover:shadow-[0_20px_50px_rgba(212,175,55,0.18)] focus-visible:outline-2 focus-visible:outline-gold-400"
                >
                  {/* Ilustraciones propias (public/images/simulador), sin marcas de fabricante. */}
                  <img src={`/images/simulador/${a}.svg`} alt="" width={400} height={225} loading="lazy" className="aspect-video w-full transition duration-500 group-hover:scale-105" />
                  <span className="grid gap-1 p-5">
                    <b className="font-display text-lg text-white">{titulo}</b>
                    <span className="text-sm text-white/65">{texto}</span>
                    <span className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-gold-400">
                      Volar este <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
                    </span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* LO QUE TRAE */}
      <section className="border-t border-white/10 py-16 md:py-24">
        <Container className="grid gap-20 md:gap-28">
          {FUNCIONES.map((f, i) => (
            <div key={f.titulo} className="grid items-center gap-10 md:grid-cols-2">
              <Reveal className={`min-w-0 ${i % 2 ? "md:order-2" : ""}`}>
                <span className="font-display text-sm font-bold text-gold-400">0{i + 1}</span>
                <h3 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">{f.titulo}</h3>
                <p className="mt-4 text-lg leading-relaxed text-white/70">{f.texto}</p>
              </Reveal>
              <Reveal delay={120}>
                {f.clip && (
                  <Pantalla className="mx-auto w-full max-w-md">
                    <Clip nombre={f.clip} className="block w-full" />
                  </Pantalla>
                )}
                {f.conversacion && (
                  <Pantalla className="mx-auto w-full max-w-md">
                    <div className="p-5 sm:p-6">
                      <p className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-[#4cc9f0]">Instructor IFR · lección 1</p>
                      <Conversacion />
                    </div>
                  </Pantalla>
                )}
              </Reveal>
            </div>
          ))}
        </Container>
      </section>

      {/* CIFRAS Y CIERRE */}
      <section className="relative isolate overflow-hidden border-t border-white/10 py-20 md:py-28">
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(212,175,55,0.14),transparent_65%)]" />
        <Container className="text-center">
          <Reveal>
            <dl className="mx-auto grid max-w-4xl grid-cols-2 gap-8 md:grid-cols-4">
              {CIFRAS.map(([n, t]) => (
                <div key={t}>
                  <dt className="sr-only">{t}</dt>
                  <dd className="font-display text-5xl font-extrabold text-white sm:text-6xl">{n}</dd>
                  <dd className="mt-1 text-sm uppercase tracking-wider text-white/55">{t}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
          <Reveal delay={150}>
            <h2 className="mt-16 font-display text-3xl font-extrabold text-white sm:text-5xl">La pista es tuya.</h2>
            <div className="mt-8 flex justify-center">{volar}</div>
            <p className="mt-6 text-sm text-white/50">Solo para simulación. No sirve para navegación real.</p>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
