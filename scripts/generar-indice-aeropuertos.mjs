// Genera public/data/aeropuertos-oaci.json: { OACI: [lat, lon, paisId|null, nombre] } para dar de alta tours propios.
// Uso: node --experimental-strip-types scripts/generar-indice-aeropuertos.mjs <ruta a airports.csv de OurAirports>
// (https://davidmegginson.github.io/ourairports-data/airports.csv; el CSV no se guarda en el repo)
import { readFileSync, writeFileSync } from "node:fs";
import { geoContains } from "d3-geo";
import { feature } from "topojson-client";
import { parsearCsv } from "../src/features/simulador/datos.ts";
import { MANUALES } from "./tours-paradas.mjs";

const csv = process.argv[2];
if (!csv) throw new Error("Falta la ruta de airports.csv");
const topo = JSON.parse(readFileSync("public/data/paises-50m.json", "utf8"));
const paises = feature(topo, topo.objects.countries).features.filter((p) => p.id !== undefined);
const r4 = (x) => Math.round(x * 1e4) / 1e4;
const TIPOS = new Set(["large_airport", "medium_airport", "small_airport", "seaplane_base"]);

// Aeropuertos con código OACI de 4 letras (icao_code, o ident si ya es OACI), agrupados por país.
const porPais = {};
for (const f of parsearCsv(readFileSync(csv, "utf8"))) {
  if (!TIPOS.has(f.type)) continue;
  const icao = [f.icao_code, f.gps_code, f.ident].find((c) => /^[A-Z]{4}$/.test(c)) ?? null;
  const lat = Number(f.latitude_deg), lon = Number(f.longitude_deg);
  if (!icao || !Number.isFinite(lat) || !Number.isFinite(lon)) continue;
  (porPais[f.iso_country] ??= []).push({ icao, lat, lon, nombre: f.name, grande: f.type !== "small_airport" });
}

const out = {};
for (const aps of Object.values(porPais)) {
  // País del mapa por voto de mayoría (los de costa a veces caen fuera del contorno simplificado).
  const votos = {};
  for (const a of [...aps].sort((x, y) => Number(y.grande) - Number(x.grande)).slice(0, 15)) {
    const p = paises.find((x) => geoContains(x, [a.lon, a.lat]));
    if (p) votos[p.id] = (votos[p.id] ?? 0) + 1;
  }
  const paisId = Object.entries(votos).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  for (const a of aps) if (!out[a.icao] || a.grande) out[a.icao] = [r4(a.lat), r4(a.lon), paisId, a.nombre];
}
// Paradas capturadas a mano para los tours fijos (por si OurAirports no las trae).
for (const [icao, a] of Object.entries(MANUALES)) {
  out[icao] ??= [a.lat, a.lon, paises.find((x) => geoContains(x, [a.lon, a.lat]))?.id ?? null, icao];
}
writeFileSync("public/data/aeropuertos-oaci.json", JSON.stringify(out));
console.log(Object.keys(out).length, "aeropuertos");
