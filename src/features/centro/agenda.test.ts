import { test } from "node:test";
import assert from "node:assert/strict";
import { diasSemana, itemsSemana, lunesDe } from "./agenda.ts";
import type { Reserva } from "../admin/reservas.ts";
import type { Tarea } from "./hoy.ts";

test("semana_cruza_anio", () => {
  assert.equal(lunesDe("2027-01-01"), "2026-12-28");
  assert.equal(lunesDe("2026-12-28"), "2026-12-28");
  assert.equal(lunesDe("2026-12-27"), "2026-12-21");
  assert.deepEqual(diasSemana("2026-12-28"), ["2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03"]);
});

test("agenda_solo_confirmadas_y_ordena_por_hora", () => {
  const r = (id: string, estado: string, fecha: string, hora: string | null): Reserva => ({ id, user_id: "u", email: `${id}@x.com`, tipo: "revision", tema: "Diagnóstico gratuito", fecha_preferida: fecha, horario_preferido: hora, comentarios: null, estado, motivo_revision: null, tiempo_escritura_segundos: null, contacto: null, respuesta: null, respuesta_en: null, respuesta_leida_en: null, created_at: "2026-12-01T00:00:00Z" });
  const t: Tarea = { id: "t1", titulo: "Subir Reel", fecha: "2026-12-16", area: "Redes", estado: "por_hacer", hecho_en: null, nota: "", enlace: "", persona_clave: null, orden: 0, created_at: "2026-12-01T00:00:00Z" };
  const s = itemsSemana([r("a", "confirmada", "2026-12-16", "21:00"), r("b", "confirmada", "2026-12-16", "09:30"), r("c", "pendiente", "2026-12-16", "10:00"), r("d", "confirmada", "2026-12-25", "10:00")], [t], "2026-12-14");
  assert.deepEqual(s["2026-12-16"].map((i) => i.id), ["b", "a", "t1"]);
  assert.equal(s["2026-12-16"][0].clave, "b@x.com");
  assert.equal(Object.keys(s).length, 7);
  assert.equal(s["2026-12-14"].length, 0);
});
