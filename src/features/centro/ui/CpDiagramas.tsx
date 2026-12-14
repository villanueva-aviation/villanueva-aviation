import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { agujasIls, CIRCLING_CAT, puntoEnTramos, tortuga, type AlturaIls, type LadoIls, type TramoRuta } from "../cp.ts";

/** Diagramas propios para las lecciones CP. Esquemas, no a escala salvo donde se indica. */
const C = { oro: "#e8c766", azul: "#7fb3ff", linea: "#3a5a80", texto: "#d7e0ec", tenue: "#7f93ad", verde: "#7fd6a4", rojo: "#ff8a7a", pista: "#c9d3df", suelo: "#2a4566" };
const T = { fill: C.texto, fontSize: 12, fontFamily: "inherit" } as const;
const Tt = { ...T, fill: C.tenue, fontSize: 11 } as const;

function Marco({ titulo, pie, children, controles }: { titulo: string; pie?: string; children: ReactNode; controles?: ReactNode }) {
  return (
    <figure className="cm-cp-act cm-cp-diag">
      <small>Diagrama</small>
      <p>{titulo}</p>
      {controles}
      {children}
      {pie && <figcaption>{pie}</figcaption>}
    </figure>
  );
}

function Chips<V extends string>({ valor, opciones, cambiar, etiqueta }: { valor: V; opciones: [V, string][]; cambiar: (v: V) => void; etiqueta: string }) {
  return (
    <div className="cm-cp-chips" role="group" aria-label={etiqueta}>
      {opciones.map(([v, t]) => (
        <button key={v} type="button" aria-pressed={valor === v} onClick={() => cambiar(v)}>{t}</button>
      ))}
    </div>
  );
}

const Flecha = ({ id, color }: { id: string; color: string }) => (
  <marker id={id} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
    <path d="M0 0 L10 5 L0 10 z" fill={color} />
  </marker>
);

function Avion({ x, y, rumbo = 90, color = C.oro }: { x: number; y: number; rumbo?: number; color?: string }) {
  return <path d="M8 0 L-6 -6 L-3 0 L-6 6 Z" fill={color} transform={`translate(${x} ${y}) rotate(${rumbo - 90})`} />;
}

function IlsIndicadores() {
  const [lado, setLado] = useState<LadoIls>("derecha");
  const [alt, setAlt] = useState<AlturaIls>("abajo");
  const { loc, gs } = agujasIls(lado, alt);
  const cx = 110, cy = 115;
  const yTop = 55 + (lado === "izquierda" ? -22 : lado === "derecha" ? 22 : 0);
  const ySenda = (x: number) => 200 - (470 - x) * 0.33;
  const yLado = ySenda(330) + (alt === "arriba" ? -18 : alt === "abajo" ? 18 : 0);
  const textoLoc = loc === 0 ? "Aguja del localizador al centro: vas alineado." : `Aguja del localizador a la ${loc < 0 ? "izquierda" : "derecha"}: el localizador está a tu ${loc < 0 ? "izquierda" : "derecha"}; vira hacia ese lado.`;
  const textoGs = gs === 0 ? "Aguja de la senda al centro: vas en la senda." : gs > 0 ? "Aguja de la senda arriba: la senda está arriba de ti, vas bajo." : "Aguja de la senda abajo: la senda está debajo de ti, vas alto.";
  return (
    <Marco titulo="Lee las agujas del ILS: mueve el avión y mira qué hacen." pie={`${textoLoc} ${textoGs}`}
      controles={<>
        <Chips etiqueta="Posición lateral" valor={lado} cambiar={setLado} opciones={[["izquierda", "Avión a la izquierda"], ["centro", "Alineado"], ["derecha", "Avión a la derecha"]]} />
        <Chips etiqueta="Posición vertical" valor={alt} cambiar={setAlt} opciones={[["arriba", "Arriba de la senda"], ["centro", "En la senda"], ["abajo", "Debajo de la senda"]]} />
      </>}>
      <svg viewBox="0 0 520 225" role="img" aria-label="Indicador ILS y vistas del avión respecto al haz">
        <circle cx={cx} cy={cy} r={78} fill="#0b1626" stroke={C.linea} strokeWidth={2} />
        {[-40, -20, 20, 40].map((d) => <circle key={`h${d}`} cx={cx + d} cy={cy} r={3.5} fill="none" stroke={C.texto} />)}
        {[-40, -20, 20, 40].map((d) => <circle key={`v${d}`} cx={cx} cy={cy + d} r={3.5} fill="none" stroke={C.texto} />)}
        <line x1={cx + loc * 40} y1={cy - 62} x2={cx + loc * 40} y2={cy + 62} stroke={C.oro} strokeWidth={4} strokeLinecap="round" />
        <line x1={cx - 62} y1={cy - gs * 40} x2={cx + 62} y2={cy - gs * 40} stroke={C.verde} strokeWidth={4} strokeLinecap="round" />
        <path d={`M${cx - 16} ${cy} h10 l6 6 l6 -6 h10`} fill="none" stroke={C.texto} strokeWidth={2} />
        <text x={cx} y={cy + 100} textAnchor="middle" {...Tt}>dorada: localizador · verde: senda</text>
        <text x={260} y={14} {...Tt}>Vista desde arriba</text>
        <line x1={260} y1={55} x2={470} y2={55} stroke={C.oro} strokeDasharray="6 5" />
        <rect x={470} y={47} width={42} height={16} fill={C.pista} rx={2} />
        <Avion x={330} y={yTop} />
        <text x={260} y={124} {...Tt}>Vista de lado</text>
        <line x1={250} y1={200} x2={515} y2={200} stroke={C.suelo} strokeWidth={2} />
        <line x1={260} y1={ySenda(260)} x2={470} y2={200} stroke={C.verde} strokeDasharray="6 5" />
        <rect x={470} y={197} width={42} height={5} fill={C.pista} />
        <Avion x={330} y={yLado} rumbo={98} />
      </svg>
    </Marco>
  );
}

