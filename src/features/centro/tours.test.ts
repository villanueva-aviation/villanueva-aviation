import { test } from "node:test";
import assert from "node:assert/strict";
import { formatoHoras, paisesVisitados, resumen, type Region } from "./tours.ts";

const r: Region = {
  id: "x", nombre: "X", puntos: false,
  paradas: [
    { icao: "AAAA", lugar: "A", paisId: "1", lat: 0, lon: 0 },
    { icao: "BBBB", lugar: "B", paisId: "2", lat: 0, lon: 1 },
    { icao: "CCCC", lugar: "C", paisId: null, lat: 0, lon: 2 },
    { icao: "DDDD", lugar: "D", paisId: "4", lat: 0, lon: 3 },
  ],
  tramos: [
    { id: "x-01", de: "AAAA", a: "BBBB", nm: 60, min: 29, avisos: [] },
    { id: "x-02", de: "BBBB", a: "CCCC", nm: 60, min: 29, avisos: [] },
    { id: "x-03", de: "CCCC", a: "DDDD", nm: 60, min: 29, avisos: ["Corto"] },
  ],
};

test("resumen_cuenta_inicio_y_tramos_volados", () => {
  const s = resumen(r, new Map([["x-01", "2026-12-10"], ["x-03", "2026-12-11"]]));
  assert.equal(s.visitadas, 3);
  assert.equal(s.total, 4);
  assert.equal(s.nm, 120);
  assert.equal(s.min, 58);
  assert.equal(resumen(r, new Map()).visitadas, 1);
});

test("siguiente_es_el_primero_sin_volar", () => {
  assert.equal(resumen(r, new Map([["x-01", "2026-12-10"], ["x-03", "2026-12-11"]])).siguiente?.id, "x-02");
  assert.equal(resumen(r, new Map(r.tramos.map((t) => [t.id, "2026-12-11"]))).siguiente, null);
});

test("paises_visitados_incluye_inicio_solo_si_hay_avance", () => {
  assert.deepEqual([...paisesVisitados([r], new Map())], []);
  assert.deepEqual([...paisesVisitados([r], new Map([["x-02", "2026-12-11"]]))].sort(), ["1"]);
  assert.deepEqual([...paisesVisitados([r], new Map([["x-01", "2026-12-11"]]))].sort(), ["1", "2"]);
});

test("horas_formato", () => {
  assert.equal(formatoHoras(0), "0:00");
  assert.equal(formatoHoras(329), "5:29");
  assert.equal(formatoHoras(2650), "44:10");
});
