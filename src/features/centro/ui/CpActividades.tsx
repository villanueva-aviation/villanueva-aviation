import { useState } from "react";
import { barbaAlAzar, partesBarba, revisarOrden, RUMBOS } from "../cp.ts";

function revolver(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  do {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
  } while (n > 1 && a.every((x, i) => x === i));
  return a;
}

/** Acomodar pasos en orden con ↑ ↓; «Revisar» marca cada posición. Práctica: no cuenta para el avance. */
export function Ordenar({ instruccion, pasos }: { instruccion: string; pasos: string[] }) {
  const [orden, setOrden] = useState(() => revolver(pasos.length));
  const [revisado, setRevisado] = useState<boolean[] | null>(null);
  const mover = (i: number, d: -1 | 1) => {
    const n = [...orden];
    [n[i], n[i + d]] = [n[i + d], n[i]];
    setOrden(n);
    setRevisado(null);
  };
  const bien = revisado?.every(Boolean);
  return (
    <section className="cm-cp-act">
      <small>Ordena los pasos</small>
      <p>{instruccion}</p>
      <ol className="cm-cp-orden">
        {orden.map((p, i) => (
          <li key={p} className={revisado ? (revisado[i] ? "bien" : "mal") : ""}>
            <b>{i + 1}</b>
            <span>{pasos[p]}</span>
            <span className="flechas">
              <button type="button" aria-label="Subir" disabled={i === 0} onClick={() => mover(i, -1)}>↑</button>
              <button type="button" aria-label="Bajar" disabled={i === orden.length - 1} onClick={() => mover(i, 1)}>↓</button>
            </span>
          </li>
        ))}
      </ol>
      <div className="cm-cp-acciones">
        <button type="button" className="cm-btn cm-btn-oro" onClick={() => setRevisado(revisarOrden(orden))}>Revisar</button>
        {revisado && !bien && <button type="button" className="cm-btn" onClick={() => { setOrden(pasos.map((_, i) => i)); setRevisado(pasos.map(() => true)); }}>Ver el orden correcto</button>}
        <span aria-live="polite">{revisado && (bien ? "¡Todo en orden!" : `${revisado.filter(Boolean).length} de ${pasos.length} en su lugar.`)}</span>
      </div>
    </section>
  );
}

/** Dibuja la barba: el asta sale de la estación hacia donde viene el viento y las barbas van en la punta. */
function SvgBarba({ kt, desde }: { kt: number; desde: number }) {
  const rad = (desde * Math.PI) / 180;
  const d = { x: Math.sin(rad), y: -Math.cos(rad) }; // hacia la punta
  const f = { x: -d.y, y: d.x }; // lado de las barbas
  const c = { x: 110, y: 110 };
  const L = 78, paso = 9, largo = 26;
  const punta = { x: c.x + d.x * L, y: c.y + d.y * L };
  const en = (t: number) => ({ x: punta.x - d.x * t, y: punta.y - d.y * t });
  const pt = (p: { x: number; y: number }) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  const { triangulos, largas, cortas } = partesBarba(kt);
  const piezas: React.ReactNode[] = [];
  let t = 0;
  for (let i = 0; i < triangulos; i++) {
    const a = en(t), b = en(t + paso * 1.3);
    const e = { x: a.x + f.x * largo + d.x * 4, y: a.y + f.y * largo + d.y * 4 };
    piezas.push(<polygon key={`t${i}`} points={`${pt(a)} ${pt(e)} ${pt(b)}`} fill="currentColor" />);
    t += paso * 1.5;
  }
  const barba = (k: string, at: number, l: number) => {
    const a = en(at);
    const e = { x: a.x + f.x * l + d.x * l * 0.35, y: a.y + f.y * l + d.y * l * 0.35 };
    piezas.push(<line key={k} x1={a.x} y1={a.y} x2={e.x} y2={e.y} />);
  };
  for (let i = 0; i < largas; i++) { barba(`l${i}`, t, largo); t += paso; }
  if (cortas) barba("c", t === 0 ? paso : t, largo / 2);
  return (
    <svg viewBox="0 0 220 220" width="220" height="220" className="cm-cp-svg-barba" role="img" aria-label="Barba de viento">
      <circle cx={c.x} cy={c.y} r="4" fill="currentColor" />
      <line x1={c.x} y1={c.y} x2={punta.x} y2={punta.y} />
      {piezas}
    </svg>
  );
}

