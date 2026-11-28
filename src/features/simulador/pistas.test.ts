import { test } from "node:test";
import assert from "node:assert/strict";
import { aNm } from "../home/navGeo.ts";
import type { AeropuertoSim, PistaSim } from "./datos.ts";
import { aeropuertosCerca, cabeceraActiva, marcasPista, papiBlancas, sueloPistas } from "./pistas.ts";

const NM_FT = 6076.12;
/** Pista recta de `largoFt` con rumbo verdadero `rumbo` centrada en (lat, lon). */
function pista(a: string, b: string, lat: number, lon: number, rumbo: number, largoFt: number, anchoFt: number): PistaSim {
  const r = (rumbo * Math.PI) / 180;
  const medio = largoFt / 2 / NM_FT / 60;
  const dLat = -Math.cos(r) * medio;
  const dLon = (-Math.sin(r) * medio) / Math.cos((lat * Math.PI) / 180);
  return { a, b, latA: lat + dLat, lonA: lon + dLon, latB: lat - dLat, lonB: lon - dLon, anchoFt };
}
const aero = (icao: string, lat: number, lon: number, pistas: PistaSim[], helipuerto = false): AeropuertoSim => ({ icao, nombre: icao, lat, lon, elevFt: 5016, helipuerto, pistas, com: [] });

test("umbral: barras según el ancho, simétricas y fuera de la central", () => {
  for (const [ancho, n] of [[60, 4], [75, 6], [100, 8], [150, 12], [200, 16]]) {
    const u = marcasPista(8000, ancho).filter((m) => m.y === 20 && m.largo === 150);
    assert.equal(u.length, n, `ancho ${ancho}`);
    assert.ok(u.every((m) => Math.abs(m.x) >= 3 && Math.abs(m.x) + m.ancho / 2 <= ancho * 0.45));
    assert.equal(Math.round(u.reduce((s, m) => s + m.x, 0)), 0);
  }
});

test("línea central: empieza en 270 ft y no pasa de media pista", () => {
  const c = marcasPista(6000, 100).filter((m) => m.x === 0 && m.ancho === 3);
  assert.equal(Math.min(...c.map((m) => m.y)), 270);
  assert.ok(c.length > 5);
  assert.ok(c.every((m) => m.y + m.largo <= 3000 && m.largo === 120));
});

test("bordes: dos líneas de 3 ft a media pista", () => {
  const b = marcasPista(6000, 100).filter((m) => m.y === 0);
  assert.deepEqual(b.map((m) => m.x).sort((p, q) => p - q), [-48.5, 48.5]);
  assert.ok(b.every((m) => m.largo === 3000 && m.ancho === 3));
});

test("pista corta sin visada ni zona de contacto; larga con las dos", () => {
  const corta = marcasPista(3500, 75);
  assert.ok(!corta.some((m) => m.y === 1020 || m.y === 500));
  const larga = marcasPista(10000, 150);
  assert.equal(larga.filter((m) => m.y === 1020).length, 2);
  assert.equal(larga.filter((m) => m.largo === 75).length, 18);
  // Una de 5,000 ft: solo caben las de 500, 1,500 y 2,000 (las de 2,500 terminarían pasada la mitad).
  assert.equal(marcasPista(5000, 100).filter((m) => m.largo === 75).length, 14);
});

test("sueloPistas: plano dentro de la pista, null fuera y en pads", () => {
  const gdl = aero("MMGL", 20.52, -103.31, [pista("02", "20", 20.52, -103.31, 20, 10000, 150)]);
  assert.equal(sueloPistas([gdl], 20.52, -103.31), 5016);
  assert.equal(sueloPistas([gdl], 20.52, -103.31 + 0.5 / 60), null);
  // 60 ft fuera del borde (75 + 60 = 135 ft del eje, perpendicular al rumbo 020).
  const fuera = 135 / NM_FT / 60;
  const r = (110 * Math.PI) / 180;
  assert.equal(sueloPistas([gdl], 20.52 + Math.cos(r) * fuera, -103.31 + (Math.sin(r) * fuera) / Math.cos((20.52 * Math.PI) / 180)), null);
  const dentroBorde = 80 / NM_FT / 60;
  assert.equal(sueloPistas([gdl], 20.52 + Math.cos(r) * dentroBorde, -103.31 + (Math.sin(r) * dentroBorde) / Math.cos((20.52 * Math.PI) / 180)), 5016);
  const heli = aero("HELI", 20.6, -103.3, [{ a: "H1", b: "", latA: 20.6, lonA: -103.3, latB: 20.6, lonB: -103.3, anchoFt: 60 }], true);
  assert.equal(sueloPistas([heli], 20.6, -103.3), null);
});

test("aeropuertosCerca: ordenados, a 20 NM o menos, máximo 12", () => {
  const lista = Array.from({ length: 15 }, (_, i) => aero(`A${i}`, 20 + (15 - i) / 60, -103, []));
  const c = aeropuertosCerca(lista, 20, -103);
  assert.equal(c.length, 12);
  assert.equal(c[0].icao, "A14");
  const lejos = aero("LEJOS", 20 + 25 / 60, -103, []);
  assert.deepEqual(aeropuertosCerca([lejos], 20, -103), []);
});

test("cabeceraActiva: la de más viento de frente; sin viento, la pista más larga", () => {
  const a = aero("X", 20, -103, [pista("09", "27", 20, -103, 90, 5000, 100), pista("02", "20", 20, -103, 20, 8000, 150)]);
  const c = cabeceraActiva(a, { dir: 270, kt: 15 })!;
  assert.equal(c.ident, "27");
  assert.ok(Math.abs(c.rumboV - 270) < 2);
  // 100 ft dentro desde la cabecera 27 (el extremo este): 2,400 ft al este del centro.
  const p = aNm(c.lat, c.lon, 20, -103);
  assert.ok(Math.abs(p.x * NM_FT - 2400) < 15 && Math.abs(p.y * NM_FT) < 15);
  const sin = cabeceraActiva(a, { dir: 0, kt: 0 })!;
  assert.ok(sin.ident === "02" || sin.ident === "20");
  const cola = cabeceraActiva(a, { dir: 200, kt: 20 })!;
  assert.equal(cola.ident, "20");
  const heli = aero("H", 20, -103, [{ a: "H1", b: "", latA: 20, lonA: -103, latB: 20, lonB: -103, anchoFt: 60 }], true);
  assert.equal(cabeceraActiva(heli, { dir: 0, kt: 0 }), null);
});

test("PAPI: 2 blancas en 3°, 0 abajo de 2.5°, 4 arriba de 3.5°", () => {
  assert.equal(papiBlancas(3.0), 2);
  assert.equal(papiBlancas(2.0), 0);
  assert.equal(papiBlancas(2.9), 2);
  assert.equal(papiBlancas(3.3), 3);
  assert.equal(papiBlancas(4.0), 4);
});
