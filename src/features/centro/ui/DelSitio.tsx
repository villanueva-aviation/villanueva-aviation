import { Link } from "react-router-dom";
import type { Eco } from "../hoy.ts";

const NOMBRE: Record<Eco["tipo"], string> = { reserva: "Reservas por confirmar", sesion: "Sesiones próximas (7 días)", reporte: "Reportes abiertos", vuelos: "Vuelos de práctica", maniobras: "Maniobras del instructor", graduados: "Graduados" };

/** Todo lo del sitio en una lista, agrupado por tipo; cada renglón lleva a donde se resuelve. */
export function DelSitio({ ecos }: { ecos: Eco[] }) {
  if (!ecos.length) return <p className="cm-vacio">Cielo despejado: no hay nada pendiente del sitio.</p>;
  const tipos = [...new Set(ecos.map((e) => e.tipo))];
  return (
    <div className="cm-lista">
      {tipos.map((tipo) => (
        <section key={tipo} className="cm-grupo">
          <h2><span className="cm-punto" style={{ ["--c" as string]: tipo === "sesion" ? "#3fe0a0" : "#f0b24a" }} /> {NOMBRE[tipo]}</h2>
          <div className="cm-lista">
            {ecos.filter((e) => e.tipo === tipo).map((e) => (
              <Link key={e.id} to={e.destino} className="cm-item" style={{ gridTemplateColumns: "1fr auto" }}>
                <span style={{ fontFamily: "ui-monospace, Consolas, monospace", fontSize: 13 }}>{e.etiqueta}</span>
                <span style={{ color: "#e8c766" }}>Abrir →</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
