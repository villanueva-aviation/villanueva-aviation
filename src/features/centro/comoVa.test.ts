import { test } from "node:test";
import assert from "node:assert/strict";
import { enlaceConRef, mesAnterior, mesMexico, porOrigen, publicaciones, refBase, resumenMes, type Registro } from "./comoVa.ts";
import type { Tarea } from "./hoy.ts";

test("una cuenta a las 23:30 de México del 31 de diciembre cuenta en diciembre", () => {
  assert.equal(mesMexico("2027-01-01T05:30:00Z"), "2026-12");
  assert.equal(mesMexico("2026-12-01T05:59:00Z"), "2026-11");
});

test("mes anterior cruza el año", () => {
  assert.equal(mesAnterior("2027-01"), "2026-12");
  assert.equal(mesAnterior("2026-12"), "2026-11");
});

test("refBase quita el sufijo de la red", () => {
  assert.equal(refBase("reel-simulador-fb"), "reel-simulador");
  assert.equal(refBase("video-intro-tt"), "video-intro");
  assert.equal(refBase("historia1"), "historia1");
  assert.equal(refBase("messenger"), "messenger");
});

const reg = (dia: string, ref: string | null, cuentas: number): Registro => ({ dia, ref, cuentas });

test("porOrigen agrupa por publicación con el detalle por red y deja «Sin origen» al final", () => {
  const filas = porOrigen([
    reg("2026-12-03", "reel-simulador-fb", 2),
    reg("2026-12-04", "reel-simulador-ig", 1),
    reg("2026-12-04", null, 5),
    reg("2026-12-05", "messenger", 1),
    reg("2026-11-30", "reel-simulador-fb", 9),
  ], "2026-12");
  assert.deepEqual(filas, [
    { base: "reel-simulador", total: 3, redes: [{ ref: "reel-simulador-fb", cuentas: 2 }, { ref: "reel-simulador-ig", cuentas: 1 }] },
    { base: "messenger", total: 1, redes: [{ ref: "messenger", cuentas: 1 }] },
    { base: null, total: 5, redes: [] },
  ]);
});

test("resumenMes cuenta cuentas, diagnósticos, compras, sesiones e ingresos del mes en hora de México", () => {
  const r = resumenMes({
    registros: [reg("2026-12-01", null, 3), reg("2026-12-09", "x-fb", 2), reg("2026-11-30", null, 7)],
    reservas: [
      { tema: "Diagnóstico gratuito · VFR", created_at: "2026-12-05T18:00:00Z" },
      { tema: "Revisión de vuelo", created_at: "2026-12-05T18:00:00Z" },
      { tema: "Diagnóstico gratuito", created_at: "2026-12-01T05:00:00Z" },
    ],
    pagos: [
      { tipo: "exclusivo", monto: 29, created_at: "2026-12-02T10:00:00Z" },
      { tipo: "sesion", monto: 40, created_at: "2026-12-08T10:00:00Z" },
      { tipo: "exclusivo", monto: 29, created_at: "2026-11-15T10:00:00Z" },
    ],
  }, "2026-12");
  assert.deepEqual(r, { cuentas: 5, diagnosticos: 1, compras: 1, sesiones: 1, ingresos: 69 });
});

const tarea = (p: Partial<Tarea>): Tarea => ({
  id: "t", titulo: "Reel", fecha: null, area: "Redes", estado: "hecho", hecho_en: "2026-12-05", nota: "", enlace: "",
  persona_clave: null, orden: 0, created_at: "2026-12-01T00:00:00Z", textos: {}, ref: null, ...p,
});

test("publicaciones del mes cuentan las cuentas de su ref desde el día que se publicaron", () => {
  const regs = [reg("2026-12-04", "reel-simulador-fb", 4), reg("2026-12-05", "reel-simulador-ig", 2), reg("2026-12-20", "reel-simulador-tt", 1)];
  const ps = publicaciones([
    tarea({ id: "a", titulo: "Reel simulador", ref: "reel-simulador" }),
    tarea({ id: "b", titulo: "Sin ref", hecho_en: "2026-12-06" }),
    tarea({ id: "c", titulo: "De noviembre", ref: "reel-simulador", hecho_en: "2026-11-20" }),
    tarea({ id: "d", titulo: "Pendiente", ref: "reel-simulador", estado: "por_hacer", hecho_en: null }),
    tarea({ id: "e", titulo: "Otra área", area: "Vuelo", ref: "reel-simulador" }),
  ], regs, "2026-12");
  assert.deepEqual(ps, [
    { id: "b", titulo: "Sin ref", fecha: "2026-12-06", ref: null, cuentas: null },
    { id: "a", titulo: "Reel simulador", fecha: "2026-12-05", ref: "reel-simulador", cuentas: 3 },
  ]);
});

test("enlaceConRef arma el enlace con el ref de la red y respeta los parámetros que ya tenga", () => {
  assert.equal(enlaceConRef("/simulador", "reel-simulador", "fb"), "https://villanueva-aviation.pages.dev/simulador?ref=reel-simulador-fb");
  assert.equal(enlaceConRef("https://villanueva-aviation.pages.dev/eventos?x=1", "vuelo-mes", "ig"), "https://villanueva-aviation.pages.dev/eventos?x=1&ref=vuelo-mes-ig");
  assert.equal(enlaceConRef("", "reel", "tt"), "https://villanueva-aviation.pages.dev/?ref=reel-tt");
});
