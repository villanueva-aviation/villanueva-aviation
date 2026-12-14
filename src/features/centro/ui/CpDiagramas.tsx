import { useState, type ComponentType, type ReactNode } from "react";
import { agujasIls, CIRCLING_CAT, type AlturaIls, type LadoIls } from "../cp.ts";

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

function IlsPerfil() {
  const y = (x: number) => 190 - (560 - x) * 0.3;
  return (
    <Marco titulo="El ILS de lado: dónde va cada verificación." pie="Esquema, no a escala. Los valores exactos salen de la carta de cada aproximación.">
      <svg viewBox="0 0 660 230" role="img" aria-label="Perfil de una aproximación ILS">
        <defs><Flecha id="fl-ils" color={C.texto} /></defs>
        <line x1={0} y1={190} x2={660} y2={190} stroke={C.suelo} strokeWidth={2} />
        <rect x={560} y={187} width={80} height={6} fill={C.pista} />
        <line x1={20} y1={y(20)} x2={560} y2={190} stroke={C.verde} strokeDasharray="7 5" />
        <polyline points={`20,100 ${560 - 300},100 560,190`} fill="none" stroke={C.oro} strokeWidth={3} />
        <text x={24} y={124} {...T}>Altitud de intercepción: localizador primero,</text>
        <text x={24} y={140} {...Tt}>llegas por debajo de la senda</text>
        {[[300, "Marcador exterior: verifica la altitud", "velocidad y flaps finales"], [470, "1000 ft: estabilizado", "en configuración de aterrizaje"], [530, "DA: pista o 3 luces → sigues", "si no, frustras"]].map(([x, a, b], i) => (
          <g key={i}>
            <circle cx={x as number} cy={y(x as number)} r={5} fill={C.oro} />
            <line x1={x as number} y1={y(x as number) - 8} x2={x as number} y2={30 + i * 34} stroke={C.linea} />
            <text x={(x as number) - 4} y={22 + i * 34} textAnchor="end" {...T}>{a}</text>
            <text x={(x as number) - 4} y={36 + i * 34} textAnchor="end" {...Tt}>{b}</text>
          </g>
        ))}
        <text x={20} y={215} {...Tt}>verde punteado: senda de planeo (~3°) · dorado: tu trayectoria</text>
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

function CirclingTrayectoria() {
  const [av, setAv] = useState<"a320" | "b737">("a320");
  const t = av === "a320" ? { ab: 30, ds: 25, vel: "velocidad F (~145 kt)", d: 41 } : { ab: 20, ds: 18, vel: "Vref + 15 (~160 kt)", d: 33 };
  const p2 = 300 - t.d;
  const camino = `M620 110 L470 110 L383 200 L${p2} 200 A45 45 0 0 1 ${p2} 110 L312 110`;
  return (
    <Marco titulo="Circling a la pista contraria, visto desde arriba." pie={`${av === "a320" ? "A320" : "B737"}: ${t.vel}; apertura ${t.ab} s; ${t.ds} s desde abeam del umbral (sin viento). Esquema basado en el ejemplo de IVAO; la dirección depende de la carta y los sectores prohibidos.`}
      controles={<Chips etiqueta="Avión" valor={av} cambiar={setAv} opciones={[["a320", "A320"], ["b737", "B737"]]} />}>
      <svg viewBox="0 0 640 260" role="img" aria-label="Trayectoria de un circling">
        <defs><Flecha id="fl-cir" color={C.oro} /></defs>
        <rect x={300} y={104} width={100} height={12} fill={C.pista} />
        <text x={300} y={134} {...Tt}>umbral de aterrizaje</text>
        <path d={camino} fill="none" stroke={C.oro} strokeWidth={3} markerEnd="url(#fl-cir)" />
        <circle cx={470} cy={110} r={5} fill={C.verde} />
        <text x={632} y={96} textAnchor="end" {...T}>MDA o MAPt con la pista a la vista</text>
        <text x={440} y={165} {...T}>Apertura 45° · {t.ab} s</text>
        <text x={300} y={222} {...T}>A favor del viento · 2.2 NM de la pista</text>
        <line x1={300} y1={116} x2={300} y2={200} stroke={C.linea} strokeDasharray="3 4" />
        <text x={306} y={244} {...Tt}>abeam del umbral: cronómetro {t.ds} s</text>
        <text x={p2 - 52} y={160} textAnchor="end" {...T}>Base</text>
        <text x={p2 - 52} y={176} textAnchor="end" {...Tt}>a la mitad: flaps y Vapp</text>
        <text x={130} y={96} {...T}>Final: aquí empiezas a bajar</text>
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

function NdbPerfil() {
  return (
    <Marco titulo="Aproximación NDB sin DME: tiempo, altitud y MDA." pie="Esquema. Verificas la altitud cada 30 s contra la tabla que preparaste; corriges 1° de cabeceo por cada 100 ft. Con DME, verificas cada milla.">
      <svg viewBox="0 0 660 230" role="img" aria-label="Perfil de una aproximación NDB">
        <line x1={0} y1={200} x2={660} y2={200} stroke={C.suelo} strokeWidth={2} />
        <rect x={560} y={197} width={80} height={6} fill={C.pista} />
        <line x1={0} y1={150} x2={560} y2={150} stroke={C.tenue} strokeDasharray="3 5" /><text x={8} y={144} {...Tt}>MDA</text>
        <polyline points="20,50 140,50 360,150 500,150" fill="none" stroke={C.oro} strokeWidth={3} />
        <line x1={360} y1={150} x2={470} y2={200} stroke={C.oro} strokeDasharray="5 5" />
        <text x={380} y={188} {...Tt}>solo con la pista a la vista</text>
        <circle cx={140} cy={50} r={6} fill={C.verde} /><text x={110} y={36} {...T}>NDB: cronómetro y empiezas a bajar</text>
        {[1, 2, 3].map((i) => { const x = 140 + i * 66, yy = 50 + i * 30; return <g key={i}><line x1={x} y1={yy - 8} x2={x} y2={yy + 8} stroke={C.texto} /><text x={x + 4} y={yy - 10} {...Tt}>{`${Math.floor((i * 30) / 60)}:${String((i * 30) % 60).padStart(2, "0")}`}</text></g>; })}
        <circle cx={500} cy={150} r={5} fill={C.azul} /><text x={490} y={172} {...T}>MAPt</text>
        <text x={372} y={140} {...T}>nivelas en la MDA hasta el MAPt</text>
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
        {[290, 330, 370].map((x) => <line key={x} x1={x} y1={64} x2={x} y2={168} stroke={C.azul} strokeWidth={3} markerEnd="url(#fl-mic)" />)}
        <path d="M300 188 Q220 196 120 186" fill="none" stroke={C.oro} strokeWidth={3} markerEnd="url(#fl-mic2)" />
        <path d="M360 188 Q440 196 540 186" fill="none" stroke={C.oro} strokeWidth={3} markerEnd="url(#fl-mic2)" />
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

const DIAGRAMAS: Record<string, ComponentType> = {
  "ils-indicadores": IlsIndicadores,
  "ils-perfil": IlsPerfil,
  "circling-area": CirclingArea,
  "circling-trayectoria": CirclingTrayectoria,
  "cda-perfil": CdaPerfil,
  nadp: Nadp,
  "ndb-perfil": NdbPerfil,
  microrafaga: Microrafaga,
  rvr: Rvr,
  "fly-by": FlyBy,
};

export function DiagramaCp({ id }: { id: string }) {
  const D = DIAGRAMAS[id];
  return D ? <D /> : null;
}
