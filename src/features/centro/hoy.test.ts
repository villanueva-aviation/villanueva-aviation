import { test } from "node:test";
import assert from "node:assert/strict";
import { acomodar, anillo, ecosDelSitio, esSinMigracion, mover, tirasDeHoy, type Tarea } from "./hoy.ts";
import type { Reserva } from "../admin/reservas.ts";
import type { ReporteProblema } from "../reportes/reportes.ts";

const HOY = "2026-12-10";
let n = 0;
const t = (x: Partial<Tarea>): Tarea => ({
  id: `t${++n}`, titulo: "x", fecha: null, area: "Redes", estado: "por_hacer", hecho_en: null,
  nota: "", enlace: "", persona_clave: null, orden: 0, created_at: "2026-12-01T00:00:00Z", ...x,
});
const rsv = (x: Partial<Reserva>): Reserva => ({
  id: `r${++n}`, user_id: "u", email: "a@b.c", tipo: "revision", tema: "Diagnóstico gratuito", fecha_preferida: null,
  horario_preferido: null, comentarios: null, estado: "pendiente", motivo_revision: null, tiempo_escritura_segundos: null, contacto: null, respuesta: null, respuesta_en: null, respuesta_leida_en: null,
  created_at: "2026-12-09T00:00:00Z", ...x,
});
const sitio = (x: Partial<Parameters<typeof ecosDelSitio>[0]>) => ({ reservas: [], reportes: [] as ReporteProblema[], vuelos: 0, maniobras: 0, graduados: 0, ...x });

test("tiras_hoy_incluye_atrasadas_y_en_curso", () => {
  const dentro = [t({ fecha: "2026-12-08" }), t({ estado: "en_curso" }), t({ fecha: "2026-12-05", estado: "hecho", hecho_en: HOY }), t({ fecha: HOY })];
  const fuera = [t({ fecha: "2026-12-11" }), t({ fecha: "2026-12-08", estado: "hecho", hecho_en: "2026-12-09" }), t({ fecha: null })];
  const ids = tirasDeHoy([...fuera, ...dentro], HOY).map((x) => x.id).sort();
  assert.deepEqual(ids, dentro.map((x) => x.id).sort());
});

test("anillo_cuenta_hechas_de_hoy", () => {
  const ts = [t({ fecha: HOY, estado: "hecho", hecho_en: HOY }), t({ fecha: HOY }), t({ fecha: HOY }), t({ fecha: HOY })];
  assert.deepEqual(anillo(ts, HOY), { hechas: 1, total: 4 });
});

test("mover_limpia_hecho_en", () => {
  const hecha = mover(t({ fecha: HOY }), "hecho", HOY);
  assert.equal(hecha.hecho_en, HOY);
  assert.equal(hecha.estado, "hecho");
  assert.equal(mover(hecha, "por_hacer", HOY).hecho_en, null);
});

test("eco_reserva_sin_fecha", () => {
  const ecos = ecosDelSitio(sitio({ reservas: [rsv({})] }), HOY);
  assert.equal(ecos.length, 1);
  assert.equal(ecos[0].tono, "ambar");
  assert.match(ecos[0].etiqueta, /SIN FECHA/);
});

test("sesion_solo_proximos_7_dias", () => {
  const conf = (f: string) => rsv({ estado: "confirmada", fecha_preferida: f, horario_preferido: "21:00" });
  const ecos = ecosDelSitio(sitio({ reservas: [conf("2026-12-12"), conf("2026-12-16"), conf("2026-12-20"), conf("2026-12-09")] }), HOY);
  assert.equal(ecos.length, 2);
  assert.ok(ecos.every((e) => e.tono === "verde" && e.tipo === "sesion"));
});

test("agrupa_mas_de_8", () => {
  const ecos = ecosDelSitio(sitio({ reservas: Array.from({ length: 9 }, () => rsv({})) }), HOY);
  assert.equal(ecos.length, 1);
  assert.equal(ecos[0].etiqueta, "9 RESERVAS");
});

test("posicion_estable", () => {
  const r = rsv({ id: "fijo" });
  const [a] = ecosDelSitio(sitio({ reservas: [r] }), HOY);
  const [b] = ecosDelSitio(sitio({ reservas: [r] }), HOY);
  assert.deepEqual([a.x, a.y], [b.x, b.y]);
  for (const v of [a.x, a.y]) assert.ok(v >= 0.12 && v <= 0.88);
});

test("acomodar_separa_etiquetas", () => {
  const e = (id: string, y: number) => ({ id, tipo: "reporte" as const, etiqueta: id, tono: "ambar" as const, destino: "/", x: 0.3, y });
  const out = acomodar([e("a", 0.5), e("b", 0.52), e("c", 0.9), e("d", 0.88)]);
  const ys = out.map((x) => x.y).sort((a, b) => a - b);
  for (let i = 1; i < ys.length; i++) assert.ok(ys[i] - ys[i - 1] >= 0.105 - 1e-9, `${ys}`);
  assert.ok(ys[0] >= 0.06 && ys[ys.length - 1] <= 0.92, `${ys}`);
});

test("conteo_singular", () => {
  const ecos = ecosDelSitio(sitio({ graduados: 1, vuelos: 2 }), HOY);
  assert.deepEqual(ecos.map((e) => e.etiqueta).sort(), ["1 GRADUADO POR RECONOCER", "2 VUELOS POR REVISAR"]);
});

test("sin_migracion_solo_si_falta_la_tabla", () => {
  assert.equal(esSinMigracion({ code: "PGRST205", message: "Could not find the table 'public.centro_tareas' in the schema cache" }), true);
  assert.equal(esSinMigracion({ code: "42P01", message: 'relation "public.centro_tareas" does not exist' }), true);
  assert.equal(esSinMigracion({ code: "23514", message: 'new row for relation "centro_tareas" violates check constraint' }), false);
});
