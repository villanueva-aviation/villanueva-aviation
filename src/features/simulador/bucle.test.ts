import { test } from "node:test";
import assert from "node:assert/strict";
import { aNm, difAngulo, rumbo } from "../home/navGeo.ts";
import { alternarMotor, avanzar, bocinaActiva, inicio, pasosPendientes, type Sim } from "./bucle.ts";
import type { Vor } from "./datos.ts";
import { C172 } from "./fichaAvion.ts";
import { aObjetivos } from "./mandos.ts";
import { AVISO_VELOCIDAD_BAJA, pulsar } from "./piloto.ts";
import { recibirNav } from "./radios.ts";

const nada = new Set<string>();
const sinSuelo = () => null;
const gdl = { lat: 20.5218, lon: -103.3112, elevFt: 5016, rumboV: 100 };
const vor: Vor = { ident: "GDL", nombre: "Guadalajara", lat: 20.5234, lon: -103.312, mhz: 117.3, dme: true, decl: 7.3, elevFt: 5016 };

test("pasosPendientes acota el tiempo real a 0.1 s (pestaña oculta)", () => {
  assert.deepEqual(pasosPendientes(0, 5), { pasos: 5, resto: 0 });
  const r = pasosPendientes(0.015, 0.01);
  assert.equal(r.pasos, 1);
  assert.ok(Math.abs(r.resto - 0.005) < 1e-9);
});

test("en la plataforma sin teclas se queda quieto en tierra", () => {
  let s = inicio(gdl);
  assert.equal(s.e.enTierra, true);
  for (let i = 0; i < 200; i++) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.e.enTierra, true);
  const d = aNm(s.e.lat, s.e.lon, gdl.lat, gdl.lon);
  assert.ok(Math.hypot(d.x, d.y) * 1852 < 10);
});

test("en el aire empieza a 10 NM del VOR con rumbo hacia él", () => {
  const s = inicio(gdl, { vor, distNm: 10, altFt: 8000 });
  const p = aNm(s.e.lat, s.e.lon, vor.lat, vor.lon);
  assert.ok(Math.abs(Math.hypot(p.x, p.y) - 10) <= 0.1);
  const alVor = rumbo(p, { x: 0, y: 0 });
  assert.ok(Math.abs(alVor - s.e.rumboV) <= 1, `${alVor} vs ${s.e.rumboV}`);
  assert.equal(s.e.altFt, 8000);
  assert.equal(s.e.enTierra, false);
  assert.equal(s.radios.nav1[0], 117.3);
});

test("en el aire en el radial y a la distancia que elige el cadete, con rumbo y CRS hacia la estación", () => {
  const s = inicio(gdl, { vor, distNm: 15, altFt: 9500, radial: 90 });
  const p = aNm(s.e.lat, s.e.lon, vor.lat, vor.lon);
  assert.ok(Math.abs(Math.hypot(p.x, p.y) - 15) <= 0.1);
  // El radial es magnético: la estación lo ve en 090 + declinación verdadero.
  const desdeVor = rumbo({ x: 0, y: 0 }, p);
  assert.ok(Math.abs(desdeVor - (90 + vor.decl)) <= 0.5, String(desdeVor));
  assert.ok(Math.abs(s.e.rumboV - ((90 + vor.decl + 180) % 360)) <= 0.5, String(s.e.rumboV));
  assert.equal(s.e.track, s.e.rumboV);
  assert.equal(s.e.altFt, 9500);
  assert.equal(s.radios.obs, 270);
  const l = recibirNav(s.radios.nav1[0], s.radios.obs, s.e, [vor])!;
  assert.ok(Math.abs(l.radial - 90) <= 0.5, String(l.radial));
  assert.equal(l.desde, false);
});

test("en el aire sin tocar nada sostiene más o menos la altitud y la velocidad", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 });
  const ias = s.e.ias;
  for (let i = 0; i < 30 / 0.02; i++) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.ok(Math.abs(s.e.altFt - 8000) < 100, `alt ${s.e.altFt}`);
  assert.ok(Math.abs(s.e.ias - ias) < 5, `ias ${s.e.ias}`);
});

