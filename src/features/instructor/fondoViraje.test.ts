import assert from "node:assert/strict";
import { test } from "node:test";
import { demoEscarpado } from "./demoEscarpado.ts";
import { capasFondo, indiceCuadro, masCercano, ordenCarga, virajes } from "./fondoViraje.ts";

const v = virajes(demoEscarpado());
const cerca = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.05, `${a} ≈ ${b}`);

test("virajes: cuándo el demo pasa los 20° de inclinación", () => {
  assert.equal(v.inicio, 68.7);
  cerca(v.entra1, 79.9);
  cerca(v.sale1, 111.8);
  cerca(v.entra2, 119.5);
  cerca(v.sale2, 151.4);
  assert.equal(v.fin, 158.7);
});

test("la toma se inclina junto con el demo", () => {
  assert.deepEqual(capasFondo(v.inicio, v), [{ seg: 1, espejo: false, alfa: 1 }]);
  assert.deepEqual(capasFondo(v.entra1, v), [{ seg: 15.5, espejo: false, alfa: 1 }]);
  assert.deepEqual(capasFondo(v.sale1, v), [{ seg: 64, espejo: false, alfa: 1 }]);
  assert.deepEqual(capasFondo(v.entra2, v), [{ seg: 15.5, espejo: true, alfa: 1 }]);
  assert.deepEqual(capasFondo(v.sale2, v), [{ seg: 64, espejo: true, alfa: 1 }]);
  assert.deepEqual(capasFondo(v.fin, v), [{ seg: 86, espejo: true, alfa: 1 }]);
});

test("entre los dos virajes, la toma espejeada aparece sobre la nivelada", () => {
  const medio = (v.sale1 + v.entra2) / 2;
  const [abajo, arriba] = capasFondo(medio, v);
  assert.equal(abajo.espejo, false);
  assert.equal(arriba.espejo, true);
  assert.ok(arriba.alfa > 0 && arriba.alfa < 1);
  assert.ok(abajo.seg > 64 && arriba.seg < 15.5, "ambas tomas niveladas");
});

test("fuera del recorrido se queda en los extremos", () => {
  assert.deepEqual(capasFondo(0, v), capasFondo(v.inicio, v));
  assert.deepEqual(capasFondo(999, v), capasFondo(v.fin, v));
});

test("la toma nunca va hacia atrás al avanzar el demo", () => {
  let antes = capasFondo(v.inicio, v).at(-1)!;
  for (let t = v.inicio; t <= v.fin; t += 0.1) {
    const ahora = capasFondo(t, v).at(-1)!;
    if (ahora.espejo === antes.espejo) assert.ok(ahora.seg >= antes.seg - 1e-9, `t=${t.toFixed(1)}`);
    antes = ahora;
  }
});

test("indiceCuadro redondea y acota", () => {
  assert.equal(indiceCuadro(1), 0);
  assert.equal(indiceCuadro(86), 340);
  assert.equal(indiceCuadro(1.13), 1);
  assert.equal(indiceCuadro(0), 0);
  assert.equal(indiceCuadro(99), 340);
});

test("ordenCarga trae primero 1 de cada 8 y cada cuadro una vez", () => {
  const o = ordenCarga(341);
  assert.deepEqual(o.slice(0, 3), [0, 8, 16]);
  assert.equal(o.length, 341);
  assert.equal(new Set(o).size, 341);
});

test("masCercano", () => {
  const c = [true, false, false, false, true];
  assert.equal(masCercano(c, 0), 0);
  assert.equal(masCercano(c, 1), 0);
  assert.equal(masCercano(c, 3), 4);
  assert.equal(masCercano(c, 2), 0);
  assert.equal(masCercano([false, false], 1), -1);
});
