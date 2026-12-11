import { useEffect, useMemo, useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import { paisesVisitados, resumen, type Region, type Volados } from "../tours.ts";
import { cargarMapa, type Paises } from "../toursDatos";

const W = 960;
export const MAG = "#f06bb6";

/** Longitud central de un grupo de puntos (sirve aunque crucen el antimeridiano, como Oceanía). */
function centroLon(lons: number[]): number {
  const r = lons.map((l) => (l * Math.PI) / 180);
  return (Math.atan2(r.reduce((s, x) => s + Math.sin(x), 0), r.reduce((s, x) => s + Math.cos(x), 0)) * 180) / Math.PI;
}

export function Mapa({ regiones, volados, region }: { regiones: Region[]; volados: Volados; region?: Region }) {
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