function CirclingArea() {
  const [cat, setCat] = useState<(typeof CIRCLING_CAT)[number]["cat"]>("C");
  const c = CIRCLING_CAT.find((x) => x.cat === cat)!;
  const s = 105 / c.radio;
  const L = 0.8 * s, cx = 260, cy = 145, R = c.radio * s;
  const x1 = cx - L, x2 = cx + L;
  return (
    <Marco titulo="Área de maniobra visual: arcos desde cada umbral, unidos con tangentes." pie={`Categoría ${cat}: hasta ${c.kt} kt, radio de ${c.radio} NM desde cada umbral. La pista se ve más chica o más grande porque el dibujo se ajusta al radio.`}
      controles={<Chips etiqueta="Categoría" valor={cat} cambiar={setCat} opciones={CIRCLING_CAT.map((x) => [x.cat, `Cat ${x.cat}`])} />}>
      <svg viewBox="0 0 520 290" role="img" aria-label={`Área de circling para la categoría ${cat}`}>
        <path d={`M${x1} ${cy - R} L${x2} ${cy - R} A${R} ${R} 0 0 1 ${x2} ${cy + R} L${x1} ${cy + R} A${R} ${R} 0 0 1 ${x1} ${cy - R} Z`} fill="rgba(232,199,102,.12)" stroke={C.oro} strokeWidth={2} />
        <circle cx={x1} cy={cy} r={R} fill="none" stroke={C.tenue} strokeDasharray="4 5" />
        <circle cx={x2} cy={cy} r={R} fill="none" stroke={C.tenue} strokeDasharray="4 5" />
        <rect x={x1} y={cy - 5} width={x2 - x1} height={10} fill={C.pista} />
        <line x1={x1} y1={cy} x2={x1} y2={cy + R} stroke={C.azul} strokeWidth={2} />
        <text x={x1 + 6} y={cy + R / 2} {...T} fill={C.azul}>R = {c.radio} NM</text>
        <text x={260} y={20} textAnchor="middle" {...Tt}>No extiendas el tramo a favor del viento fuera del área</text>
      </svg>
    </Marco>
  );
}

