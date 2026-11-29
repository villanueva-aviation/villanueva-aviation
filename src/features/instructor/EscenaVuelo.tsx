import { useMemo } from "react";
import type { DemoEscarpado } from "./demoEscarpado";
import { toleranciaViraje } from "./evaluador";
import { eventoVigente, muestraEn, trayectoria, type IdCapitulo } from "./historia";
import { mmss } from "./RepeticionVuelo";

const rumbo3 = (r: number) => String(Math.round(((r % 360) + 360) % 360) || 360).padStart(3, "0");

/** Horizonte artificial: el cielo y la tierra giran al revés del alabeo (alabeo a la izquierda negativo). */
function Actitud({ alabeo }: { alabeo: number }) {
  return (
    <svg viewBox="-50 -50 100 100" className="h-full w-full" role="img" aria-label={`Inclinación ${Math.abs(Math.round(alabeo))}°`}>
      <defs>
        <clipPath id="escena-actitud">
          <circle r="46" />
        </clipPath>
      </defs>
      <g clipPath="url(#escena-actitud)">
        <g transform={`rotate(${-alabeo})`}>
          <rect x="-80" y="-80" width="160" height="80" fill="#2f6fb0" />
          <rect x="-80" y="0" width="160" height="80" fill="#7a5532" />
          <line x1="-80" x2="80" y1="0" y2="0" stroke="white" strokeWidth="0.8" />
        </g>
        {[-60, -45, -30, 30, 45, 60].map((a) => (
          <line key={a} x1="0" x2="0" y1="-46" y2={a % 45 ? -41 : -38} stroke="white" strokeWidth={a % 45 ? 0.8 : 1.6} transform={`rotate(${a})`} />
        ))}
      </g>
      <circle r="46" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
      <path d="M-22 0 H-8 L0 6 L8 0 H22" fill="none" stroke="#f5c542" strokeWidth="2.4" strokeLinejoin="round" />
      <circle r="1.8" fill="#f5c542" />
    </svg>
  );
}

