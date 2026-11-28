// Pistas del simulador web (puro): marcas de una cabecera, suelo plano dentro de cada pista, aeropuertos cerca,
// cabecera activa con el viento y luces PAPI. Pies y grados verdaderos.
import { aNm, difAngulo, rumbo } from "../home/navGeo.ts";
import type { AeropuertoSim, PistaSim } from "./datos.ts";
import type { Viento } from "./modelo.ts";

const NM_FT = 6076.12;
const RAD = Math.PI / 180;

/** Rectángulo de pintura: `y` = desde la cabecera hacia dentro donde empieza; `x` = centro, + a la derecha. */
export type Marca = { x: number; y: number; largo: number; ancho: number };

/** Dónde va el número de la pista (pies desde la cabecera) y su alto. */
export const NUMERO = { y: 190, alto: 60 };

export const anchoDe = (p: PistaSim): number => (p.anchoFt > 0 ? p.anchoFt : 75);
/** Helipuertos («H1») y pistas sin otra cabecera. */
export const esPad = (p: PistaSim): boolean => /^H/i.test(p.a) || !p.b;

const barrasUmbral = (ancho: number) => (ancho >= 200 ? 16 : ancho >= 150 ? 12 : ancho >= 100 ? 8 : ancho >= 75 ? 6 : 4);
const ZONA_CONTACTO: [number, number][] = [[500, 3], [1500, 2], [2000, 2], [2500, 1], [3000, 1]];

/** Marcas de una cabecera (FAA simplificadas); la otra cabecera usa la misma lista girada 180°. */
export function marcasPista(largoFt: number, anchoFt: number): Marca[] {
  const medio = largoFt / 2;
  const m: Marca[] = [];
  const par = (x: number, y: number, largo: number, ancho: number) => m.push({ x, y, largo, ancho }, { x: -x, y, largo, ancho });

  // Umbral: n barras, la mitad a cada lado, dentro del 88 % del ancho.
  const lado = barrasUmbral(anchoFt) / 2;
  const x0 = 3 + 5.75 / 2;
  const xN = anchoFt * 0.44 - 5.75 / 2;
  for (let i = 0; i < lado; i++) par(lado === 1 ? x0 : x0 + ((xN - x0) * i) / (lado - 1), 20, 150, 5.75);

  for (let y = 270; y + 120 <= medio; y += 200) m.push({ x: 0, y, largo: 120, ancho: 3 });
  par(anchoFt / 2 - 1.5, 0, medio, 3);

  if (largoFt >= 4000) par(anchoFt * 0.15 + 10, 1020, 150, 20);
  if (largoFt >= 5000)
    for (const [y, n] of ZONA_CONTACTO) {
      if (y + 75 > medio) continue;
      for (let k = 0; k < n; k++) par(anchoFt * 0.15 + 3 + k * 11, y, 75, 6);
    }
  return m;
}

/** Elevación del aeropuerto si el punto cae en una pista (medio ancho + 10 ft, 100 ft más allá de las cabeceras). */
export function sueloPistas(lista: AeropuertoSim[], lat: number, lon: number): number | null {
  for (const a of lista)
    for (const p of a.pistas) {
      if (esPad(p)) continue;
      const b = aNm(p.latB, p.lonB, p.latA, p.lonA);
      const q = aNm(lat, lon, p.latA, p.lonA);
      const largo = Math.hypot(b.x, b.y);
      if (!largo) continue;
      const ux = b.x / largo;
      const uy = b.y / largo;
      const along = (q.x * ux + q.y * uy) * NM_FT;
      const across = Math.abs(q.x * uy - q.y * ux) * NM_FT;
      if (along >= -100 && along <= largo * NM_FT + 100 && across <= anchoDe(p) / 2 + 10) return a.elevFt;
    }
  return null;
}

export function aeropuertosCerca(lista: AeropuertoSim[], lat: number, lon: number, maxNm = 20, max = 12): AeropuertoSim[] {
  return lista
    .map((a) => {
      const p = aNm(a.lat, a.lon, lat, lon);
      return { a, d: Math.hypot(p.x, p.y) };
    })
    .filter((x) => x.d <= maxNm)
    .sort((x, y) => x.d - y.d)
    .slice(0, max)
    .map((x) => x.a);
}

/** La cabecera más de frente al viento (sin viento, la de la pista más larga), 100 ft dentro de la pista. */
export function cabeceraActiva(a: AeropuertoSim, viento: Viento): { ident: string; lat: number; lon: number; rumboV: number } | null {
  let mejor: { ident: string; lat: number; lon: number; rumboV: number; puntos: number } | null = null;
  for (const p of a.pistas) {
    if (esPad(p)) continue;
    const b = aNm(p.latB, p.lonB, p.latA, p.lonA);
    const largo = Math.hypot(b.x, b.y);
    const ab = rumbo({ x: 0, y: 0 }, b);
    for (const [ident, lat, lon, rumboV] of [[p.a, p.latA, p.lonA, ab], [p.b, p.latB, p.lonB, (ab + 180) % 360]] as const) {
      // Viento de frente primero; el largo desempata (y decide solo sin viento).
      const puntos = viento.kt > 0 ? Math.cos(difAngulo(rumboV, viento.dir) * RAD) * viento.kt * 1000 + largo : largo;
      if (!mejor || puntos > mejor.puntos + 1e-9) mejor = { ident, lat, lon, rumboV, puntos };
    }
  }
  if (!mejor) return null;
  const d = 100 / NM_FT / 60;
  const h = mejor.rumboV * RAD;
  return { ident: mejor.ident, lat: mejor.lat + d * Math.cos(h), lon: mejor.lon + (d * Math.sin(h)) / Math.cos(mejor.lat * RAD), rumboV: mejor.rumboV };
}

/** Cuántas de las 4 luces PAPI se ven blancas desde un ángulo de planeo dado. */
export const papiBlancas = (anguloGrados: number): number => [2.5, 2.83, 3.17, 3.5].filter((s) => anguloGrados > s).length;
