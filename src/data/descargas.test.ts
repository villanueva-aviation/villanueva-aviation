import assert from "node:assert/strict";
import { test } from "node:test";
import { RECURSOS_DESCARGAS } from "./descargas.ts";

test("ninguna descarga muestra un botón deshabilitado: o tiene archivo o es solo interactiva", () => {
  const sinNada = RECURSOS_DESCARGAS.filter((r) => !r.archivoHref && !r.soloInteractivo).map((r) => r.id);
  assert.deepEqual(sinNada, []);
});
