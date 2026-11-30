import assert from "node:assert/strict";
import { test } from "node:test";
import { TESTIMONIOS } from "./testimonios.ts";

test("cada testimonio trae texto, nombre y detalle (nada de tarjetas a medias)", () => {
  const incompletos = TESTIMONIOS.filter((t) => !t.texto.trim() || !t.nombre.trim() || !t.detalle.trim());
  assert.deepEqual(incompletos, []);
});
