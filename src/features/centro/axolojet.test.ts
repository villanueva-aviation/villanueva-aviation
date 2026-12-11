import { test } from "node:test";
import assert from "node:assert/strict";
import { resumenPiloto, type DatosAxolojet } from "./axolojet.ts";

const fila = (nombre: string, vid: string, horas: number, vuelos: number, fpm: number | null = null) => ({ nombre, vid, horas, vuelos, avion: "C750", fpm });

const DATOS: DatosAxolojet = {
  total: { horas: 1415.1, vuelos: 643, pilotos: 11 },
  mes: { horas: 25.8, vuelos: 11, pilotos: 3 },
  tablas: {
    meses: [
      { periodo: "2026-12", filas: [fila("Erik", "443369", 9.6, 4, 230), fila("Gonzalo", "296192", 9.2, 6, 337)] },
      { periodo: "2026-11", filas: [fila("Dirk", "434686", 141.3, 28), fila("Gonzalo", "296192", 52.7, 31), fila("Erik", "443369", 40.9, 12, 210)] },
      { periodo: "2026-10", filas: [fila("Gonzalo", "296192", 10, 3)] },
    ],
    historico: [fila("Dirk", "434686", 600, 120), fila("Erik", "443369", 300, 90, 225)],
  },
  aterrizajes: {
    masSuave: { nombre: "Erik", fpm: 23, g: 1.09, arr: "YPPH", arrC: "Perth", avion: "B748", fecha: "2026-02-19" },
    mes: [{ nombre: "Gonzalo", fpm: 49, g: 1.05, arr: "SBBR", arrC: "Brasília", avion: "A321", fecha: "2026-12-05" }, { nombre: "Erik", fpm: 93, g: 1.13, arr: "WARR", arrC: "Surabaya", avion: "C750", fecha: "2026-12-07" }],
  },
  records: {
    masLargo: { nombre: "Dirk", dep: "OMDB", arr: "KLAX", depC: "Dubái", arrC: "Los Ángeles", avion: "B77L", horas: 16.2, nm: 7200 },
    masVuelosDia: { nombre: "Erik", vuelos: 5, fecha: "2026-03-01" },
  },
};

test("resumenPiloto da tu mes con tu lugar en el ranking, buscándote por VID", () => {
  const r = resumenPiloto(DATOS, "443369")!;
  assert.equal(r.nombre, "Erik");
  assert.deepEqual(r.mes, { periodo: "2026-12", horas: 9.6, vuelos: 4, fpm: 230, lugar: 1, de: 2 });
  assert.deepEqual(r.historico, { horas: 300, vuelos: 90, fpm: 225, lugar: 2, de: 2 });
});

test("el historial salta los meses en que no volaste", () => {
  const r = resumenPiloto(DATOS, "443369")!;
  assert.deepEqual(r.historial.map((h) => [h.periodo, h.lugar, h.de]), [["2026-12", 1, 2], ["2026-11", 3, 3]]);
});

test("los récords y aterrizajes destacados son solo los tuyos", () => {
  const r = resumenPiloto(DATOS, "443369")!;
  assert.deepEqual(r.destacados.map((d) => d.titulo), ["Aterrizaje más suave de Axolojet", "Aterrizaje entre los mejores del mes", "Más vuelos en un día"]);
  assert.match(r.destacados[0].detalle, /23 fpm.*Perth.*B748/);
});

test("sin vuelos este mes, tu mes queda en cero y sin lugar", () => {
  const sinMes = { ...DATOS, tablas: { ...DATOS.tablas, meses: DATOS.tablas.meses.slice(1) } };
  const r = resumenPiloto(sinMes, "443369", "2026-12")!;
  assert.deepEqual(r.mes, { periodo: "2026-12", horas: 0, vuelos: 0, fpm: null, lugar: null, de: 0 });
});

test("si el VID no aparece en ninguna tabla, no hay resumen", () => {
  assert.equal(resumenPiloto(DATOS, "999999"), null);
});
