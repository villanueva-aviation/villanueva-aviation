import { test } from "node:test";
import assert from "node:assert/strict";
import { demoEscarpado } from "./demoEscarpado.ts";

const demo = demoEscarpado();
const r = demo.resultado;

test("lado 1 con la caída de altitud y lado 2 limpio", () => {
  assert.equal(r.lados[0].ns.altitud, true);
  assert.equal(r.lados[1].ns.altitud, false);
  assert.equal(Math.round(r.lados[0].peor.altitud), -130);
});

test("marcas en orden", () => {
  const { entrada, error, lado2, fin } = demo.marcas;
  assert.ok(entrada < error && error < lado2 && lado2 < fin);
  assert.equal(entrada, r.lados[0].entrada.t);
  assert.equal(error, r.lados[0].fuera.altitud[0].inicio);
  assert.equal(lado2, r.lados[1].entrada.t);
});

test("el instructor avisa en rojo durante el error", () => {
  const { error, lado2 } = demo.marcas;
  assert.ok(demo.eventos.some((e) => e.tipo === "aviso" && e.nivel === "rojo" && e.t >= error && e.t <= lado2));
});

test("eventos ordenados y con texto", () => {
  demo.eventos.forEach((e, i) => {
    assert.ok(e.texto.trim() !== "");
    if (i) assert.ok(e.t >= demo.eventos[i - 1].t);
  });
  assert.ok(demo.eventos.some((e) => e.tipo === "orden"));
});

test("debriefing con algo bien y algo mal", () => {
  assert.ok(demo.debriefing.some((l) => l.tipo === "mal"));
  assert.ok(demo.debriefing.some((l) => l.tipo === "bien"));
});

test("puro", () => {
  assert.equal(JSON.stringify(demoEscarpado()), JSON.stringify(demo));
});
