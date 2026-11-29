import { test } from "node:test";
import assert from "node:assert/strict";
import { A36, C172, flapsSiguientes, PA34, vPerdida, type FichaAvion } from "./fichaAvion.ts";
import { sigma, type Estado, type Objetivos } from "./modelo.ts";
import { ajusteNivelado, avisoPerdida, pasoAvion } from "./modeloAvion.ts";

const DT = 0.02;
const CALMA = { dir: 0, kt: 0 };
const en = (x: Partial<Estado>): Estado => ({ lat: 20, lon: -103, altFt: 0, ias: 0, gs: 0, vs: 0, cabeceo: 0, inclinacion: 0, rumboV: 0, track: 0, vLat: 0, colectivo: 0, enTierra: false, bola: 0, ...x });
const mando = (x: Partial<Objetivos>): Objetivos => ({ cabeceo: 0, inclinacion: 0, colectivo: 0, pedales: 0, ...x });

/** Vuela `seg` segundos con `m(e)` (suelo 0, sin viento) y devuelve el último estado. `cada` ve cada paso. */
function volar(e: Estado, seg: number, m: (e: Estado) => Objetivos, flaps = 0, frenos = false, cada?: (e: Estado, t: number) => void): Estado {
  for (let i = 0; i < seg / DT; i++) {
    e = pasoAvion(e, m(e), C172, flaps, frenos, CALMA, 0, DT);
    cada?.(e, i * DT);
  }
  return e;
}
/** Mando de prueba: el cabeceo pedido sigue una velocidad (o una VS) con una P simple, como haría un piloto. */
function sostenerVel(ias: number, potencia: number) {
  let base = 2;
  return (e: Estado) => {
    base += 0.004 * (e.ias - ias);
    return mando({ cabeceo: Math.max(-15, Math.min(20, base + 0.4 * (e.ias - ias))), colectivo: potencia });
  };
}
function sostenerVs(potencia: number) {
  let base = 2;
  return (e: Estado) => {
    base -= 0.00005 * e.vs;
    return mando({ cabeceo: Math.max(-15, Math.min(20, base - 0.003 * e.vs)), colectivo: potencia });
  };
}

test("velocidades de pérdida: 48 limpio, 40 con flaps 30, más con inclinación", () => {
  assert.equal(vPerdida(C172, 0, 0), 48);
  assert.equal(vPerdida(C172, 30, 0), 40);
  assert.ok(Math.abs(vPerdida(C172, 0, 30) - 51.6) < 0.2);
});

test("flaps: no bajan arriba de Vfe; suben siempre", () => {
  assert.equal(flapsSiguientes(C172, 0, 1, 115), 0);
  assert.equal(flapsSiguientes(C172, 0, 1, 100), 10);
  assert.equal(flapsSiguientes(C172, 10, 1, 95), 10);
  assert.equal(flapsSiguientes(C172, 10, 1, 80), 20);
  assert.equal(flapsSiguientes(C172, 30, -1, 120), 20);
  assert.equal(flapsSiguientes(C172, 30, 1, 60), 30);
});

test("a Vy con potencia completa sube 550–850 ft/min al nivel del mar", () => {
  const e = volar(en({ altFt: 1000, ias: 74 }), 120, sostenerVel(74, 1));
  assert.ok(Math.abs(e.ias - 74) < 2, `ias ${e.ias}`);
  assert.ok(e.vs >= 550 && e.vs <= 850, `vs ${e.vs}`);
});

test("a 8,000 ft sube menos que al nivel del mar", () => {
  const bajo = volar(en({ altFt: 0, ias: 74 }), 60, sostenerVel(74, 1));
  const alto = volar(en({ altFt: 8000, ias: 74 }), 60, sostenerVel(74, 1));
  assert.ok(alto.vs < 0.75 * bajo.vs, `${alto.vs} vs ${bajo.vs}`);
});

test("crucero: 75 % de potencia nivelado da 100–120 kt", () => {
  const e = volar(en({ altFt: 3000, ias: 100 }), 180, sostenerVs(0.75));
  assert.ok(Math.abs(e.vs) < 100, `vs ${e.vs}`);
  assert.ok(e.ias >= 100 && e.ias <= 120, `ias ${e.ias}`);
});

test("ralentí a 65 kt baja 500–900 ft/min", () => {
  const e = volar(en({ altFt: 8000, ias: 65 }), 60, sostenerVel(65, 0));
  assert.ok(e.vs >= -900 && e.vs <= -500, `vs ${e.vs}`);
});

test("ajusteNivelado a 90 kt sostiene la altitud ±100 ft por 30 s", () => {
  const a = ajusteNivelado(C172, 90, 6000);
  const e = volar(en({ altFt: 6000, ias: 90, cabeceo: a.cabeceo, colectivo: a.potencia }), 30, () => mando({ cabeceo: a.cabeceo, colectivo: a.potencia }));
  assert.ok(Math.abs(e.altFt - 6000) <= 100, `alt ${e.altFt}`);
  assert.ok(Math.abs(e.ias - 90) < 5, `ias ${e.ias}`);
});

