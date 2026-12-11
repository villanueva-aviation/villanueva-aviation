import { useMemo, useState } from "react";
import { mesAnterior, mesMexico, porOrigen, publicaciones, resumenMes, type Registro, type Resumen } from "../comoVa.ts";
import type { Tarea } from "../hoy.ts";
import type { Pago } from "../personas.ts";

const nombreMes = (mes: string) => {
  const t = new Date(`${mes}-15T12:00:00Z`).toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  return t[0].toUpperCase() + t.slice(1);
};
const siguiente = (mes: string) => {
  const [a, m] = mes.split("-").map(Number);
  return m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, "0")}`;
};

const TARJETAS: { id: keyof Resumen; nombre: string; usd?: boolean }[] = [
  { id: "cuentas", nombre: "Cuentas nuevas" },
  { id: "diagnosticos", nombre: "Diagnósticos pedidos" },
  { id: "compras", nombre: "Compras del Exclusivo" },
  { id: "sesiones", nombre: "Sesiones pagadas" },
  { id: "ingresos", nombre: "Ingresos", usd: true },
];

/** Números del mes del sitio, de dónde llegó la gente y qué trajo cada publicación. */
export function ComoVa({ tareas, reservas, pagos, registros, sinMigracion }: {
  tareas: Tarea[];
  reservas: { tema: string | null; created_at: string }[];
  pagos: Pago[];
  registros: Registro[] | null;
  sinMigracion: boolean;
}) {
  const actual = mesMexico(new Date().toISOString());
  const [mes, setMes] = useState(actual);
  const [abierto, setAbierto] = useState<string | null>(null);
  const regs = useMemo(() => registros ?? [], [registros]);
  const este = useMemo(() => resumenMes({ registros: regs, reservas, pagos }, mes), [regs, reservas, pagos, mes]);
  const antes = useMemo(() => resumenMes({ registros: regs, reservas, pagos }, mesAnterior(mes)), [regs, reservas, pagos, mes]);
  const origenes = useMemo(() => porOrigen(regs, mes), [regs, mes]);
  const pubs = useMemo(() => publicaciones(tareas, regs, mes), [tareas, regs, mes]);
  const sinCuentas = sinMigracion || registros === null;

  return (
    <div className="cm-lista" style={{ gap: 18 }}>
      <div className="cm-fila" style={{ alignItems: "center" }}>
        <button type="button" className="cm-btn" aria-label="Mes anterior" onClick={() => setMes(mesAnterior(mes))}>←</button>
        <strong style={{ minWidth: 150, textAlign: "center" }}>{nombreMes(mes)}</strong>
        <button type="button" className="cm-btn" aria-label="Mes siguiente" disabled={mes >= actual} onClick={() => setMes(siguiente(mes))}>→</button>
        {mes !== actual && <button type="button" className="cm-btn" onClick={() => setMes(actual)}>Este mes</button>}
      </div>
      {sinMigracion && <div className="cm-aviso">Falta correr la migración 0029 en Supabase → SQL Editor: sin ella no se pueden contar las cuentas nuevas por origen.</div>}

      <div className="cm-regiones" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
        {TARJETAS.map((c) => {
          const sinDato = c.id === "cuentas" && sinCuentas;
          const dif = este[c.id] - antes[c.id];
          return (
            <div key={c.id} className="cm-region">
              <small>{c.nombre}</small>
              <span className="cm-region-num">{sinDato ? "—" : c.usd ? `$${este[c.id].toLocaleString("es-MX")}` : este[c.id]}{c.usd && !sinDato && <small> USD</small>}</span>
              <small style={{ color: dif > 0 ? "#3fe0a0" : dif < 0 ? "#ff8f80" : undefined }}>
                {sinDato ? "sin datos" : dif === 0 ? "igual que el mes anterior" : `${dif > 0 ? "▲" : "▼"} ${Math.abs(Math.round(dif * 100) / 100)} vs. mes anterior`}
              </small>
            </div>
          );
        })}
      </div>

      <section className="cm-grupo">
        <h2>De dónde llegaron</h2>
        {sinCuentas ? <p className="cm-vacio">Sin datos de cuentas nuevas.</p> : !origenes.length ? <p className="cm-vacio">No hubo cuentas nuevas este mes.</p> : (
          <div className="cm-lista">
            {origenes.map((o) => {
              const clave = o.base ?? "(sin)";
              const ver = abierto === clave && o.redes.length > 1;
              return (
                <div key={clave} className="cm-lista" style={{ gap: 4 }}>
                  <button type="button" className="cm-item" style={{ gridTemplateColumns: "1fr auto", textAlign: "left", color: "inherit" }}
                    aria-expanded={o.redes.length > 1 ? ver : undefined} onClick={() => setAbierto(ver ? null : clave)}>
                    <span style={{ fontFamily: o.base ? "ui-monospace, Consolas, monospace" : undefined }}>{o.base ?? "Sin origen"}{o.redes.length > 1 && <small style={{ color: "#9fb0c8" }}> · {o.redes.length} redes {ver ? "▴" : "▾"}</small>}</span>
                    <strong>{o.total}</strong>
                  </button>
                  {ver && o.redes.map((r) => (
                    <div key={r.ref} className="cm-item" style={{ gridTemplateColumns: "1fr auto", marginLeft: 18, background: "transparent" }}>
                      <span style={{ fontFamily: "ui-monospace, Consolas, monospace", fontSize: 13 }}>{r.ref}</span><span>{r.cuentas}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="cm-grupo">
        <h2>Publicaciones del mes</h2>
        {!pubs.length ? <p className="cm-vacio">Ninguna tarea de Redes palomeada este mes.</p> : (
          <div className="cm-lista">
            {pubs.map((p) => (
              <div key={p.id} className="cm-item" style={{ gridTemplateColumns: "auto 1fr auto" }}>
                <small style={{ color: "#9fb0c8" }}>{new Date(`${p.fecha}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}</small>
                <span>{p.titulo}{p.ref && <small style={{ color: "#9fb0c8", fontFamily: "ui-monospace, Consolas, monospace" }}> · {p.ref}</small>}</span>
                <span>{p.cuentas === null ? <small style={{ color: "#9fb0c8" }}>sin ref</small> : sinCuentas ? "—" : `${p.cuentas} ${p.cuentas === 1 ? "cuenta" : "cuentas"}`}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
