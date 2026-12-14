import { test } from "node:test";
import assert from "node:assert/strict";
import { armarExamen, avanceModulo, bloquesVisibles, calificar, REGLAS_CP, type BloqueCp, type LeccionCp, type PreguntaCp } from "./cp.ts";

const p = (id: string, modulo: PreguntaCp["modulo"], n = 4): PreguntaCp => ({
  id, leccion: "l", modulo, pregunta: id, opciones: Array.from({ length: n }, (_, i) => `${id}-${i}`), correcta: 0, explicacion: "",
});
const banco = (n: number, modulo: PreguntaCp["modulo"] = "meteorologia") => Array.from({ length: n }, (_, i) => p(`${modulo}${i}`, modulo));

test("las reglas son las del examen real", () => {
  assert.deepEqual(REGLAS_CP, { preguntas: 20, minutos: 45, aprobado: 75, preguntasModulo: 10 });
});

test("armar examen usa todo el banco si es menor", () => {
  const ex = armarExamen(banco(15), 20);
  assert.equal(ex.length, 15);
  assert.equal(new Set(ex.map((q) => q.id)).size, 15);
});

test("armar examen reparte por modulo", () => {
  const ex = armarExamen([...banco(30, "factores-humanos"), ...banco(10, "meteorologia")], 20);
  assert.equal(ex.length, 20);
  assert.equal(new Set(ex.map((q) => q.id)).size, 20);
  assert.ok(ex.some((q) => q.modulo === "meteorologia"));
});

test("barajar conserva la correcta con 3 y 5 opciones", () => {
  for (const n of [3, 5]) {
    const orig = p("x", "meteorologia", n);
    const [q] = armarExamen([orig], 20);
    assert.equal(q.opciones.length, n);
    assert.equal(q.opciones[q.correcta], orig.opciones[orig.correcta]);
  }
});

test("calificar tiempo agotado da cero oficial y muestra el puntaje", () => {
  const qs = banco(20);
  const r = calificar(qs, qs.map((_, i) => (i < 16 ? 0 : 1)), true);
  assert.equal(r.correctas, 16);
  assert.equal(r.puntaje, 80);
  assert.equal(r.oficial, 0);
  assert.equal(r.aprobado, false);
});

test("calificar en blanco cuenta como fallada", () => {
  const qs = banco(2);
  const r = calificar(qs, [0, null], false);
  assert.deepEqual(r.fallados, [qs[1].id]);
});

test("calificar 75 aprueba y 74 no", () => {
  const qs = banco(20);
  assert.equal(calificar(qs, qs.map((_, i) => (i < 15 ? 0 : 1)), false).aprobado, true);
  const q50 = banco(50);
  const r = calificar(q50, q50.map((_, i) => (i < 37 ? 0 : 1)), false);
  assert.equal(r.puntaje, 74);
  assert.equal(r.aprobado, false);
});

test("reforzar lista modulos bajo 75", () => {
  const qs = [...banco(2, "factores-humanos"), ...banco(2, "meteorologia")];
  const r = calificar(qs, [0, 0, 0, 1], false);
  assert.deepEqual(r.reforzar, ["meteorologia"]);
});

test("bloques visibles se detiene en la comprobacion cerrada", () => {
  const comp: BloqueCp = { tipo: "comprobacion", pregunta: "?", opciones: ["a", "b", "c"], correcta: 0 };
  const texto: BloqueCp = { tipo: "texto", parrafos: ["x"] };
  const b = [texto, comp, texto, comp, texto];
  assert.equal(bloquesVisibles(b, 0), 2);
  assert.equal(bloquesVisibles(b, 1), 4);
  assert.equal(bloquesVisibles(b, 2), 5);
});

test("avance modulo cuenta terminadas", () => {
  const l = (id: string, modulo: LeccionCp["modulo"]): LeccionCp => ({ id, modulo, orden: 1, titulo: id, minutos: 5, bloques: [] });
  const lecciones = [l("a", "meteorologia"), l("b", "meteorologia"), l("c", "factores-humanos")];
  assert.deepEqual(avanceModulo(lecciones, new Set(["a", "c"]), "meteorologia"), { hechas: 1, total: 2 });
});

import { barbaAlAzar, partesBarba, revisarOrden, RUMBOS } from "./cp.ts";

test("partes de la barba suman la velocidad", () => {
  assert.deepEqual(partesBarba(5), { triangulos: 0, largas: 0, cortas: 1 });
  assert.deepEqual(partesBarba(40), { triangulos: 0, largas: 4, cortas: 0 });
  assert.deepEqual(partesBarba(70), { triangulos: 1, largas: 2, cortas: 0 });
  assert.deepEqual(partesBarba(125), { triangulos: 2, largas: 2, cortas: 1 });
});

test("barba al azar queda en rango y en multiplos de 5 y 45", () => {
  let s = 1;
  const rand = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 200; i++) {
    const b = barbaAlAzar(rand);
    assert.ok(b.kt >= 5 && b.kt <= 125 && b.kt % 5 === 0, `kt ${b.kt}`);
    assert.ok(RUMBOS.some((r) => r.grados === b.desde), `desde ${b.desde}`);
    assert.ok(b.temp >= -60 && b.temp <= 10 && b.temp !== 0, `temp ${b.temp}`);
  }
});

test("revisar orden marca cada posicion", () => {
  assert.deepEqual(revisarOrden([0, 1, 2]), [true, true, true]);
  assert.deepEqual(revisarOrden([1, 0, 2]), [false, false, true]);
});

import { agujasIls, CIRCLING_CAT } from "./cp.ts";

test("agujasIls: la aguja apunta hacia donde está el haz, no hacia donde está el avión", () => {
  assert.deepEqual(agujasIls("derecha", "abajo"), { loc: -1, gs: 1 });
  assert.deepEqual(agujasIls("izquierda", "arriba"), { loc: 1, gs: -1 });
  assert.deepEqual(agujasIls("centro", "centro"), { loc: 0, gs: 0 });
});

test("CIRCLING_CAT: radios y velocidades del área de maniobra por categoría", () => {
  assert.deepEqual(CIRCLING_CAT.map((c) => [c.cat, c.kt, c.radio]), [["A", 100, 1.68], ["B", 135, 2.66], ["C", 180, 4.2], ["D", 205, 5.28], ["E", 240, 6.94]]);
});