function CdaPerfil() {
  return (
    <Marco titulo="Aproximación de no precisión: en escalones o con ángulo constante." pie="Esquema. Si al llegar al VDP no ves la pista, frustras; en la clásica, nivelas en la MDH hasta el MAPt.">
      <svg viewBox="0 0 660 230" role="img" aria-label="Comparación entre descenso en escalones y CDA">
        <line x1={0} y1={200} x2={660} y2={200} stroke={C.suelo} strokeWidth={2} />
        <rect x={560} y={197} width={80} height={6} fill={C.pista} />
        <line x1={0} y1={150} x2={560} y2={150} stroke={C.tenue} strokeDasharray="3 5" />
        <text x={8} y={144} {...Tt}>MDH</text>
        <polyline points="20,60 120,60 250,150 520,150" fill="none" stroke={C.azul} strokeWidth={3} strokeDasharray="8 5" />
        <polyline points="20,60 120,60 560,195" fill="none" stroke={C.oro} strokeWidth={3} />
        <circle cx={120} cy={60} r={5} fill={C.texto} /><text x={112} y={50} {...T}>FAF</text>
        <circle cx={413} cy={150} r={6} fill={C.oro} /><text x={420} y={140} {...T}>VDP</text>
        <circle cx={520} cy={150} r={5} fill={C.azul} /><text x={490} y={170} {...T}>MAPt</text>
        <text x={270} y={172} {...T} fill={C.azul}>Clásica: bajas y nivelas en la MDH</text>
        <text x={300} y={84} {...T} fill={C.oro}>CDA: ángulo constante</text>
      </svg>
    </Marco>
  );
}

function Nadp() {
  const [n, setN] = useState<1 | 2>(1);
  const camino = n === 1 ? "M40 210 L120 170 L420 60 L620 38" : "M40 210 L120 170 L300 140 L460 60 L620 30";
  return (
    <Marco titulo="Salidas con atenuación de ruido: dónde cambia cada una." pie={n === 1 ? "NADP 1: protege las zonas cerca del final de la pista; subes lento con flaps hasta 3000 ft." : "NADP 2: protege zonas más alejadas; aceleras y limpias el avión antes, entre 800 y 3000 ft."}
      controles={<Chips etiqueta="Procedimiento" valor={String(n)} cambiar={(v) => setN(v === "1" ? 1 : 2)} opciones={[["1", "NADP 1"], ["2", "NADP 2"]]} />}>
      <svg viewBox="0 0 660 240" role="img" aria-label={`Perfil de ascenso NADP ${n}`}>
        <line x1={0} y1={210} x2={660} y2={210} stroke={C.suelo} strokeWidth={2} />
        <rect x={0} y={207} width={40} height={6} fill={C.pista} />
        <rect x={n === 1 ? 60 : 380} y={196} width={140} height={14} fill="rgba(255,138,122,.18)" />
        <text x={n === 1 ? 64 : 384} y={228} {...Tt}>zona sensible al ruido</text>
        <line x1={0} y1={170} x2={660} y2={170} stroke={C.tenue} strokeDasharray="3 5" /><text x={600} y={164} {...Tt}>800 ft</text>
        <line x1={0} y1={60} x2={660} y2={60} stroke={C.tenue} strokeDasharray="3 5" /><text x={590} y={54} {...Tt}>3000 ft</text>
        <path d={camino} fill="none" stroke={C.oro} strokeWidth={3} />
        <circle cx={120} cy={170} r={5} fill={C.oro} />
        {n === 1 ? <>
          <text x={210} y={196} {...T}>800 ft: reduces empuje · V2+10 a V2+20 · flaps igual</text>
          <circle cx={420} cy={60} r={5} fill={C.oro} />
          <text x={410} y={44} textAnchor="end" {...T}>3000 ft: aceleras y retraes flaps</text>
        </> : <>
          <text x={210} y={196} {...T}>800 ft: bajas el cabeceo y aceleras hacia Vzf</text>
          <text x={320} y={150} {...T}>retraes flaps antes de 3000 ft · reduces empuje al acelerar</text>
          <circle cx={460} cy={60} r={5} fill={C.oro} />
          <text x={450} y={44} textAnchor="end" {...T}>3000 ft: aceleras a ascenso en ruta</text>
        </>}
      </svg>
    </Marco>
  );
}