test("pérdida: ralentí y nariz arriba → avisa antes de Vs y luego baja la nariz", () => {
  let aviso: number | null = null;
  let entrada: { t: number; cabeceo: number } | null = null;
  let despues: Estado | null = null;
  volar(en({ altFt: 6000, ias: 70, cabeceo: 5 }), 60, () => mando({ cabeceo: 15 }), 0, false, (e, t) => {
    if (aviso === null && avisoPerdida(C172, e, 0)) aviso = e.ias;
    if (!entrada && e.ias < 48) entrada = { t, cabeceo: e.cabeceo };
    if (entrada && !despues && t >= entrada.t + 3) despues = e;
  });
  assert.ok(aviso !== null && aviso >= 48 && aviso <= 53, `aviso a ${aviso}`);
  assert.ok(entrada && despues, "llegó a la pérdida");
  assert.ok(despues!.cabeceo <= entrada!.cabeceo - 5, `cabeceo ${entrada!.cabeceo} → ${despues!.cabeceo}`);
  assert.ok(despues!.vs < 0);
});

test("sin aviso de pérdida en tierra", () => {
  assert.equal(avisoPerdida(C172, en({ enTierra: true, ias: 20 }), 0), false);
});

test("carrera: potencia completa llega a Vr en 8–30 s sin despegar si no jala", () => {
  let tVr: number | null = null;
  let despego = false;
  volar(en({ enTierra: true }), 40, () => mando({ colectivo: 1 }), 0, false, (e, t) => {
    if (tVr === null && e.ias >= 55) tVr = t;
    if (!e.enTierra) despego = true;
  });
  assert.ok(tVr !== null && tVr >= 8 && tVr <= 30, `Vr a los ${tVr} s`);
  assert.equal(despego, false);
});

test("abajo de Vr no despega aunque jale", () => {
  const e = volar(en({ enTierra: true, ias: 45, gs: 45 }), 5, () => mando({ cabeceo: 20 }));
  assert.equal(e.enTierra, true);
  assert.ok(e.cabeceo < 1);
});

test("a Vr jalando despega y sube", () => {
  let tAire: number | null = null;
  const e = volar(en({ enTierra: true, ias: 55, gs: 55 }), 10, () => mando({ cabeceo: 10, colectivo: 1 }), 0, false, (x, t) => {
    if (tAire === null && !x.enTierra) tAire = t;
  });
  assert.ok(tAire !== null && tAire <= 8, `despegó a los ${tAire} s`);
  assert.ok(e.vs > 300, `vs ${e.vs}`);
});

test("frenos: de 50 kt se detiene en menos de 12 s; sin frenos sigue arriba de 20 kt", () => {
  const conFrenos = volar(en({ enTierra: true, ias: 50, gs: 50 }), 12, () => mando({}), 0, true);
  assert.ok(conFrenos.gs < 1, `gs ${conFrenos.gs}`);
  const sinFrenos = volar(en({ enTierra: true, ias: 50, gs: 50 }), 12, () => mando({}));
  assert.ok(sinFrenos.gs > 20, `gs ${sinFrenos.gs}`);
});

test("en tierra el timón gira la nariz; en el aire solo mueve la bola", () => {
  const suelo = volar(en({ enTierra: true, ias: 15, gs: 15 }), 3, () => mando({ pedales: 1, colectivo: 0.2 }));
  assert.ok(suelo.rumboV > 10 && suelo.rumboV < 90, `rumbo ${suelo.rumboV}`);
  const a = ajusteNivelado(C172, 100, 5000);
  const aire = volar(en({ altFt: 5000, ias: 100, cabeceo: a.cabeceo }), 3, () => mando({ pedales: 1, cabeceo: a.cabeceo, colectivo: a.potencia }));
  assert.ok(Math.abs(aire.rumboV) < 0.5 || Math.abs(aire.rumboV - 360) < 0.5, `rumbo ${aire.rumboV}`);
  assert.ok(aire.bola > 0.3);
});

test("inclinación de 30° a 100 kt (TAS) vira a unos 6.3°/s, sin vuelo lateral", () => {
  const a = ajusteNivelado(C172, 100, 3000);
  let lateral = 0;
  const e0 = volar(en({ altFt: 3000, ias: 100, cabeceo: a.cabeceo, inclinacion: 30 }), 1, () => mando({ cabeceo: a.cabeceo, inclinacion: 30, colectivo: a.potencia }));
  const e1 = volar(e0, 2, () => mando({ cabeceo: a.cabeceo, inclinacion: 30, colectivo: a.potencia }), 0, false, (e) => (lateral = Math.max(lateral, Math.abs(e.vLat))));
  const razon = (((e1.rumboV - e0.rumboV + 360) % 360) / 2);
  // 1091·tan(30°)/TAS, con la TAS a 3,000 ft.
  const esperada = (1091 * Math.tan(Math.PI / 6)) / (e1.ias / Math.sqrt(sigma(e1.altFt)));
  assert.ok(Math.abs(razon - esperada) < 0.3 && esperada > 5.5, `razón ${razon}, esperada ${esperada}`);
  assert.equal(lateral, 0);
});