test("sin terreno el suelo es el de respaldo", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 5300 });
  s = { ...s, mandos: { ...s.mandos, colectivo: 0 } };
  for (let i = 0; i < 60 / 0.02; i++) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.e.altFt, 5016);
  assert.equal(s.e.enTierra, true);
});

test("en pausa no avanza", () => {
  const s = { ...inicio(gdl, { vor, distNm: 10, altFt: 8000 }), pausa: true };
  assert.equal(avanzar(s, nada, [vor], sinSuelo, 5016, 7.3), s);
});

test("NAV con el AP vuela el radial del NAV1", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 });
  // Rumbo al VOR desde el sur: radial 180 magnético aprox. Curso 360 TO.
  s = { ...s, radios: { ...s.radios, obs: Math.round((s.e.rumboV - 7.3 + 360) % 360) } };
  s = { ...s, ap: { ...s.ap, ap: true, lat: "NAV", vert: "ALT", ref: { cabeceo: 0, inclinacion: 0, altFt: 8000 } } };
  for (let i = 0; i < 60 / 0.02; i++) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.ap.lat, "NAV");
  assert.equal(s.ap.aviso, null);
});

test("Av Pág con ALT puesto desconecta el eje vertical aunque el colectivo se mueva poco por paso", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 });
  s = { ...s, ap: { ...s.ap, ap: true, vert: "ALT", ref: { cabeceo: 0, inclinacion: 0, altFt: 8000 } } };
  s = avanzar(s, new Set(["PageDown"]), [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.ap.vert, "ATT");
  assert.match(s.ap.aviso ?? "", /desconectado/);
});

test("un movimiento pequeño del ratón (fuera del paso) desconecta HDG", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 });
  s = { ...s, ap: { ...s.ap, ap: true, lat: "HDG" } };
  s = { ...s, mandos: { ...s.mandos, cx: s.mandos.cx + 0.004 } };
  s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.ap.lat, "ATT");
});

test("la vuelta de las flechas al centro no cuenta como tocar", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 });
  s = { ...s, mandos: { ...s.mandos, cx: 0.5 }, previos: { ...s.mandos, cx: 0.5 } };
  s = { ...s, ap: { ...s.ap, ap: true, lat: "HDG" } };
  s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.ap.lat, "HDG");
});

test("con ALT puesto, la palanca sigue al AP y al apagarlo no hay salto", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 });
  const viejo = { ...s.mandos, colectivo: 0.1 };
  s = { ...s, mandos: viejo, previos: viejo, ap: { ...s.ap, ap: true, vert: "ALT", ias: true, ref: { cabeceo: 0, inclinacion: 0, altFt: 8000 } }, sel: { ...s.sel, iasSel: 90 } };
  for (let i = 0; i < 100; i++) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.ap.vert, "ALT");
  assert.ok(s.mandos.colectivo > 0.4, `colectivo ${s.mandos.colectivo}`);
  s = { ...s, ap: { ...s.ap, ap: false } };
  for (let i = 0; i < 5 / 0.02; i++) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.ok(Math.abs(s.e.vs) < 150, `vs ${s.e.vs}`);
  assert.ok(Math.abs(s.e.altFt - 8000) < 40, `alt ${s.e.altFt}`);
});

test("inicio arranca con el motor encendido", () => {
  assert.equal(inicio(gdl).motor, true);
  assert.equal(inicio(gdl, { vor, distNm: 10, altFt: 8000 }).motor, true);
});

test("con el motor apagado no despega aunque suba el colectivo", () => {
  let s = alternarMotor(inicio(gdl));
  assert.equal(s.motor, false);
  const sube = new Set(["PageUp"]);
  for (let i = 0; i < 250; i++) s = avanzar(s, sube, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.e.enTierra, true);
  assert.ok(Math.abs(s.e.altFt - 5016) < 1);
  assert.equal(s.mandos.colectivo, 0);
  // Encendido otra vez, el colectivo empieza abajo (sin salto) y ya puede subir.
  s = alternarMotor(s);
  assert.equal(s.motor, true);
  for (let i = 0; i < 250; i++) s = avanzar(s, sube, [vor], sinSuelo, 5016, 7.3);
  assert.ok(s.mandos.colectivo > 0.5);
});

test("el motor solo se apaga en tierra", () => {
  const s = inicio(gdl, { vor, distNm: 10, altFt: 8000 });
  assert.equal(alternarMotor(s), s);
});