function Microrafaga() {
  return (
    <Marco titulo="Los dos tipos de microráfaga." pie="Esquema. Downburst: la corriente que baja con fuerza, hasta 40 kt. Outburst: el viento que sale disparado a los lados al tocar el suelo, con cizalladura horizontal de hasta 100 kt.">
      <svg viewBox="0 0 660 230" role="img" aria-label="Microráfaga: corriente descendente y salida horizontal">
        <defs><Flecha id="fl-mic" color={C.azul} /><Flecha id="fl-mic2" color={C.oro} /></defs>
        <line x1={0} y1={200} x2={660} y2={200} stroke={C.suelo} strokeWidth={2} />
        <ellipse cx={330} cy={34} rx={120} ry={24} fill="#1c3350" />
        {[290, 330, 370].map((x) => <line key={x} className="cm-cp-flujo" x1={x} y1={64} x2={x} y2={168} stroke={C.azul} strokeWidth={3} markerEnd="url(#fl-mic)" />)}
        <path className="cm-cp-flujo" d="M300 188 Q220 196 120 186" fill="none" stroke={C.oro} strokeWidth={3} markerEnd="url(#fl-mic2)" />
        <path className="cm-cp-flujo" d="M360 188 Q440 196 540 186" fill="none" stroke={C.oro} strokeWidth={3} markerEnd="url(#fl-mic2)" />
        <text x={400} y={100} {...T} fill={C.azul}>Downburst</text>
        <text x={400} y={116} {...Tt}>corriente descendente, hasta 40 kt</text>
        <text x={550} y={176} {...T} fill={C.oro}>Outburst</text>
        <text x={650} y={222} textAnchor="end" {...Tt}>cizalladura horizontal, hasta 100 kt</text>
        <text x={20} y={176} {...T} fill={C.oro}>Outburst</text>
      </svg>
    </Marco>
  );
}

function Rvr() {
  return (
    <Marco titulo="Los tres valores de RVR, siempre en este orden." pie="Si se transmiten en este orden, se pueden omitir los nombres de las posiciones; si falta una, se dice NOT AVAILABLE en su lugar.">
      <svg viewBox="0 0 660 170" role="img" aria-label="Posiciones de RVR sobre la pista">
        <defs><Flecha id="fl-rvr" color={C.oro} /></defs>
        <rect x={60} y={70} width={540} height={40} fill={C.pista} rx={3} />
        <line x1={70} y1={90} x2={590} y2={90} stroke="#0b1626" strokeDasharray="14 10" strokeWidth={2} />
        <line x1={10} y1={140} x2={120} y2={140} stroke={C.oro} strokeWidth={2} markerEnd="url(#fl-rvr)" />
        <text x={10} y={160} {...Tt}>sentido del aterrizaje</text>
        {[[150, "1 · Toma de contacto"], [330, "2 · Punto medio"], [510, "3 · Fin de carrera"]].map(([x, t]) => (
          <g key={t as string}><circle cx={x as number} cy={56} r={7} fill={C.oro} /><line x1={x as number} y1={63} x2={x as number} y2={70} stroke={C.oro} /><text x={x as number} y={40} textAnchor="middle" {...T}>{t}</text></g>
        ))}
      </svg>
    </Marco>
  );
}

function FlyBy() {
  return (
    <Marco titulo="El viraje fly-by de una ruta RNAV." pie="El sistema calcula el viraje con la velocidad, el alabeo, el viento y el cambio de derrota, y une un tramo con el siguiente de forma suave, empezando antes del punto.">
      <svg viewBox="0 0 660 200" role="img" aria-label="Viraje fly-by entre dos tramos RNAV">
        <polyline points="80,180 330,50 580,180" fill="none" stroke={C.tenue} strokeDasharray="5 5" />
        <circle cx={330} cy={50} r={7} fill="none" stroke={C.texto} strokeWidth={2} />
        <path d="M80 180 L250 92 Q330 50 410 92 L580 180" fill="none" stroke={C.oro} strokeWidth={3} />
        <text x={344} y={40} {...T}>punto de recorrido</text>
        <text x={120} y={120} {...Tt}>punteado: tramos de la ruta</text>
        <text x={430} y={120} {...T}>dorado: trayectoria que vuela el sistema</text>
      </svg>
    </Marco>
  );
}