test("al tocar el suelo queda en tierra sin rebotar", () => {
  let toco: number | null = null;
  const e = volar(en({ altFt: 50, ias: 65 }), 15, () => mando({}), 0, false, (x, t) => {
    if (toco === null && x.enTierra) toco = t;
  });
  assert.ok(toco !== null, "tocó");
  assert.equal(e.enTierra, true);
  assert.equal(e.vs, 0);
  assert.equal(e.altFt, 0);
});

// Aviones más rápidos: mismas pruebas con su ficha (tren arriba, como en las cifras de ascenso y crucero).
function volarCon(f: FichaAvion, e: Estado, seg: number, m: (e: Estado) => Objetivos): Estado {
  for (let i = 0; i < seg / DT; i++) e = pasoAvion(e, m(e), f, 0, false, CALMA, 0, DT, false);
  return e;
}
for (const [f, vs, crucero] of [[A36, [1000, 1400], [140, 165]], [PA34, [1300, 1800], [140, 165]]] as const) {
  test(`${f.nombre}: a Vy con potencia completa sube ${vs[0]}–${vs[1]} ft/min al nivel del mar`, () => {
    const e = volarCon(f, en({ altFt: 1000, ias: f.vy }), 120, sostenerVel(f.vy, 1));
    assert.ok(Math.abs(e.ias - f.vy) < 3, `ias ${e.ias}`);
    assert.ok(e.vs >= vs[0] && e.vs <= vs[1], `vs ${e.vs}`);
  });
  test(`${f.nombre}: 75 % nivelado a 3,000 ft da ${crucero[0]}–${crucero[1]} kt, más que el C172`, () => {
    const e = volarCon(f, en({ altFt: 3000, ias: 150 }), 240, sostenerVs(0.75));
    assert.ok(Math.abs(e.vs) < 100, `vs ${e.vs}`);
    assert.ok(e.ias >= crucero[0] && e.ias <= crucero[1], `ias ${e.ias}`);
  });
  test(`${f.nombre}: ajusteNivelado a 120 kt sostiene la altitud`, () => {
    const a = ajusteNivelado(f, 120, 6000);
    const e = volarCon(f, en({ altFt: 6000, ias: 120, cabeceo: a.cabeceo, colectivo: a.potencia }), 30, () => mando({ cabeceo: a.cabeceo, colectivo: a.potencia }));
    assert.ok(Math.abs(e.altFt - 6000) <= 100, `alt ${e.altFt}`);
  });
  test(`${f.nombre}: carrera a Vr en 8–30 s con potencia completa`, () => {
    let t = 0;
    let e = en({ enTierra: true });
    while (e.ias < f.vr && t < 40) {
      e = pasoAvion(e, mando({ colectivo: 1 }), f, 0, false, CALMA, 0, DT);
      t += DT;
    }
    assert.ok(t >= 8 && t <= 30, `Vr a los ${t} s`);
  });
}

test("fichas rápidas: pérdida y límites de sus manuales", () => {
  assert.equal(vPerdida(A36, 0, 0), A36.vs1);
  assert.equal(vPerdida(PA34, 30, 0), PA34.vs0);
  assert.ok(A36.vle! > A36.vfe30 && PA34.vle! > PA34.vfe30);
  assert.equal(C172.vle, undefined);
});

test("tren abajo: el A36 al 75 % vuela más lento que con el tren arriba", () => {
  const volarTren = (tren: boolean) => {
    let e = en({ altFt: 3000, ias: 150 });
    const m = sostenerVs(0.75);
    for (let i = 0; i < 240 / DT; i++) e = pasoAvion(e, m(e), A36, 0, false, CALMA, 0, DT, tren);
    return e.ias;
  };
  const arriba = volarTren(false);
  const abajo = volarTren(true);
  assert.ok(arriba - abajo > 8, `arriba ${arriba}, abajo ${abajo}`);
});

test("aterrizar con el tren arriba: se arrastra sobre la panza, se detiene y no despega", () => {
  let e = en({ enTierra: true, ias: 80, gs: 80, cabeceo: 5 });
  for (let i = 0; i < 6 / DT; i++) e = pasoAvion(e, mando({ colectivo: 1, cabeceo: 12 }), A36, 0, false, CALMA, 0, DT, false);
  assert.equal(e.enTierra, true);
  assert.ok(e.gs < 5, `gs ${e.gs}`);
});
