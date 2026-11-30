import assert from "node:assert/strict";
import { test } from "node:test";
import { capasFondo, indiceCuadro, masCercano, ordenCarga } from "./fondoViraje.ts";
import type { IdCapitulo } from "./historia.ts";

test("cada capítulo arranca en el cuadro donde terminó el anterior", () => {
  const ids: IdCapitulo[] = ["zona", "entrada", "instructor", "error", "lado2", "debriefing"];
  for (let k = 0; k < ids.length - 1; k++) {
    const fin = capasFondo(ids[k], 1).at(-1)!;
    const ini = capasFondo(ids[k + 1], 0)[0];
    assert.deepEqual([ini.seg, ini.espejo], [fin.seg, fin.espejo], `${ids[k]} → ${ids[k + 1]}`);
  }
});

test("lado2 funde la toma espejeada sobre el último cuadro nivelado", () => {
  assert.deepEqual(capasFondo("lado2", 0), [{ seg: 64, espejo: false, alfa: 1 }, { seg: 12, espejo: true, alfa: 0 }]);
  assert.deepEqual(capasFondo("lado2", 0.5), [{ seg: 36, espejo: true, alfa: 1 }]);
});

test("los extremos del recorrido", () => {
  assert.deepEqual(capasFondo("zona", 0), [{ seg: 1, espejo: false, alfa: 1 }]);
  assert.deepEqual(capasFondo("debriefing", 1), [{ seg: 86, espejo: true, alfa: 1 }]);
  assert.deepEqual(capasFondo("zona", -3), capasFondo("zona", 0));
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
