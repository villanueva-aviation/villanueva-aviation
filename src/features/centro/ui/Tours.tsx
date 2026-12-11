import { useEffect, useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import { formatoHoras, paisesVisitados, resumen, type Region, type Volados } from "../tours.ts";

type Paises = Topology<{ countries: GeometryCollection<{ name: string }> }>;
let mapaBase: Promise<Paises | null> | null = null;
const cargarMapa = () => (mapaBase ??= fetch("/data/paises-50m.json").then((r) => r.json() as Promise<Paises>).catch(() => null));

const W = 960;
const MAG = "#f06bb6";

/** Longitud central de un grupo de puntos (sirve aunque crucen el antimeridiano, como Oceanía). */
function centroLon(lons: number[]): number {
  const r = lons.map((l) => (l * Math.PI) / 180);
  return (Math.atan2(r.reduce((s, x) => s + Math.sin(x), 0), r.reduce((s, x) => s + Math.cos(x), 0)) * 180) / Math.PI;
}

function Mapa({ regiones, volados, region }: { regiones: Region[]; volados: Volados; region?: Region }) {
  const [paises, setPaises] = useState<Paises | null>(null);
  useEffect(() => { let vivo = true; cargarMapa().then((p) => vivo && setPaises(p)); return () => { vivo = false; }; }, []);
  const H = region ? 520 : 480;

  const dibujo = useMemo(() => {
    const pts = region ? region.paradas.map((p) => [p.lon, p.lat] as [number, number]) : [];
    const proy = geoNaturalEarth1();
    if (region) proy.rotate([-centroLon(pts.map((p) => p[0])), 0]).fitExtent([[36, 36], [W - 36, H - 36]], { type: "MultiPoint", coordinates: pts });
    else proy.rotate([-10, 0]).fitExtent([[6, 6], [W - 6, H - 6]], { type: "Sphere" });
    const camino = geoPath(proy);
    // EE. UU. y Canadá van por estado/provincia: no se pinta el país entero, sus paradas salen como punto.
    const sellados = paisesVisitados((region ? [region] : regiones).filter((r) => !r.puntos), volados);
    const base = paises && {
      paises: feature(paises, paises.objects.countries).features.map((f) => ({
        d: camino(f) ?? "", sello: !!f.id && sellados.has(String(f.id)), nombre: f.properties.name,
      })),
      fronteras: camino(mesh(paises, paises.objects.countries, (a, b) => a !== b)) ?? "",
    };
    // Paradas visitadas como punto: EE. UU. y Canadá (van por estado/provincia) y los países sin figura en el mapa.
    const rs = region ? [region] : regiones;
    const visitada = (r: Region, i: number) => (i === 0 ? r.tramos.some((t) => volados.has(t.id)) : volados.has(r.tramos[i - 1].id));
    const puntos = rs.flatMap((r) => r.paradas.map((p, i) => ({ p, r, ok: visitada(r, i) })))
      .filter((x) => region || (x.ok && (x.r.puntos || !x.p.paisId)))
      .map((x) => ({ ...x, xy: proy([x.p.lon, x.p.lat]) }));
    const lineas = region
      ? region.tramos.map((t) => {
          const a = region.paradas.find((p) => p.icao === t.de)!, b = region.paradas.find((p) => p.icao === t.a)!;
          return { id: t.id, ok: volados.has(t.id), d: camino({ type: "LineString", coordinates: [[a.lon, a.lat], [b.lon, b.lat]] }) ?? "" };
        })
      : [];
    const sig = region && resumen(region, volados).siguiente;
    const destino = sig && region!.paradas.find((p) => p.icao === sig.a);
    return { base, puntos, lineas, meta: destino ? { xy: proy([destino.lon, destino.lat]), icao: destino.icao } : null, esfera: camino({ type: "Sphere" }) ?? "" };
  }, [paises, regiones, volados, region, H]);

  return (
    <svg className="cm-mapa" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={region ? `Ruta del tour ${region.nombre}` : "Mapa del mundo con los países visitados"}>
      {!region && <path d={dibujo.esfera} fill="#081426" stroke="#1c3350" />}
      {dibujo.base?.paises.map((p, i) => (
        <path key={i} d={p.d} fill={p.sello ? MAG : "#10243d"} fillOpacity={p.sello ? 0.6 : 1}><title>{p.nombre}</title></path>
      ))}
      {dibujo.base && <path d={dibujo.base.fronteras} fill="none" stroke="#1c3350" strokeWidth={0.6} />}
      {dibujo.lineas.map((l) => (
        <path key={l.id} d={l.d} fill="none" stroke={l.ok ? MAG : "#7fb8ff"} strokeWidth={l.ok ? 2.6 : 1.4} strokeDasharray={l.ok ? undefined : "5 4"} strokeLinecap="round" opacity={l.ok ? 1 : 0.75} />
      ))}
      {dibujo.puntos.map(({ p, ok, xy }) => xy && (
        <circle key={`${p.icao}`} cx={xy[0]} cy={xy[1]} r={region ? 4.5 : 3.5} fill={ok ? MAG : "#0a1a2e"} stroke={ok ? MAG : "#7fb8ff"} strokeWidth={1.5}>
          <title>{`${p.icao} · ${p.lugar}`}</title>
        </circle>
      ))}
      {dibujo.meta?.xy && (
        <g className="cm-meta">
          <circle cx={dibujo.meta.xy[0]} cy={dibujo.meta.xy[1]} r={11} fill="none" stroke={MAG} strokeWidth={2} />
          <text x={dibujo.meta.xy[0] + 15} y={dibujo.meta.xy[1] + 5}>{dibujo.meta.icao}</text>
        </g>
      )}
    </svg>
  );
}

const lugarDe = (r: Region, icao: string) => r.paradas.find((p) => p.icao === icao)?.lugar ?? icao;

export interface ToursProps {
  regiones: Region[];
  volados: Volados;
  activo: string | null;
  abierta: string | null;
  onAbrir: (id: string | null) => void;
  onMarcar: (tramoId: string, volado: boolean) => void;
  onActivar: (id: string) => void;
  sinMigracion: boolean;
}

export function Tours({ regiones, volados, activo, abierta, onAbrir, onMarcar, onActivar, sinMigracion }: ToursProps) {
  const region = regiones.find((r) => r.id === abierta);
  const aviso = sinMigracion && <div className="cm-aviso">Falta correr la migración 0028 (<code>centro_tours</code>) en Supabase → SQL Editor. Puedes ver las rutas, pero no marcar tramos.</div>;

  if (!region) {
    const sellos = paisesVisitados(regiones, volados).size;
    return (
      <div className="cm-tours">
        {aviso}
        <div className="cm-pasaporte">
          <Mapa regiones={regiones} volados={volados} />
          <p>{sellos === 1 ? "1 país sellado" : `${sellos} países sellados`} · {regiones.length} tours</p>
        </div>
        <div className="cm-regiones">
          {regiones.map((r) => {
            const s = resumen(r, volados);
            return (
              <button key={r.id} type="button" className={`cm-region ${r.id === activo ? "activa" : ""}`} onClick={() => onAbrir(r.id)}>
                <span className="cm-region-tit"><b>{r.nombre}</b>{r.id === activo && <em>Activo</em>}</span>
                <span className="cm-region-num">{s.visitadas}/{s.total} <small>paradas</small></span>
                <span className="cm-barra"><i style={{ width: `${(s.visitadas / s.total) * 100}%` }} /></span>
                <small>{s.siguiente ? `Siguiente: ${s.siguiente.de} → ${s.siguiente.a}` : "¡Tour completo!"}</small>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const s = resumen(region, volados);
  return (
    <div className="cm-tours">
      {aviso}
      <div className="cm-tour-cab">
        <button type="button" className="cm-btn" onClick={() => onAbrir(null)}>← Todos los tours</button>
        <h2>{region.nombre}</h2>
        {region.id === activo
          ? <span className="cm-etapa">Tour activo</span>
          : <button type="button" className="cm-btn cm-btn-oro" disabled={sinMigracion} onClick={() => onActivar(region.id)}>Hacer tour activo</button>}
      </div>
      <div className="cm-tour-datos">
        <div><b>{s.visitadas}/{s.total}</b><small>paradas</small></div>
        <div><b>{s.nm.toLocaleString("es-MX")}</b><small>nm volados</small></div>
        <div><b>{formatoHoras(s.min)}</b><small>horas aprox.</small></div>
      </div>
      <Mapa regiones={regiones} volados={volados} region={region} />
      <div className="cm-siguiente">
        {s.siguiente ? (
          <>Siguiente tramo: <b>{s.siguiente.de} → {s.siguiente.a}</b> · {lugarDe(region, s.siguiente.a)} · {s.siguiente.nm.toLocaleString("es-MX")} nm · {formatoHoras(s.siguiente.min)}
            {s.siguiente.avisos.map((a) => <span key={a} className="cm-tramo-aviso">{a}</span>)}</>
        ) : <b>¡Tour completo!</b>}
      </div>
      <ol className="cm-tramos">
        {region.tramos.map((t, i) => {
          const fecha = volados.get(t.id);
          return (
            <li key={t.id} className={fecha ? "hecho" : ""}>
              <input type="checkbox" id={`tr-${t.id}`} checked={!!fecha} disabled={sinMigracion} onChange={(e) => onMarcar(t.id, e.target.checked)} aria-label={`Marcar ${lugarDe(region, t.a)} como volado`} />
              <label htmlFor={`tr-${t.id}`}>
                <b>{i + 1}. {lugarDe(region, t.a)}</b>
                <small><code>{t.de} → {t.a}</code>{fecha && ` · volado el ${fecha}`}</small>
                {t.avisos.map((a) => <span key={a} className="cm-tramo-aviso">{a}</span>)}
              </label>
              <span className="cm-tramo-num"><b>{t.nm.toLocaleString("es-MX")} nm</b>{formatoHoras(t.min)}</span>
            </li>
          );
        })}
      </ol>
      <p className="cm-vacio">Distancias en línea recta entre aeropuertos; el tiempo supone unos 470 kt más rodaje. Tu plan real de SimBrief será un poco más largo.</p>
    </div>
  );
}
