// Genera src/features/centro/tours.json: paradas y tramos de cada tour del Centro de mando.
// Uso: node scripts/generar-tours.mjs   (se corre una vez; el resultado se guarda en el repo)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { geoContains, geoDistance, geoInterpolate } from "d3-geo";
import { feature } from "topojson-client";
import { REGIONES, CANADA, MANUALES } from "./tours-paradas.mjs";

const NM_RAD = 3440.065; // radio de la Tierra en nm
const GDL = [-103.3112, 20.5218];
const KT = 470; // crucero aprox. del Citation X; + 21 min de rodaje, ascenso y descenso
const minutos = (nm) => Math.round((nm / KT) * 60 + 21);
const nmEntre = (a, b) => geoDistance([a.lon, a.lat], [b.lon, b.lat]) * NM_RAD;

const topo = JSON.parse(readFileSync("public/data/paises-50m.json", "utf8"));
// Solo figuras con código de país (las disputadas como N. Cyprus o Siachen no tienen y no sirven para pintar sellos).
const paises = feature(topo, topo.objects.countries).features.filter((p) => p.id !== undefined);
// Aeropuertos en la costa que el contorno simplificado deja fuera de su país.
const PAIS_FIJO = { WSSS: "702", LCLK: "196" };
const tierra = feature(topo, topo.objects.land);

const cache = {};
function aeropuerto(cc, icao) {
  if (MANUALES[icao]) return { icao, ...MANUALES[icao] };
  const f = `public/data/sim/${cc}.json`;
  if (!existsSync(f)) throw new Error(`Sin datos para ${cc}`);
  cache[cc] ??= JSON.parse(readFileSync(f, "utf8")).aeropuertos;
  const a = cache[cc].find((x) => x.icao === icao);
  if (!a) throw new Error(`${icao} no está en ${cc}`);
  const pistaFt = Math.max(0, ...a.pistas.map((p) => geoDistance([p.lonA, p.latA], [p.lonB, p.latB]) * NM_RAD * 6076.12));
  return { icao, lat: a.lat, lon: a.lon, pistaFt: Math.round(pistaFt), elevFt: a.elevFt };
}

/** País (id numérico del mapa) que contiene el punto; si cae justo en la costa, el más cercano a 30 nm. */
function paisDe(lon, lat) {
  const dentro = paises.find((p) => geoContains(p, [lon, lat]));
  if (dentro) return String(dentro.id);
  for (const r of [10, 20, 30]) for (let az = 0; az < 360; az += 30) {
    const d = r / NM_RAD, la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180, t = (az * Math.PI) / 180;
    const la2 = Math.asin(Math.sin(la) * Math.cos(d) + Math.cos(la) * Math.sin(d) * Math.cos(t));
    const lo2 = lo + Math.atan2(Math.sin(t) * Math.sin(d) * Math.cos(la), Math.cos(d) - Math.sin(la) * Math.sin(la2));
    const p = paises.find((x) => geoContains(x, [(lo2 * 180) / Math.PI, (la2 * 180) / Math.PI]));
    if (p) return String(p.id);
  }
  return null;
}

/** Tramo continuo más largo sobre el mar, muestreando cada ~20 nm por la ruta ortodrómica. */
function marMaximo(a, b, nm) {
  const n = Math.max(2, Math.ceil(nm / 20)), f = geoInterpolate([a.lon, a.lat], [b.lon, b.lat]);
  let run = 0, max = 0;
  for (let i = 0; i <= n; i++) {
    if (geoContains(tierra, f(i / n))) run = 0; else { run += nm / n; max = Math.max(max, run); }
  }
  return Math.round(max);
}

function avisos(a, b, nm) {
  const out = [];
  if (nm > 2500) out.push(`Más de 2,500 nm: fuera del alcance del Citation X, planea una escala.`);
  const mar = nm >= 1000 ? marMaximo(a, b, nm) : 0;
  if (mar > 1000) out.push(`~${mar.toLocaleString("en-US")} nm sobre el mar: tanques llenos y reservas.`);
  if (nm < 60) out.push("Tramo muy corto: pide 5,000–10,000 ft.");
  if (b.pistaFt && b.pistaFt < 6000) out.push(`Pista de ~${b.pistaFt.toLocaleString("en-US")} ft: revisa desempeño en SimBrief.`);
  if (b.elevFt > 5000) out.push(`Aeropuerto a ${b.elevFt.toLocaleString("en-US")} ft de elevación: revisa desempeño.`);
  return out;
}

