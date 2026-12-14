import { test } from "node:test";
import assert from "node:assert/strict";
import { avionDe, avionesDeAjustes, claveAvion, formatoHoras, paisesVisitados, resumen, type Region } from "./tours.ts";

const r: Region = {
  id: "x", nombre: "X", puntos: false,
  paradas: [
    { icao: "AAAA", lugar: "A", paisId: "1", lat: 0, lon: 0 },
    { icao: "BBBB", lugar: "B", paisId: "2", lat: 0, lon: 1 },
    { icao: "CCCC", lugar: "C", paisId: null, lat: 0, lon: 2 },
    { icao: "DDDD", lugar: "D", paisId: "4", lat: 0, lon: 3 },
  ],
  tramos: [
    { id: "x-01", de: "AAAA", a: "BBBB", nm: 60, min: 29, avisos: [] },
    { id: "x-02", de: "BBBB", a: "CCCC", nm: 60, min: 29, avisos: [] },
    { id: "x-03", de: "CCCC", a: "DDDD", nm: 60, min: 29, avisos: ["Corto"] },
  ],
};

test("resumen_cuenta_inicio_y_tramos_volados", () => {
  const s = resumen(r, new Map([["x-01", "2026-12-10"], ["x-03", "2026-12-11"]]));
  assert.equal(s.visitadas, 3);
  assert.equal(s.total, 4);
  assert.equal(s.nm, 120);
  assert.equal(s.min, 58);
  assert.equal(resumen(r, new Map()).visitadas, 1);
});

test("siguiente_es_el_primero_sin_volar", () => {
  assert.equal(resumen(r, new Map([["x-01", "2026-12-10"], ["x-03", "2026-12-11"]])).siguiente?.id, "x-02");
  assert.equal(resumen(r, new Map(r.tramos.map((t) => [t.id, "2026-12-11"]))).siguiente, null);
});

test("paises_visitados_incluye_inicio_solo_si_hay_avance", () => {
  assert.deepEqual([...paisesVisitados([r], new Map())], []);
  assert.deepEqual([...paisesVisitados([r], new Map([["x-02", "2026-12-11"]]))].sort(), ["1"]);
  assert.deepEqual([...paisesVisitados([r], new Map([["x-01", "2026-12-11"]]))].sort(), ["1", "2"]);
});

test("horas_formato", () => {
  assert.equal(formatoHoras(0), "0:00");
  assert.equal(formatoHoras(329), "5:29");
  assert.equal(formatoHoras(2650), "44:10");
});

// ── Tours propios ──
import { armarParadas, avanzar, etiquetaOrigen, leerCodigos, pendientesIvao, regionPropia, type TourPropio } from "./tours.ts";

const IDX = {
  MMGL: [20.5233, -103.3101, "484", "Guadalajara"],
  MMMX: [19.4363, -99.0721, "484", "Ciudad de México"],
  MMUN: [21.0365, -86.8771, "484", "Cancún"],
  NZAA: [-37.012, 174.7863, "554", "Auckland"],
  PHNL: [21.3184, -157.9257, "840", "Honolulu"],
} as Record<string, [number, number, string | null, string]>;

test("leer_codigos_acepta_separadores_y_minusculas", () => {
  assert.deepEqual(leerCodigos(" mmgl, MMMX-mmun\n→ NZAA;PHNL > MMGL "), ["MMGL", "MMMX", "MMUN", "NZAA", "PHNL", "MMGL"]);
  assert.deepEqual(leerCodigos("   "), []);
});

test("armar_paradas_resuelve_y_valida", () => {
  const ok = armarParadas(["MMGL", "MMMX", "MMGL"], IDX);
  assert.equal(ok.error, null);
  assert.deepEqual(ok.paradas.map((p) => [p.icao, p.lugar, p.paisId]), [["MMGL", "Guadalajara", "484"], ["MMMX", "Ciudad de México", "484"], ["MMGL", "Guadalajara", "484"]]);
  assert.equal(armarParadas(["MMGL"], IDX).error, "Pon al menos 2 aeropuertos.");
  assert.equal(armarParadas(["MMGL", "XXXX", "MMMX", "YYYY"], IDX).error, "No encontré: XXXX, YYYY");
  assert.equal(armarParadas(["MMGL", "MMMX", "MMMX"], IDX).error, "MMMX va dos veces seguidas.");
  assert.equal(armarParadas(Array.from({ length: 101 }, (_, i) => (i % 2 ? "MMGL" : "MMMX")), IDX).error, "Máximo 100 aeropuertos.");
});

