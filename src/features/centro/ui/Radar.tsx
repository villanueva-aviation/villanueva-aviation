import { Link } from "react-router-dom";
import { acomodar, type Eco } from "../hoy.ts";

/** Lo del sitio como ecos: ámbar pide atención, verde es una sesión próxima. Cada eco lleva a su página. */
export function Radar({ ecos }: { ecos: Eco[] }) {
  return (
    <div className="cm-radar" aria-label="Radar del sitio">
      <div className="cm-barrido" aria-hidden="true" />
      {ecos.length === 0 && <div className="cm-radar-vacio">Cielo despejado: nada pendiente del sitio</div>}
      {acomodar(ecos).map((e) => (
        <Link key={e.id} to={e.destino} className={`cm-eco ${e.tono}`} style={{ ["--x" as string]: e.x, top: `${e.y * 100}%` }}>
          <i aria-hidden="true" />
          <span>{e.etiqueta}</span>
        </Link>
      ))}
      <div className="cm-radar-pie">ámbar = pide atención · toca un eco</div>
    </div>
  );
}