const cabecera = { lat: 20.52, lon: -103.31, elevFt: 5016, rumboV: 200 };

test("H135 arranca igual que antes: aeronave h135, sin flaps", () => {
  const s = inicio(gdl);
  assert.equal(s.aeronave, "h135");
  assert.equal(s.flaps, 0);
  assert.equal(s.e.cabeceo, 5);
  assert.deepEqual(inicio(gdl, undefined, "h135"), s);
});

test("C172 en tierra: motor encendido, ralentí, rumbo de la pista, nariz en el suelo", () => {
  const s = inicio(cabecera, undefined, "c172");
  assert.equal(s.aeronave, "c172");
  assert.equal(s.motor, true);
  assert.equal(s.mandos.colectivo, 0);
  assert.equal(s.e.rumboV, 200);
  assert.equal(s.e.cabeceo, 0);
  assert.equal(s.e.enTierra, true);
  assert.equal(s.e.altFt, 5016);
});

test("C172 en el aire a 90 kt sostiene la altitud ±150 ft por 20 s sin tocar nada", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 }, "c172");
  assert.equal(s.e.ias, 90);
  for (let i = 0; i < 1000; i++) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.ok(Math.abs(s.e.altFt - 8000) <= 150, `alt ${s.e.altFt}`);
  assert.ok(Math.abs(s.e.ias - 90) <= 10, `ias ${s.e.ias}`);
  assert.equal(s.flaps, 0);
});

test("G baja los flaps un paso por pulsación, T los sube", () => {
  let s = inicio(cabecera, undefined, "c172");
  const g = new Set(["KeyG"]);
  for (let i = 0; i < 10; i++) s = avanzar(s, g, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.flaps, 10);
  s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  s = avanzar(s, g, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.flaps, 20);
  s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  s = avanzar(s, new Set(["KeyT"]), [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.flaps, 10);
});

test("la barra espaciadora frena el C172 en tierra", () => {
  const rodando = (): Sim => {
    const s = inicio(cabecera, undefined, "c172");
    return { ...s, e: { ...s.e, gs: 40, ias: 40 } };
  };
  const pasos = (teclas: Set<string>) => {
    let s = rodando();
    let n = 0;
    while (s.e.gs > 1 && n < 3000) {
      s = avanzar(s, teclas, [vor], sinSuelo, 5016, 7.3);
      n++;
    }
    return n;
  };
  assert.ok(pasos(new Set(["Space"])) * 2 < pasos(nada));
});

test("volver al H135 después del C172 no hereda flaps ni aeronave", () => {
  const c = avanzar({ ...inicio(cabecera, undefined, "c172"), flaps: 30 }, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(c.flaps, 30);
  const h = inicio(gdl, undefined, "h135");
  assert.equal(h.flaps, 0);
  assert.equal(h.aeronave, "h135");
  assert.deepEqual(avanzar(h, nada, [vor], sinSuelo, 5016, 7.3).e, avanzar(inicio(gdl), nada, [vor], sinSuelo, 5016, 7.3).e);
});

test("C172 con ALT y HDG: el AP vuela y la palanca lo sigue; el acelerador no se mueve", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 }, "c172");
  const acelerador = s.mandos.colectivo;
  s = { ...s, ap: pulsar(pulsar(pulsar(s.ap, "AP", s.e, s.sel), "ALT", s.e, s.sel), "HDG", s.e, { ...s.sel }), sel: { ...s.sel, hdg: (s.sel.hdg + 30) % 360 } };
  for (let i = 0; i < 1500; i++) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.ap.vert, "ALT");
  assert.ok(Math.abs(difAngulo(s.e.rumboV - 7.3, s.sel.hdg)) < 3, `rumbo ${s.e.rumboV - 7.3} vs ${s.sel.hdg}`);
  assert.ok(Math.abs(s.e.altFt - 8000) <= 60, `alt ${s.e.altFt}`);
  assert.ok(Math.abs(s.e.cabeceo - aObjetivos(s.mandos, C172).cabeceo) < 1, "la palanca sigue al cabeceo del AP");
  assert.equal(s.mandos.colectivo, acelerador);
});

