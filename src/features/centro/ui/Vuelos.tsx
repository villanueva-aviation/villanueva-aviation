import { resumenPiloto, type DatosAxolojet } from "../axolojet.ts";

/** Erik en Axolojet: se le identifica por su VID de IVAO, no por nombre. */
const MI_VID = "443369";

const nombreMes = (p: string) => {
  const t = new Date(`${p}-15T12:00:00Z`).toLocaleDateString("es-MX", { month: "long", year: "numeric" });
  return t[0].toUpperCase() + t.slice(1);
};
const lugar = (l: number | null, de: number) => (l ? `${l}.º de ${de}` : "—");

/** Tus vuelos en Axolojet (NewSky) y los números de la aerolínea, del resumen público del sitio de Axolojet. */
export function Vuelos({ datos, error }: { datos: DatosAxolojet | null; error: boolean }) {
  if (error) return <div className="cm-aviso" role="alert">Axolojet no respondió. Intenta más tarde; lo demás del Centro sigue igual.</div>;
  if (!datos) return <p className="cm-vacio">Cargando vuelos de Axolojet…</p>;
  const r = resumenPiloto(datos, MI_VID);
  if (!r) return <p className="cm-vacio">No apareces todavía en las tablas de Axolojet.</p>;
  const tarjetas = [
    { nombre: `Tus horas · ${nombreMes(r.mes.periodo)}`, valor: `${r.mes.horas} h`, pie: `${r.mes.vuelos} ${r.mes.vuelos === 1 ? "vuelo" : "vuelos"}` },
    { nombre: "Tu lugar este mes", valor: lugar(r.mes.lugar, r.mes.de), pie: "por horas voladas" },
    { nombre: "Aterrizaje promedio del mes", valor: r.mes.fpm === null ? "—" : `${r.mes.fpm} fpm`, pie: "con toma de contacto registrada" },
    { nombre: "Tu total en Axolojet", valor: `${r.historico.horas} h`, pie: `${r.historico.vuelos} vuelos · ${lugar(r.historico.lugar, r.historico.de)}` },
  ];
  return (
    <div className="cm-lista" style={{ gap: 18 }}>
      <div className="cm-regiones" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
        {tarjetas.map((t) => (
          <div key={t.nombre} className="cm-region">
            <small>{t.nombre}</small>
            <span className="cm-region-num">{t.valor}</span>
            <small>{t.pie}</small>
          </div>
        ))}
      </div>

      {r.destacados.length > 0 && (
        <section className="cm-grupo">
          <h2>Tus récords</h2>
          <div className="cm-lista">
            {r.destacados.map((d) => (
              <div key={d.titulo + d.detalle} className="cm-item" style={{ gridTemplateColumns: "1fr" }}>
                <span><strong>{d.titulo}</strong><br /><small style={{ color: "#9fb0c8" }}>{d.detalle}</small></span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="cm-grupo">
        <h2>Tu historial por mes</h2>
        <div className="cm-lista">
          {r.historial.map((h) => (
            <div key={h.periodo} className="cm-item" style={{ gridTemplateColumns: "1fr auto auto auto", gap: 14 }}>
              <span>{nombreMes(h.periodo)}</span>
              <span>{h.horas} h · {h.vuelos} {h.vuelos === 1 ? "vuelo" : "vuelos"}</span>
              <small style={{ color: "#9fb0c8" }}>{h.fpm === null ? "" : `${h.fpm} fpm`}</small>
              <strong>{lugar(h.lugar, h.de)}</strong>
            </div>
          ))}
        </div>
      </section>

      <section className="cm-grupo">
        <h2>Axolojet</h2>
        <div className="cm-regiones" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
          <div className="cm-region"><small>Este mes</small><span className="cm-region-num">{datos.mes.horas} h</span><small>{datos.mes.vuelos} vuelos · {datos.mes.pilotos} pilotos</small></div>
          <div className="cm-region"><small>Desde el inicio</small><span className="cm-region-num">{datos.total.horas.toLocaleString("es-MX")} h</span><small>{datos.total.vuelos} vuelos · {datos.total.pilotos} pilotos</small></div>
        </div>
        <small style={{ color: "#9fb0c8" }}>Datos de NewSky publicados por axolojetva.com; se actualizan cada 30 minutos.</small>
      </section>
    </div>
  );
}
