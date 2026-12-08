import { test } from "node:test";
import assert from "node:assert/strict";
import { paginaDesde, revisarDescripcion } from "./reglas.ts";

test("revisarDescripcion pide al menos 10 letras y recorta", () => {
  assert.deepEqual(revisarDescripcion("  no carga "), { ok: false, error: "Cuéntanos un poco más: qué hiciste y qué pasó." });
  assert.deepEqual(revisarDescripcion("  La lección 4 no me califica  "), { ok: true, texto: "La lección 4 no me califica" });
  const largo = revisarDescripcion("x".repeat(2500));
  assert.equal(largo.ok && largo.texto.length, 2000);
});

test("paginaDesde acepta solo rutas del sitio", () => {
  assert.equal(paginaDesde("?desde=/instructor/leccion/4"), "/instructor/leccion/4");
  assert.equal(paginaDesde("?desde=%2Finstructor%2Fifr"), "/instructor/ifr");
  assert.equal(paginaDesde("?desde=https://malo.com"), null);
  assert.equal(paginaDesde("?desde=//malo.com"), null);
  assert.equal(paginaDesde(""), null);
  assert.equal(paginaDesde(`?desde=/${"a".repeat(300)}`)?.length, 200);
});
