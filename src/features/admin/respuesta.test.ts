import assert from "node:assert/strict";
import { test } from "node:test";
import { respuestaPendiente } from "./respuesta.ts";

const r = (id: string, respuesta: string | null, respuesta_en: string | null, respuesta_leida_en: string | null = null) =>
  ({ id, tipo: "examen", tema: "Diagnóstico gratis", respuesta, respuesta_en, respuesta_leida_en });

test("sin respuestas no hay aviso", () => {
  assert.equal(respuestaPendiente([r("a", null, null)]), null);
});

test("las respuestas ya leídas no avisan", () => {
  assert.equal(respuestaPendiente([r("a", "Hola", "2026-12-11T10:00:00Z", "2026-12-11T11:00:00Z")]), null);
});

test("avisa la respuesta sin leer más reciente", () => {
  const p = respuestaPendiente([r("a", "Vieja", "2026-12-10T10:00:00Z"), r("b", "Nueva", "2026-12-11T10:00:00Z"), r("c", "Leída", "2026-12-12T10:00:00Z", "2026-12-12T11:00:00Z")]);
  assert.equal(p?.id, "b");
});

test("una respuesta en blanco no cuenta", () => {
  assert.equal(respuestaPendiente([r("a", "   ", "2026-12-11T10:00:00Z")]), null);
});