test("C172: al desconectarse el AP por velocidad baja la palanca va al centro y, sin tocar nada, no entra en pérdida", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 }, "c172");
  s = { ...s, ap: pulsar(pulsar(s.ap, "AP", s.e, s.sel), "ALT", s.e, s.sel), mandos: { ...s.mandos, colectivo: 0 } };
  let i = 0;
  while (s.ap.ap && i++ < 6000) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.ap.ap, false);
  assert.equal(s.ap.aviso, AVISO_VELOCIDAD_BAJA);
  assert.equal(s.mandos.cy, 0);
  let minIas = Infinity;
  for (let j = 0; j < 30 / 0.02; j++) {
    s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
    minIas = Math.min(minIas, s.e.ias);
  }
  assert.ok(minIas > C172.vs1, `IAS mínima ${minIas}`);
});

test("bocinaActiva: solo en el C172, con aviso de pérdida y sin pausa", () => {
  const lento = (x: Sim): Sim => ({ ...x, e: { ...x.e, ias: 45 } });
  const aire = lento(inicio(gdl, { vor, distNm: 10, altFt: 8000 }, "c172"));
  assert.equal(bocinaActiva(aire), true);
  assert.equal(bocinaActiva({ ...aire, pausa: true }), false);
  assert.equal(bocinaActiva(lento(inicio(gdl, { vor, distNm: 10, altFt: 8000 }))), false);
  assert.equal(bocinaActiva(inicio(gdl, { vor, distNm: 10, altFt: 8000 }, "c172")), false);
});

test("pasosPendientes con rapidez: ×4 da cuatro veces los pasos; el tope de 0.1 s también se multiplica", () => {
  assert.equal(pasosPendientes(0, 0.02, 4).pasos, 4);
  assert.equal(pasosPendientes(0, 0.02, 8).pasos, 8);
  assert.equal(pasosPendientes(0, 5, 8).pasos, 40);
  assert.equal(pasosPendientes(0, 0.02).pasos, 1);
});

test("A36 en el aire: arranca a 120 kt con el tren arriba y sostiene la altitud", () => {
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 }, "a36");
  assert.equal(s.e.ias, 120);
  assert.equal(s.tren, false);
  for (let i = 0; i < 1000; i++) s = avanzar(s, nada, [vor], sinSuelo, 5016, 7.3);
  assert.ok(Math.abs(s.e.altFt - 8000) <= 150, `alt ${s.e.altFt}`);
});

test("L baja el tren debajo de Vle y lo sube en el aire; en tierra no sube; el C172 no tiene", () => {
  const l = new Set(["KeyL"]);
  let s = inicio(gdl, { vor, distNm: 10, altFt: 8000 }, "a36");
  s = { ...s, e: { ...s.e, ias: 170 } };
  s = avanzar(s, l, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.tren, false, "arriba de Vle no baja");
  s = avanzar({ ...s, e: { ...s.e, ias: 120 } }, nada, [vor], sinSuelo, 5016, 7.3);
  s = avanzar(s, l, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.tren, true);
  s = avanzar(s, l, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.tren, true, "una pulsación, un cambio");
  s = avanzar(avanzar(s, nada, [vor], sinSuelo, 5016, 7.3), l, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.tren, false);
  const tierra = avanzar(inicio(cabecera, undefined, "pa34"), l, [vor], sinSuelo, 5016, 7.3);
  assert.equal(tierra.tren, true);
  const c = avanzar(inicio(gdl, { vor, distNm: 10, altFt: 8000 }, "c172"), l, [vor], sinSuelo, 5016, 7.3);
  assert.equal(c.tren, true);
});

test("PA-34 en tierra despega con potencia y elevador, como el C172", () => {
  let s = { ...inicio(cabecera, undefined, "pa34"), mandos: { cx: 0, cy: 0, colectivo: 1, pedales: 0 } };
  let i = 0;
  while (s.e.enTierra && i++ < 3000) s = avanzar({ ...s, mandos: { ...s.mandos, colectivo: 1, cy: s.e.ias >= 75 ? -0.6 : 0 } }, nada, [vor], sinSuelo, 5016, 7.3);
  assert.equal(s.e.enTierra, false);
  assert.ok(s.e.ias >= 70, `despegó a ${s.e.ias} kt`);
});