/** La escena del vuelo de demostración en el segundo `t`; con el capítulo «debriefing» se vuelve la tarjeta del resultado. */
export function EscenaVuelo({ demo, t, capitulo }: { demo: DemoEscarpado; t: number; capitulo: IdCapitulo }) {
  // El mapa empieza en la zona (sin los virajes de limpieza) para que los dos círculos llenen la caja.
  const desde = useMemo(() => demo.muestras.indexOf(muestraEn(demo.muestras, demo.marcas.entrada - 10)), [demo]);
  const ruta = useMemo(() => trayectoria(demo.muestras.slice(desde)), [demo, desde]);
  const m = muestraEn(demo.muestras, t);
  const i = Math.max(0, demo.muestras.indexOf(m) - desde); // índice dentro de `ruta`
  const r = demo.resultado;
  const lado = t >= demo.marcas.lado2 ? 1 : 0;
  const base = r.lados[lado].entrada.altitud;
  const tol = toleranciaViraje(r.nivel).altitud;
  const desvio = m.altitud - base;
  const fuera = Math.abs(desvio) > tol;
  const msg = eventoVigente(demo.eventos, t);
  const debrief = capitulo === "debriefing";
  const hecho = ruta.slice(0, i + 1);
  const fueraRuta = ruta.filter((_, k) => k <= i && r.lados[0].fuera.altitud.some((f) => demo.muestras[k + desde].t >= f.inicio && demo.muestras[k + desde].t <= f.fin));
  // Escala de la cinta: ±2 tolerancias alrededor de la altitud de entrada.
  const pct = (d: number) => 50 - (Math.max(-2 * tol, Math.min(2 * tol, d)) / (4 * tol)) * 100;

  return (
    <div className="relative isolate">
      <div aria-hidden className="pointer-events-none absolute -inset-10 -z-10 bg-[radial-gradient(closest-side,rgba(212,175,55,0.2),transparent)] blur-2xl" />
      <figure className="relative overflow-hidden rounded-2xl border border-white/10 bg-navy-900 shadow-2xl shadow-black/40">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-white/50">
          <span>Vuelo de demostración · C172</span>
          <span className="tabular-nums">{mmss(t)}</span>
        </div>

        <div className={`transition-[opacity,transform] duration-500 ${debrief ? "scale-95 opacity-0" : "opacity-100"}`} aria-hidden={debrief}>
          <div className="grid grid-cols-2 gap-3 p-3 sm:gap-4 sm:p-4">
            <div className="aspect-square">
              <Actitud alabeo={m.inclinacion} />
            </div>
            <div className="relative aspect-square rounded-xl border border-white/10 bg-navy-950/70">
              <svg viewBox="-0.08 -0.08 1.16 1.16" className="h-full w-full" aria-label="Ruta vista desde arriba">
                <polyline points={ruta.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="0.012" />
                <polyline points={hecho.map((p) => `${p.x},${p.y}`).join(" ")} fill="none" stroke="#d4af37" strokeWidth="0.016" strokeLinecap="round" strokeLinejoin="round" />
                {fueraRuta.map((p, k) => (
                  <circle key={k} cx={p.x} cy={p.y} r="0.014" fill="#f87171" />
                ))}
                <circle cx={ruta[i].x} cy={ruta[i].y} r="0.03" fill="white" stroke="#d4af37" strokeWidth="0.01" />
              </svg>
              <span className="absolute left-2 top-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/40">Ruta</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 px-3 text-center sm:px-4">
            {[
              ["Altitud", `${Math.round(m.altitud).toLocaleString("es-MX")} ft`, fuera],
              ["Rumbo", `${rumbo3(m.rumbo)}°`, false],
              ["Velocidad", `${Math.round(m.velocidad)} kt`, false],
            ].map(([n, v, rojo]) => (
              <div key={n as string} className={`rounded-lg border px-2 py-1.5 ${rojo ? "border-red-400/60 bg-red-500/10" : "border-white/10 bg-navy-950/60"}`}>
                <p className="text-[10px] uppercase tracking-wider text-white/45">{n}</p>
                <p className={`font-display text-sm font-bold tabular-nums sm:text-base ${rojo ? "text-red-300" : "text-white"}`}>{v}</p>
              </div>
            ))}
          </div>

          <div className="px-3 pt-3 sm:px-4" aria-label={`Banda de altitud ±${tol} ft`}>
            <div className="relative h-3 rounded-full bg-red-500/20">
              <div className="absolute inset-y-0 rounded-full bg-emerald-500/30" style={{ left: "25%", right: "25%" }} />
              <div className={`absolute top-1/2 h-5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${fuera ? "bg-red-400" : "bg-white"}`} style={{ left: `${100 - pct(desvio)}%` }} />
            </div>
            <div className="mt-1 flex justify-between text-[10px] tabular-nums text-white/40">
              <span>−{tol * 2} ft</span>
              <span>±{tol} ft</span>
              <span>+{tol * 2} ft</span>
            </div>
          </div>

          <div className="min-h-[5.5rem] p-3 sm:p-4" aria-live="polite">
            {msg && (
              <div key={msg.t} className={`animate-fade-up rounded-xl border px-3 py-2 text-sm leading-snug ${msg.nivel === "rojo" ? "border-red-400/60 bg-red-500/10 text-red-100" : "border-gold-500/40 bg-gold-500/10 text-white"}`}>
                <span className="mr-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-400">Instructor</span>
                {msg.texto}
              </div>
            )}
          </div>
        </div>

        <div className={`absolute inset-x-0 bottom-0 top-9 overflow-y-auto p-4 transition-[opacity,transform] duration-500 sm:p-6 ${debrief ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`} aria-hidden={!debrief}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-400">Debriefing · Viraje escarpado</p>
          <div className="mt-3 flex items-baseline gap-3">
            <span className="font-display text-5xl font-extrabold tabular-nums text-white">{r.calificacion}</span>
            <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${r.aprobado ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"}`}>
              {r.aprobado ? "Aprobado" : "Por corregir"}
            </span>
          </div>
          <ul className="mt-4 grid gap-2">
            {demo.debriefing.map((l) => (
              <li key={l.texto} className={`rounded-lg border px-3 py-2 text-sm leading-snug ${l.tipo === "mal" ? "border-red-400/40 bg-red-500/5 text-white/85" : "border-emerald-400/30 bg-emerald-500/5 text-white/85"}`}>
                <span className={`mr-1.5 font-bold ${l.tipo === "mal" ? "text-red-300" : "text-emerald-300"}`}>{l.tipo === "mal" ? "✖" : "✔"}</span>
                {l.texto}
              </li>
            ))}
          </ul>
        </div>
      </figure>
    </div>
  );
}