/** Reproductor de las animaciones: ▶/⏸, barra para adelantar o regresar, y repetir al final. */
function useReproductor(segundos: number) {
  const [t, setT] = useState(0);
  const [on, setOn] = useState(false);
  const tRef = useRef(0);
  useEffect(() => {
    if (!on) return;
    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      tRef.current = Math.min(1, tRef.current + (now - last) / 1000 / segundos);
      last = now;
      setT(tRef.current);
      if (tRef.current >= 1) setOn(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, segundos]);
  const ir = (v: number) => { tRef.current = v; setT(v); };
  const alternar = () => { if (tRef.current >= 1) ir(0); setOn((o) => !o); };
  return { t, on, ir, alternar, reiniciar: () => { setOn(false); ir(0); } };
}

function Controles({ rep, lectura }: { rep: ReturnType<typeof useReproductor>; lectura?: string }) {
  return (
    <div className="cm-cp-rep">
      <button type="button" onClick={rep.alternar}>{rep.on ? "⏸ Pausa" : rep.t >= 1 ? "↺ Repetir" : rep.t > 0 ? "▶ Seguir" : "▶ Reproducir"}</button>
      <input type="range" min={0} max={1000} value={Math.round(rep.t * 1000)} aria-label="Avance de la animación" onChange={(e) => rep.ir(Number(e.target.value) / 1000)} />
      {lectura && <span>{lectura}</span>}
    </div>
  );
}

const reloj = (s: number) => `${s < 0 ? "−" : ""}${Math.floor(Math.abs(s) / 60)}:${String(Math.floor(Math.abs(s) % 60)).padStart(2, "0")}`;
const rumbo3 = (r: number) => String(Math.round(((r % 360) + 360) % 360) || 360).padStart(3, "0") + "°";
const trazo = (tramos: TramoRuta[]) => "M" + tramos.flatMap((tr) => tr.pts).map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L");

const ILS_RUTA = tortuga(200, 95, 60, [{ hastaY: 58 }, { virar: 30, r: 60 }, { hastaX: 705 }], { pxPorSeg: 4 });
const ilsSenda = (x: number) => 230 - (680 - x) * 0.22;
const ilsAltura = (x: number) => (x < 339 ? 155 : ilsSenda(x));

function IlsAnimado() {
  const rep = useReproductor(20);
  const p = puntoEnTramos(ILS_RUTA, rep.t);
  const ys = Math.min(232, ilsAltura(p.x));
  const loc = Math.max(-1.2, Math.min(1.2, -(p.y - 50) / 25));
  const gs = Math.max(-1.2, Math.min(1.2, (ys - ilsSenda(p.x)) / 12));
  const capturado = Math.abs(p.y - 50) < 1.5;
  const llamada =
    p.x >= 690 ? "Toma de contacto." :
    p.x >= 655 ? "DA: si ves la pista o tres luces de aproximación seguidas, continúas; si no, frustras." :
    p.x >= 600 ? "1000 ft: estabilizado en configuración de aterrizaje. Si no, frustras." :
    p.x >= 470 ? "Marcador exterior: verifica la altitud de la carta; pones la velocidad y los flaps finales." :
    p.x >= 339 ? "Senda capturada: empiezas a bajar. 160 kt, flaps 2 (A320) o 15 (737), tren abajo." :
    capturado ? "Localizador capturado: la aguja dorada queda al centro. La senda sigue arriba: vas por debajo." :
    "Interceptas el localizador nivelado, por debajo de la senda.";
  return (
    <Marco titulo="Vuela el ILS: mira cómo se mueven las agujas en cada fase." pie={llamada} controles={<Controles rep={rep} />}>
      <svg viewBox="0 0 760 250" role="img" aria-label="Animación de una aproximación ILS con sus indicadores">
        <circle cx={90} cy={125} r={72} fill="#0b1626" stroke={C.linea} strokeWidth={2} />
        {[-40, -20, 20, 40].map((d) => <circle key={`h${d}`} cx={90 + d} cy={125} r={3.5} fill="none" stroke={C.texto} />)}
        {[-40, -20, 20, 40].map((d) => <circle key={`v${d}`} cx={90} cy={125 + d} r={3.5} fill="none" stroke={C.texto} />)}
        <line x1={90 + loc * 40} y1={65} x2={90 + loc * 40} y2={185} stroke={C.oro} strokeWidth={4} strokeLinecap="round" />
        <line x1={30} y1={125 - gs * 40} x2={150} y2={125 - gs * 40} stroke={C.verde} strokeWidth={4} strokeLinecap="round" />
        <path d="M74 125 h10 l6 6 l6 -6 h10" fill="none" stroke={C.texto} strokeWidth={2} />
        <text x={90} y={222} textAnchor="middle" {...Tt}>dorada: localizador · verde: senda</text>
        <text x={200} y={16} {...Tt}>Vista desde arriba</text>
        <line x1={190} y1={50} x2={680} y2={50} stroke={C.oro} strokeDasharray="6 5" />
        <rect x={680} y={44} width={70} height={12} fill={C.pista} rx={2} />
        <path d={trazo(ILS_RUTA)} fill="none" stroke={C.tenue} strokeDasharray="2 4" />
        <Avion x={p.x} y={p.y} rumbo={p.rumbo} />
        <text x={200} y={128} {...Tt}>Vista de lado</text>
        <line x1={190} y1={232} x2={750} y2={232} stroke={C.suelo} strokeWidth={2} />
        <line x1={250} y1={ilsSenda(250)} x2={680} y2={230} stroke={C.verde} strokeDasharray="6 5" />
        <rect x={680} y={229} width={70} height={5} fill={C.pista} />
        {[[470, "OM"], [600, "1000 ft"], [655, "DA"]].map(([x, t]) => <g key={t}><line x1={x as number} y1={ilsSenda(x as number) - 14} x2={x as number} y2={ilsSenda(x as number) + 6} stroke={C.linea} /><text x={x as number} y={ilsSenda(x as number) - 18} textAnchor="middle" {...Tt}>{t}</text></g>)}
        <Avion x={p.x} y={ys} rumbo={p.x < 339 || p.x > 690 ? 90 : 102} />
      </svg>
    </Marco>
  );
}

function circlingRuta(av: "a320" | "b737") {
  const [ab, ds, v] = av === "a320" ? [30, 25, 2.4] : [20, 18, 2.65];
  return tortuga(640, 110, 270, [
    { hastaX: 470 }, { virar: -45, r: 30 }, { hastaY: 191, s: ab, crono: true }, { virar: 45, r: 30 }, { hastaX: 300 },
    { recto: ds * v, s: ds, crono: true }, { virar: 90, r: 40 }, { hastaY: 150 }, { virar: 90, r: 40 }, { fijo: [300, 110] },
  ], { pxPorSeg: v });
}
const CIRCLING_RUTAS = { a320: circlingRuta("a320"), b737: circlingRuta("b737") };

function CirclingAnimado() {
  const [av, setAv] = useState<"a320" | "b737">("a320");
  const rep = useReproductor(16);
  const ruta = CIRCLING_RUTAS[av];
  const p = puntoEnTramos(ruta, rep.t);
  const llamadas = [
    "En la MDA (o en el punto de frustrada) con la pista a la vista.",
    "Viraje de apertura de 45°.",
    `Apertura: ${av === "a320" ? 30 : 20} s con el cronómetro (sin viento).`,
    "Viras al tramo a favor del viento.",
    "A favor del viento, a unos 2.2 NM de la pista. Confirma a la vista cuando quedas abeam del umbral.",
    `Abeam del umbral: cronómetro ${av === "a320" ? 25 : 18} s.`,
    av === "a320" ? "Viraje a base: a la mitad, no antes, flaps de aterrizaje y velocidad de aproximación." : "Viraje a base: ya con los flaps de aterrizaje puestos.",
    "Base.",
    "Viraje a final: te ajustas a la pista a la vista.",
    "Final: confirma el descenso con el PAPI o los instrumentos.",
  ];
  return (
    <Marco titulo="Vuela el circling a la pista contraria." pie={llamadas[p.i]}
      controles={<>
        <Chips etiqueta="Avión" valor={av} cambiar={(v) => { setAv(v); rep.reiniciar(); }} opciones={[["a320", "A320"], ["b737", "B737"]]} />
        <Controles rep={rep} lectura={p.crono !== null ? `Cronómetro ${reloj(p.crono)}` : undefined} />
      </>}>
      <svg viewBox="180 70 480 170" role="img" aria-label="Animación de un circling">
        <rect x={300} y={104} width={100} height={12} fill={C.pista} />
        <text x={300} y={134} {...Tt}>umbral de aterrizaje</text>
        <path d={trazo(ruta)} fill="none" stroke={C.tenue} strokeDasharray="4 5" />
        <line x1={300} y1={116} x2={300} y2={215} stroke={C.linea} strokeDasharray="3 4" />
        <circle cx={470} cy={110} r={5} fill={C.verde} />
        <text x={478} y={98} {...Tt}>MDA o MAPt</text>
        <text x={306} y={226} {...Tt}>abeam del umbral</text>
        <text x={420} y={192} {...Tt}>a favor del viento · 2.2 NM</text>
        <Avion x={p.x} y={p.y} rumbo={p.rumbo} />
      </svg>
    </Marco>
  );
}

const ndbTabla = (s: number) => (s < 0 ? 3000 : Math.max(1360, 3000 - 16 * s));
const ndbDesvio = (s: number) => (s < 30 || s >= 90 ? 0 : s < 60 ? (140 * (s - 30)) / 30 : 140 * (1 - (s - 60) / 30));
const ndbX = (s: number) => 70 + ((s + 30) / 180) * 560;
const ndbY = (alt: number) => 210 - ((alt - 1000) / 2200) * 170;

function NdbAnimado() {
  const rep = useReproductor(18);
  const s = -30 + rep.t * 180;
  const tabla = ndbTabla(s);
  const tu = s < 0 ? 3000 : Math.max(1360, tabla + ndbDesvio(s));
  const llamada =
    s >= 150 ? "2:30 · Punto de frustrada. Sin la pista a la vista, frustras." :
    s >= 102 ? "1:42 · Mínimos: MDA 1360 ft. Sin referencias visuales, nivelas y sigues hasta el punto de frustrada." :
    s >= 90 ? "1:30 · De vuelta en la tabla: 1560 ft." :
    s >= 60 ? "1:00 · Vas a 2180 ft y la tabla dice 2040: 140 ft alto. Bajas 1° el cabeceo hasta la siguiente verificación." :
    s >= 30 ? "0:30 · Verificación: 2520 ft, igual que la tabla." :
    s >= 0 ? "Sobre el NDB: arrancas el cronómetro y empiezas a bajar, unos 960 ft/min (480 ft cada 30 s)." :
    "Establecido en el curso, nivelado a 3000 ft, con la velocidad de aproximación estable al menos 30 s antes de bajar.";
  return (
    <Marco titulo="Vuela el NDB sin DME: reloj contra tabla (LOWW NDB RWY29)." pie={llamada}
      controles={<Controles rep={rep} lectura={`Reloj ${reloj(s)} · Tabla ${Math.round(tabla)} ft · Tú ${Math.round(tu)} ft`} />}>
      <svg viewBox="0 0 660 240" role="img" aria-label="Animación de una aproximación NDB por tiempo">
        <line x1={0} y1={ndbY(1360)} x2={660} y2={ndbY(1360)} stroke={C.tenue} strokeDasharray="3 5" />
        <text x={8} y={ndbY(1360) - 6} {...Tt}>MDA 1360 ft</text>
        <polyline points={`${ndbX(-30)},${ndbY(3000)} ${ndbX(0)},${ndbY(3000)} ${ndbX(102.5)},${ndbY(1360)} ${ndbX(150)},${ndbY(1360)}`} fill="none" stroke={C.verde} strokeDasharray="6 5" />
        {[0, 30, 60, 90].map((k) => <g key={k}><line x1={ndbX(k)} y1={ndbY(ndbTabla(k)) - 10} x2={ndbX(k)} y2={ndbY(ndbTabla(k)) + 10} stroke={C.texto} /><text x={ndbX(k) + 4} y={ndbY(ndbTabla(k)) - 14} {...Tt}>{reloj(k)} · {ndbTabla(k)}</text></g>)}
        <circle cx={ndbX(0)} cy={ndbY(3000)} r={6} fill={C.verde} />
        <text x={ndbX(0) - 8} y={ndbY(3000) - 14} textAnchor="end" {...T}>NDB</text>
        <circle cx={ndbX(150)} cy={ndbY(1360)} r={5} fill={C.azul} />
        <text x={ndbX(150)} y={ndbY(1360) + 22} textAnchor="middle" {...T}>MAPt</text>
        <Avion x={ndbX(s)} y={ndbY(tu)} rumbo={s < 0 || s >= 102 ? 90 : 100} />
        <text x={20} y={232} {...Tt}>verde punteado: altitud de la tabla · dorado: tu avión</text>
      </svg>
    </Marco>
  );
}

const FIJO: [number, number] = [470, 180];
const L1 = 140, V1 = L1 / 60;
const RAD_ = Math.PI / 180;
const desde = (rumbo: number): [number, number] => [FIJO[0] - 170 * Math.sin(rumbo * RAD_), FIJO[1] + 170 * Math.cos(rumbo * RAD_)];
type Entrada = "directa" | "gota" | "paralela";
const ENTRADAS: Record<Entrada, { rumbo: number; ruta: TramoRuta[]; llamadas: string[] }> = {
  directa: {
    rumbo: 125,
    ruta: tortuga(...desde(125), 125, [{ fijo: FIJO }, { virar: -209 }, { recto: L1, s: 60, crono: true }, { virar: -180 }, { fijo: FIJO }], { r: 45, pxPorSeg: V1 }),
    llamadas: ["Llegas al fijo con rumbo 125°.", "Sobre el fijo: viras a la izquierda al rumbo de alejamiento, 276°.", "Alejamiento: 1 minuto, con el cronómetro desde que el fijo te queda a 90°.", "Viras a la izquierda hacia el acercamiento, 096°.", "Acercamiento al fijo."],
  },
  gota: {
    rumbo: 340,
    ruta: tortuga(...desde(340), 340, [{ fijo: FIJO }, { virar: -34, crono: true }, { recto: (60 - 34 / 3) * V1, s: 60 - 34 / 3, crono: true }, { virar: -210 }, { fijo: FIJO }], { r: 45, pxPorSeg: V1 }),
    llamadas: ["Llegas al fijo con rumbo 340°.", "Sobre el fijo: viras a 306°, 30° hacia el lado de la espera, y arrancas el cronómetro.", "1 minuto con rumbo 306°.", "Viras hacia el fijo para tomar el acercamiento, 096°.", "Acercamiento al fijo."],
  },
  paralela: {
    rumbo: 225,
    ruta: tortuga(...desde(225), 225, [{ fijo: FIJO }, { virar: 51 }, { recto: L1, s: 60, crono: true }, { virar: 204 }, { fijo: FIJO }], { r: 45, pxPorSeg: V1 }),
    llamadas: ["Llegas al fijo con rumbo 225°.", "Sobre el fijo: viras al rumbo de alejamiento, 276°.", "1 minuto paralelo al acercamiento, por el lado contrario a la espera.", "Viras a la derecha, hacia el lado de la espera.", "Directo al fijo."],
  },
};

function EsperasAnimado() {
  const [e, setE] = useState<Entrada>("directa");
  const rep = useReproductor(16);
  const { ruta, llamadas } = ENTRADAS[e];
  const p = puntoEnTramos(ruta, rep.t);
  const [fx, fy] = FIJO;
  return (
    <Marco titulo="Las tres entradas a la espera del ejemplo de IVAO (NDB CS, acercamiento 096°, a la izquierda)." pie={`${llamadas[p.i]} Esquema sin viento.`}
      controles={<>
        <Chips etiqueta="Entrada" valor={e} cambiar={(v) => { setE(v); rep.reiniciar(); }} opciones={[["directa", "Directa · llegas con 125°"], ["gota", "Gota · 340°"], ["paralela", "Paralela · 225°"]]} />
        <Controles rep={rep} lectura={`Rumbo ${rumbo3(p.rumbo)}${p.crono !== null ? ` · Cronómetro ${reloj(p.crono)}` : ""}`} />
      </>}>
      <svg viewBox="205 20 455 335" role="img" aria-label={`Animación de la entrada ${e} a la espera`}>
        <path d={`M${fx - L1} ${fy} L${fx} ${fy} A45 45 0 0 0 ${fx} ${fy - 90} L${fx - L1} ${fy - 90} A45 45 0 0 0 ${fx - L1} ${fy} Z`} fill="rgba(232,199,102,.08)" stroke={C.oro} strokeWidth={2} strokeDasharray="7 5" />
        <text x={fx - L1 + 10} y={fy - 100} {...Tt}>lado de la espera</text>
        <text x={fx - L1 - 6} y={fy + 18} {...Tt}>acercamiento 096° →</text>
        <path d={trazo(ruta)} fill="none" stroke={C.tenue} strokeDasharray="3 5" />
        <circle cx={fx} cy={fy} r={7} fill="none" stroke={C.verde} strokeWidth={3} />
        <text x={fx + 12} y={fy + 20} {...T}>CS</text>
        <text x={630} y={30} textAnchor="middle" {...T}>N</text><line x1={630} y1={60} x2={630} y2={36} stroke={C.texto} strokeWidth={2} />
        <Avion x={p.x} y={p.y} rumbo={p.rumbo} />
      </svg>
    </Marco>
  );
}

const DIAGRAMAS: Record<string, ComponentType> = {
  "ils-indicadores": IlsIndicadores,
  "ils-perfil": IlsAnimado,
  "circling-area": CirclingArea,
  "circling-trayectoria": CirclingAnimado,
  "cda-perfil": CdaPerfil,
  nadp: Nadp,
  "ndb-perfil": NdbAnimado,
  "esperas-entradas": EsperasAnimado,
  microrafaga: Microrafaga,
  rvr: Rvr,
  "fly-by": FlyBy,
};

export function DiagramaCp({ id }: { id: string }) {
  const D = DIAGRAMAS[id];
  return D ? <D /> : null;
}
