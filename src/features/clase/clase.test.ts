import { test } from "node:test";
import assert from "node:assert/strict";
import { agregarRastro, ALFABETO, canalClase, generarCodigo, muestraClase, normalizarCodigo, segundosSinDatos } from "./clase.ts";
import type { Muestra } from "../instructor/evaluador.ts";

test("generarCodigo: 6 caracteres del alfabeto sin 0/O/1/I", () => {
  const valores = [0, 0.1, 0.5, 0.99, 0.3, 0.7];
  let i = 0;
  const c = generarCodigo(() => valores[i++]);
  assert.equal(c.length, 6);
  for (const ch of c) assert.ok(ALFABETO.includes(ch));
  assert.equal(c[0], "A");
  assert.equal(c[3], "9");
});

test("normalizarCodigo acepta minúsculas, espacios y guiones; rechaza lo demás", () => {
  assert.equal(normalizarCodigo("k7p-2qx"), "K7P2QX");
  assert.equal(normalizarCodigo(" K7P 2QX "), "K7P2QX");
  assert.equal(normalizarCodigo("K7P2Q"), null);
  assert.equal(normalizarCodigo("K7P2QO"), null);
  assert.equal(normalizarCodigo(""), null);
});

test("canalClase", () => {
  assert.equal(canalClase("K7P2QX"), "clase-K7P2QX");
});

const base: Muestra = {
  t: 10, inclinacion: -18.26, altitud: 6520.4, velocidad: 97.6, rumbo: 273.7, bola: 0.123, agl: 1450.2, peso: 2300,
  enTierra: false, slew: false, tasa: 1, pausa: false, titulo: "Cessna Skyhawk", vs: -301.2, flaps: 0, lat: 20.5, lon: -103.3,
};

test("muestraClase redondea y omite NAV sin frecuencia", () => {
  const c = muestraClase(base, "Juan", "MMGL", 5000);
  assert.deepEqual(c, {
    nombre: "Juan", avion: "Cessna Skyhawk", enviadoMs: 5000, lat: 20.5, lon: -103.3, alt: 6520, vel: 98, rumbo: 274, vs: -301,
    incl: -18.3, bola: 0.12, agl: 1450, flaps: 0, enTierra: false, pausa: false, aeropuerto: "MMGL",
  });
  const n = muestraClase({ ...base, navMhz: 113.7, navObs: 274, navDesde: 1, navDesv: 2.345 }, "Juan", null, 0);
  assert.deepEqual(n.nav, { mhz: 113.7, obs: 274, desde: 1, desv: 2.3 });
});

test("segundosSinDatos", () => {
  assert.equal(segundosSinDatos(null, 5000), null);
  assert.equal(segundosSinDatos(1000, 4500), 3);
  // El reloj de la página se actualiza cada segundo: una muestra recién llegada no da negativo.
  assert.equal(segundosSinDatos(5000, 4200), 0);
});

test("agregarRastro no duplica y recorta", () => {
  let r: [number, number][] = [];
  r = agregarRastro(r, [1, 1], 3);
  r = agregarRastro(r, [1, 1], 3);
  r = agregarRastro(r, null, 3);
  assert.equal(r.length, 1);
  r = agregarRastro(r, [2, 2], 3);
  r = agregarRastro(r, [3, 3], 3);
  r = agregarRastro(r, [4, 4], 3);
  assert.deepEqual(r, [[2, 2], [3, 3], [4, 4]]);
});
