// Genera public/data/aeropuertos-oaci.json: { OACI: [lat, lon, paisId|null, nombre] } para dar de alta tours propios.
// Uso: node scripts/generar-indice-aeropuertos.mjs   (se corre una vez; el resultado se guarda en el repo)
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";
import { MANUALES } from "./tours-paradas.mjs";

const topo = JSON.parse(readFileSync("public/data/paises-50m.json", "utf8"));
const paises = feature(topo, topo.objects.countries).features.filter((p) => p.id !== undefined);
const r4 = (x) => Math.round(x * 1e4) / 1e4;

const out = {};
for (const f of readdirSync("public/data/sim").filter((x) => /^[A-Z]{2}\.json$/.test(x))) {
  const aps = JSON.parse(readFileSync(`public/data/sim/${f}`, "utf8")).aeropuertos
    .filter((a) => /^[A-Z]{4}$/.test(a.icao) && !a.helipuerto);
  if (!aps.length) continue;
  // País del mapa por voto de mayoría (los de costa a veces caen fuera del contorno simplificado).
  const votos = {};
  for (const a of aps.slice(0, 15)) {
    const p = paises.find((x) => geoContains(x, [a.lon, a.lat]));
    if (p) votos[p.id] = (votos[p.id] ?? 0) + 1;
  }
  const paisId = Object.entries(votos).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  for (const a of aps) out[a.icao] = [r4(a.lat), r4(a.lon), paisId, a.nombre];
}
// Países sin datos en el simulador web (sin VOR): las paradas que se capturaron a mano para los tours fijos.
for (const [icao, a] of Object.entries(MANUALES)) {
  out[icao] ??= [a.lat, a.lon, paises.find((x) => geoContains(x, [a.lon, a.lat]))?.id ?? null, icao];
}
writeFileSync("public/data/aeropuertos-oaci.json", JSON.stringify(out));
console.log(Object.keys(out).length, "aeropuertos");
