import { test } from "node:test";
import assert from "node:assert/strict";
import { demoEscarpado, type EventoDemo } from "./demoEscarpado.ts";
import { capitulos, eventoNuevo, eventoVigente, momento, muestraEn, trayectoria } from "./historia.ts";

const demo = demoEscarpado();
const caps = capitulos(demo);

test("seis capítulos contiguos y en orden", () => {
  assert.deepEqual(caps.map((c) => c.id), ["zona", "entrada", "instructor", "error", "lado2", "debriefing"]);
  caps.forEach((c, i) => {
    assert.ok(c.tInicio < c.tFin);
    assert.ok(c.titulo && c.texto);
    if (i < caps.length - 1) assert.equal(c.tFin, caps[i + 1].tInicio);
  });
});

test("momento en los extremos y recortado", () => {
  assert.equal(momento(0, caps).t, caps[0].tInicio);
  assert.equal(momento(0, caps).indice, 0);
  assert.equal(momento(1, caps).t, caps[5].tFin);
  assert.equal(momento(1, caps).indice, 5);
  assert.deepEqual(momento(-0.3, caps), momento(0, caps));
  assert.deepEqual(momento(1.4, caps), momento(1, caps));
});

test("momento no depende del camino", () => {
  const a = momento(0.73, caps);
  momento(0.1, caps);
  momento(0.99, caps);
  assert.deepEqual(momento(0.73, caps), a);
  let antes = -Infinity;
  for (let p = 0; p <= 1.0001; p += 0.01) {
    const { t } = momento(p, caps);
    assert.ok(t >= antes);
    antes = t;
  }
});

const ev = (t: number): EventoDemo => ({ t, tipo: "orden", texto: `en ${t}` });

test("eventoNuevo solo hacia adelante y uno a la vez", () => {
  const evs = [ev(10), ev(12), ev(14)];
  assert.equal(eventoNuevo(evs, 9, 15)?.t, 14);
  assert.equal(eventoNuevo(evs, 15, 9), null);
  assert.equal(eventoNuevo(evs, 12, 12), null);
});

test("eventoVigente caduca", () => {
  const evs = [ev(10)];
  assert.equal(eventoVigente(evs, 10)?.t, 10);
  assert.equal(eventoVigente(evs, 15.9)?.t, 10);
  assert.equal(eventoVigente(evs, 9.9), null);
  assert.equal(eventoVigente(evs, 16.1), null);
});

test("muestraEn", () => {
  assert.equal(muestraEn(demo.muestras, -1), demo.muestras[0]);
  assert.ok(muestraEn(demo.muestras, demo.marcas.fin).t <= demo.marcas.fin);
  assert.ok(muestraEn(demo.muestras, 50).t <= 50 && muestraEn(demo.muestras, 50).t > 49.8);
});

test("la trayectoria del viraje cierra el círculo", () => {
  const pts = trayectoria(demo.muestras);
  assert.equal(pts.length, demo.muestras.length);
  assert.ok(pts.every((p) => p.x >= 0 && p.x <= 1 && p.y >= 0 && p.y <= 1));
  const i = (t: number) => demo.muestras.indexOf(muestraEn(demo.muestras, t));
  const a = pts[i(demo.marcas.entrada)];
  const b = pts[i(demo.marcas.lado2)];
  assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 0.15);
});