/** Vecino más cercano desde la parada más cercana a Guadalajara, mejorado con 2-opt (ruta abierta). */
function ordenar(ps) {
  const casa = { lon: GDL[0], lat: GDL[1] };
  const resto = [...ps];
  resto.sort((x, y) => nmEntre(x, casa) - nmEntre(y, casa));
  const ruta = [resto.shift()];
  while (resto.length) {
    const u = ruta.at(-1);
    resto.sort((x, y) => nmEntre(u, x) - nmEntre(u, y));
    ruta.push(resto.shift());
  }
  const d = (i, j) => nmEntre(ruta[i], ruta[j]);
  for (let mejoro = true; mejoro; ) {
    mejoro = false;
    for (let i = 1; i < ruta.length - 1; i++)
      for (let k = i + 1; k < ruta.length; k++) {
        const antes = d(i - 1, i) + (k + 1 < ruta.length ? d(k, k + 1) : 0);
        const despues = d(i - 1, k) + (k + 1 < ruta.length ? d(i, k + 1) : 0);
        if (despues < antes - 0.01) { ruta.splice(i, k - i + 1, ...ruta.slice(i, k + 1).reverse()); mejoro = true; }
      }
  }
  return ruta;
}

function tramos(id, ruta) {
  return ruta.slice(1).map((b, i) => {
    const a = ruta[i], nm = Math.round(nmEntre(a, b));
    return { id: `${id}-${String(i + 1).padStart(2, "0")}`, de: a.icao, a: b.icao, nm, min: minutos(nm), avisos: avisos(a, b, nm) };
  });
}

// EE. UU.: se conserva la ruta del tour que Erik ya empezó (49 tramos, sus distancias y avisos).
const EEUU = `KLAX|Los Ángeles|California|33.943|-118.408
KLAS|Las Vegas|Nevada|36.083|-115.152
KPHX|Phoenix|Arizona|33.435|-112.006
KABQ|Albuquerque|Nuevo México|35.04|-106.609
KDEN|Denver|Colorado|39.86|-104.674
KICT|Wichita|Kansas|37.65|-97.429
KOKC|Oklahoma City|Oklahoma|35.393|-97.598
KIAH|Houston|Texas|29.984|-95.341
KLIT|Little Rock|Arkansas|34.729|-92.224
KJAN|Jackson|Misisipi|32.311|-90.076
KMSY|Nueva Orleans|Luisiana|29.993|-90.265
KMCO|Orlando|Florida|28.429|-81.309
KCHS|Charleston|Carolina del Sur|32.896|-80.038
KCLT|Charlotte|Carolina del Norte|35.214|-80.943
KATL|Atlanta|Georgia|33.637|-84.428
KBHM|Birmingham|Alabama|33.563|-86.751
KBNA|Nashville|Tennessee|36.124|-86.678
KSDF|Louisville|Kentucky|38.171|-85.735
KIND|Indianápolis|Indiana|39.717|-86.294
KCRW|Charleston|Virginia Occidental|38.373|-81.593
KIAD|Washington Dulles|Virginia|38.944|-77.456
KBWI|Baltimore|Maryland|39.175|-76.668
KILG|Wilmington|Delaware|39.679|-75.606
KPHL|Filadelfia|Pensilvania|39.872|-75.241
KEWR|Newark|Nueva Jersey|40.689|-74.171
KJFK|Nueva York JFK|Nueva York|40.639|-73.779
KBDL|Hartford|Connecticut|41.939|-72.688
KPVD|Providence|Rhode Island|41.725|-71.426
KBOS|Boston|Massachusetts|42.362|-71.008
KMHT|Manchester|Nuevo Hampshire|42.933|-71.436
KPWM|Portland|Maine|43.646|-70.309
KBTV|Burlington|Vermont|44.472|-73.153
KCLE|Cleveland|Ohio|41.412|-81.85
KDTW|Detroit|Míchigan|42.214|-83.354
KMKE|Milwaukee|Wisconsin|42.947|-87.897
KORD|Chicago|Illinois|41.979|-87.905
KSTL|San Luis|Misuri|38.749|-90.37
KDSM|Des Moines|Iowa|41.534|-93.657
KOMA|Omaha|Nebraska|41.303|-95.894
KFSD|Sioux Falls|Dakota del Sur|43.585|-96.741
KMSP|Minneapolis|Minnesota|44.88|-93.222
KFAR|Fargo|Dakota del Norte|46.921|-96.816
KBZN|Bozeman|Montana|45.779|-111.154
KJAC|Jackson Hole|Wyoming|43.607|-110.738
KSLC|Salt Lake City|Utah|40.789|-111.98
KBOI|Boise|Idaho|43.564|-116.223
KPDX|Portland|Oregón|45.589|-122.598
KSEA|Seattle|Washington|47.448|-122.31
PANC|Anchorage|Alaska|61.179|-149.993
PHNL|Honolulu|Hawái|21.318|-157.926`.split("\n").map((l) => { const [icao, ciudad, estado, lat, lon] = l.split("|"); return { icao, lugar: `${estado} · ${ciudad}`, lat: +lat, lon: +lon }; });
const NM_EEUU = [205, 222, 285, 304, 364, 136, 344, 326, 181, 139, 478, 276, 146, 197, 116, 154, 131, 96, 234, 197, 39, 58, 20, 69, 18, 92, 58, 43, 39, 65, 132, 424, 83, 206, 58, 224, 225, 102, 142, 170, 194, 597, 132, 178, 252, 298, 112, 1256, 2416];
const AVISOS_EEUU = { 25: ["Tramo muy corto: pide 5,000–10,000 ft."], 43: ["Pista de ~6,300 ft a 6,451 ft de elevación: revisa desempeño en SimBrief."], 49: ["~2,400 nm sobre el mar: tanques llenos y reservas."] };