const propio: TourPropio = {
  id: "abc", nombre: "Tour MX", origen: "ivao-div", division: "México", enlace: "",
  paradas: armarParadas(["MMGL", "MMMX", "MMUN", "NZAA", "PHNL"], IDX).paradas, notas: ["", "FL240", "", ""],
};

test("region_propia_arma_tramos_con_id_y_nota", () => {
  const r = regionPropia(propio);
  assert.deepEqual(r.tramos.map((t) => [t.id, t.de, t.a]), [["abc:1", "MMGL", "MMMX"], ["abc:2", "MMMX", "MMUN"], ["abc:3", "MMUN", "NZAA"], ["abc:4", "NZAA", "PHNL"]]);
  assert.equal(r.tramos[1].nota, "FL240");
  assert.equal(r.tramos[0].nota, "");
  assert.ok(Math.abs(r.tramos[0].nm - 248) < 5, `MMGL-MMMX ${r.tramos[0].nm}`);
  // Auckland–Honolulú cruza el antimeridiano: ~3,830 nm, no la vuelta larga.
  assert.ok(Math.abs(r.tramos[3].nm - 3830) < 60, `NZAA-PHNL ${r.tramos[3].nm}`);
  assert.equal(r.propio?.origen, "ivao-div");
});

test("avanzar_estado_segun_origen", () => {
  assert.equal(avanzar("pendiente", true), "volado");
  assert.equal(avanzar("volado", true), "reportado");
  assert.equal(avanzar("reportado", true), "validado");
  assert.equal(avanzar("validado", true), "validado");
  assert.equal(avanzar("pendiente", false), "volado");
  assert.equal(avanzar("volado", false), "volado");
});

test("pendientes_ivao_por_reportar_y_validar", () => {
  const r = regionPropia(propio);
  const volados = new Map([["abc:1", "2026-12-01"], ["abc:2", "2026-12-02"], ["abc:3", "2026-12-03"]]);
  const estados = new Map([["abc:1", "validado"], ["abc:2", "reportado"]] as const);
  const p = pendientesIvao(r, volados, new Map(estados));
  assert.deepEqual(p.porReportar.map((t) => t.id), ["abc:3"]);
  assert.deepEqual(p.porValidar.map((t) => t.id), ["abc:2"]);
});

test("etiqueta_de_origen", () => {
  assert.equal(etiquetaOrigen({ origen: "ivao-hq", division: "", enlace: "" }), "IVAO HQ");
  assert.equal(etiquetaOrigen({ origen: "ivao-div", division: "México", enlace: "" }), "IVAO México");
  assert.equal(etiquetaOrigen({ origen: "ivao-div", division: "", enlace: "" }), "IVAO división");
  assert.equal(etiquetaOrigen({ origen: "beyondatc", division: "", enlace: "" }), "BeyondATC");
  assert.equal(etiquetaOrigen({ origen: "otro", division: "", enlace: "" }), "Otro");
});

test("avion_por_tour_lee_ajustes_y_usa_el_c750_en_eeuu_por_defecto", () => {
  const a = avionesDeAjustes([{ clave: "avion:europa", valor: "A320neo" }, { clave: "tour_activo", valor: "eeuu" }, { clave: "avion:asia", valor: "  " }]);
  assert.equal(a.get("europa"), "A320neo");
  assert.equal(a.has("asia"), false);
  assert.equal(a.size, 1);
  assert.equal(avionDe("europa", a), "A320neo");
  assert.equal(avionDe("eeuu", a), "Cessna Citation X (C750)");
  assert.equal(avionDe("canada", a), "");
  assert.equal(avionDe("eeuu", new Map([["eeuu", "Cessna 172"]])), "Cessna 172");
  assert.equal(claveAvion("eeuu"), "avion:eeuu");
});