const plural = (n: number, uno: string, varios: string) => (n ? `${n} ${n === 1 ? uno : varios}` : "");
const desglose = (kt: number) => {
  const p = partesBarba(kt);
  return [plural(p.triangulos, "triángulo de 50", "triángulos de 50"), plural(p.largas, "larga de 10", "largas de 10"), plural(p.cortas, "corta de 5", "cortas de 5")].filter(Boolean).join(" + ");
};

/** Práctica infinita de lectura de barbas: velocidad, de dónde viene y temperatura. */
export function LectorBarbas() {
  const [b, setB] = useState(() => barbaAlAzar());
  const [kt, setKt] = useState("");
  const [desde, setDesde] = useState<number | null>(null);
  const [temp, setTemp] = useState<number | null>(null);
  const [revisado, setRevisado] = useState(false);
  const [racha, setRacha] = useState({ bien: 0, total: 0 });
  const ok = { kt: Number(kt) === b.kt, desde: desde === b.desde, temp: temp === b.temp };
  const etiqueta = b.temp > 0 ? `+${b.temp}` : String(-b.temp);
  const revisar = () => {
    setRevisado(true);
    setRacha((r) => ({ bien: r.bien + (ok.kt && ok.desde && ok.temp ? 1 : 0), total: r.total + 1 }));
  };
  const otra = () => { setB(barbaAlAzar()); setKt(""); setDesde(null); setTemp(null); setRevisado(false); };
  const marca = (v: boolean) => (revisado ? (v ? " ✓" : " ✗") : "");
  return (
    <section className="cm-cp-act">
      <small>Lector de barbas · práctica</small>
      <p>Lee la barba como en la carta de vientos en ruta. El número es la temperatura.</p>
      <div className="cm-cp-barbas">
        <div className="cm-cp-carta">
          <SvgBarba kt={b.kt} desde={b.desde} />
          <span className="temp">{etiqueta}</span>
        </div>
        <div className="cm-lista" style={{ gap: 12 }}>
          <label className="cm-cp-campo">Velocidad (kt){marca(ok.kt)}
            <input type="number" inputMode="numeric" min={0} step={5} value={kt} disabled={revisado} onChange={(e) => setKt(e.target.value)} />
          </label>
          <div className="cm-cp-campo">¿De dónde viene?{marca(ok.desde)}
            <div className="cm-cp-chips">
              {RUMBOS.map((r) => (
                <button key={r.grados} type="button" disabled={revisado} aria-pressed={desde === r.grados} className={revisado && r.grados === b.desde ? "bien" : ""} onClick={() => setDesde(r.grados)}>
                  {r.nombre} <small>{String(r.grados).padStart(3, "0")}°</small>
                </button>
              ))}
            </div>
          </div>
          <div className="cm-cp-campo">Temperatura{marca(ok.temp)}
            <div className="cm-cp-chips">
              {[-Math.abs(b.temp), Math.abs(b.temp)].map((v) => (
                <button key={v} type="button" disabled={revisado} aria-pressed={temp === v} className={revisado && v === b.temp ? "bien" : ""} onClick={() => setTemp(v)}>
                  {v > 0 ? `+${v}` : `−${-v}`} °C
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
      {revisado && (
        <p className="cm-cp-explica">
          {b.kt} kt ({desglose(b.kt)}),
          {" "}viene del {RUMBOS.find((r) => r.grados === b.desde)!.nombre.toLowerCase()} ({String(b.desde).padStart(3, "0")}°),
          {" "}{b.temp > 0 ? `+${b.temp} °C (lleva el signo +)` : `−${-b.temp} °C (sin signo es negativa)`}.
        </p>
      )}
      <div className="cm-cp-acciones">
        {revisado
          ? <button type="button" className="cm-btn cm-btn-oro" onClick={otra}>Otra barba</button>
          : <button type="button" className="cm-btn cm-btn-oro" disabled={!kt || desde === null || temp === null} onClick={revisar}>Revisar</button>}
        {racha.total > 0 && <span>{racha.bien} de {racha.total} perfectas</span>}
      </div>
    </section>
  );
}