const salida = { regiones: [] };
salida.regiones.push({
  id: "eeuu", nombre: "EE. UU.", puntos: true,
  paradas: EEUU.map((p) => ({ icao: p.icao, lugar: p.lugar, paisId: "840", lat: p.lat, lon: p.lon })),
  tramos: NM_EEUU.map((nm, i) => ({ id: `eeuu-${String(i + 1).padStart(2, "0")}`, de: EEUU[i].icao, a: EEUU[i + 1].icao, nm, min: minutos(nm), avisos: AVISOS_EEUU[i + 1] ?? [] })),
});
const canada = ordenar(CANADA.map(([, prov, icao]) => ({ ...aeropuerto("CA", icao), lugar: prov })));
salida.regiones.push({ id: "canada", nombre: "Canadá", puntos: true, paradas: canada.map((p) => ({ icao: p.icao, lugar: p.lugar, paisId: "124", lat: p.lat, lon: p.lon })), tramos: tramos("canada", canada) });
for (const r of REGIONES) {
  const ruta = ordenar(r.paradas.map(([cc, pais, icao]) => { const a = aeropuerto(cc, icao); return { ...a, lugar: pais, paisId: PAIS_FIJO[icao] ?? paisDe(a.lon, a.lat) }; }));
  salida.regiones.push({ id: r.id, nombre: r.nombre, puntos: false, paradas: ruta.map((p) => ({ icao: p.icao, lugar: p.lugar, paisId: p.paisId, lat: p.lat, lon: p.lon })), tramos: tramos(r.id, ruta) });
}
writeFileSync("src/features/centro/tours.json", JSON.stringify(salida));
for (const r of salida.regiones) {
  const nm = r.tramos.reduce((s, t) => s + t.nm, 0);
  console.log(`${r.nombre}: ${r.paradas.length} paradas, ${nm.toLocaleString("en-US")} nm, ${r.tramos.filter((t) => t.avisos.length).length} con avisos, sin país en mapa: ${r.paradas.filter((p) => !p.paisId).map((p) => p.icao).join(" ") || "—"}`);
}
