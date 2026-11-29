// Modelo de vuelo del avión (opción A, de equilibrio, como el del H135): el elevador pide cabeceo, los alerones
// inclinación y el acelerador potencia. La trayectoria es cabeceo − ángulo de ataque (que crece al bajar la
// velocidad); la velocidad sale de empuje − resistencia − g·sen(trayectoria). Mismo `Estado` que el H135:
// `colectivo` es el acelerador y `vLat` siempre 0.
import { difAngulo } from "../home/navGeo.ts";
import { vPerdida, type FichaAvion } from "./fichaAvion.ts";
import { sigma, type Estado, type Objetivos, type Viento } from "./modelo.ts";

const RAD = Math.PI / 180;
const G = 19.07; // kt/s
const FPM_POR_KT = 101.27;
const NM_POR_GRADO = 60;
const ALFA_CERO = -2; // ángulo de ataque sin sustentación, limpio
const PANZA = 20; // kt/s de frenado al arrastrarse sin tren
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const hacia = (v: number, obj: number, tau: number, dt: number) => v + (obj - v) * Math.min(1, dt / tau);

/** Ángulo de ataque que sostiene el peso (× factor de carga) a esa IAS. Los flaps bajan el de sustentación cero. */
function alfaRequerido(f: FichaAvion, flaps: number, ias: number, carga: number): number {
  const k = (f.alfaPerdida - ALFA_CERO) * f.vs1 ** 2;
  const cero30 = f.alfaPerdida - k / f.vs0 ** 2;
  const cero = ALFA_CERO + ((cero30 - ALFA_CERO) * flaps) / 30;
  return Math.min(25, cero + (k * carga) / Math.max(ias, 15) ** 2);
}

const empuje = (f: FichaAvion, potencia: number, s: number, tas: number) => (potencia * s * f.potencia) / Math.max(tas, f.empujeVmin);
const parasita = (f: FichaAvion, flaps: number, ias: number) => (f.cd0 + (f.cdFlaps * flaps) / 30) * ias ** 2;

export function avisoPerdida(f: FichaAvion, e: Estado, flaps: number): boolean {
  return !e.enTierra && e.ias < vPerdida(f, flaps, e.inclinacion) + 5;
}

/** Acelerador y cabeceo que sostienen esa IAS nivelado y con flaps arriba. */
export function ajusteNivelado(f: FichaAvion, ias: number, altFt: number): { potencia: number; cabeceo: number } {
  const s = sigma(altFt);
  const tas = ias / Math.sqrt(s);
  const resistencia = parasita(f, 0, ias) + f.ci / ias ** 2;
  return { potencia: clamp((resistencia * Math.max(tas, f.empujeVmin)) / (s * f.potencia), 0, 1), cabeceo: alfaRequerido(f, 0, ias, 1) - f.incidencia };
}

/** Cabeceo que da esa VS a esa IAS (para el piloto automático del avión). */
export function cabeceoPara(f: FichaAvion, flaps: number, e: Estado, vs: number): number {
  const tas = Math.max(e.ias / Math.sqrt(sigma(e.altFt)), 30);
  const gamma = Math.asin(clamp(vs / (tas * FPM_POR_KT), -0.5, 0.5)) / RAD;
  return alfaRequerido(f, flaps, e.ias, 1 / Math.cos(e.inclinacion * RAD)) - f.incidencia + gamma;
}

function mover(lat: number, lon: number, norte: number, este: number, dt: number) {
  const la = lat + (norte * dt) / 3600 / NM_POR_GRADO;
  return { lat: la, lon: lon + (este * dt) / 3600 / (NM_POR_GRADO * Math.cos(la * RAD)) };
}

/** `tren`: abajo (siempre en tren fijo). Arriba en tierra = sobre la panza: se arrastra hasta detenerse y no despega. */
export function pasoAvion(e: Estado, o: Objetivos, f: FichaAvion, flaps: number, frenos: boolean, viento: Viento, sueloFt: number, dt: number, tren = true): Estado {
  const cdTren = tren ? (f.cdTren ?? 0) : 0;
  const s = sigma(e.altFt);
  const raiz = Math.sqrt(s);
  const potencia = clamp(o.colectivo, 0, 1);

  // 1. Actitud. En tierra la nariz no sube hasta casi Vr; en pérdida baja sola.
  let cabObj = clamp(o.cabeceo, -f.cabeceoMax, f.cabeceoArribaMax);
  if (e.enTierra) cabObj = clamp(cabObj, 0, e.ias >= f.vr - 5 ? 12 : 0);
  else if (e.ias < vPerdida(f, flaps, e.inclinacion)) cabObj = Math.min(cabObj, -5);
  const cabeceo = hacia(e.cabeceo, cabObj, f.tauActitud, dt);
  const inclinacion = hacia(e.inclinacion, e.enTierra ? 0 : clamp(o.inclinacion, -f.inclinacionMax, f.inclinacionMax), f.tauActitud, dt);

  if (e.enTierra) {
    // 2. Carrera: la velocidad sobre el suelo es el estado; la IAS suma el viento de frente.
    const frente = viento.kt * Math.cos(difAngulo(e.rumboV, viento.dir) * RAD);
    const ias0 = Math.max(0, e.gs + frente);
    const roce = e.gs > 0 ? (tren ? f.friccion + (frenos ? f.frenos : 0) : PANZA) : 0;
    const gs = Math.max(0, e.gs + (empuje(f, potencia, s, ias0 / raiz) - parasita(f, flaps, ias0) - cdTren * ias0 ** 2 - roce) * dt);
    const ias = Math.max(0, gs + frente);
    // Rueda de nariz: gira con el timón, más rápido con más velocidad (hasta 20 °/s).
    const rumboV = (e.rumboV + o.pedales * Math.min(gs, 20) * dt + 360) % 360;
    const p = mover(e.lat, e.lon, gs * Math.cos(rumboV * RAD), gs * Math.sin(rumboV * RAD), dt);
    // Despega con Vr, rotado (elevador atrás) y el ala ya sosteniendo (trayectoria hacia arriba).
    const despega = tren && ias >= f.vr && cabeceo >= 3 && cabeceo + f.incidencia - alfaRequerido(f, flaps, ias, 1) > 0;
    return { ...p, altFt: sueloFt, ias, gs, vs: 0, cabeceo, inclinacion, rumboV, track: rumboV, vLat: 0, colectivo: o.colectivo, enTierra: !despega, bola: 0 };
  }

  // 2. Velocidad y trayectoria en el aire.
  const carga = 1 / Math.cos(inclinacion * RAD);
  const gamma = cabeceo + f.incidencia - alfaRequerido(f, flaps, e.ias, carga);
  const resistencia = parasita(f, flaps, e.ias) + cdTren * e.ias ** 2 + (f.ci * carga ** 2) / Math.max(e.ias, 20) ** 2;
  let tas = e.ias / raiz;
  tas = clamp(tas + (empuje(f, potencia, s, tas) - resistencia - G * Math.sin(gamma * RAD)) * dt, 0, (1.05 * f.vne) / raiz);
  const ias = tas * raiz;
  let vs = hacia(e.vs, tas * Math.sin(gamma * RAD) * FPM_POR_KT, 0.5, dt);

  // 3. Viraje coordinado; el timón en el aire solo mueve la bola.
  const rumboV = (e.rumboV + ((1091 * Math.tan(inclinacion * RAD)) / Math.max(tas, 30)) * dt + 360) % 360;
  const h = rumboV * RAD;
  const haciaViento = (viento.dir + 180) * RAD;
  const este = tas * Math.sin(h) + viento.kt * Math.sin(haciaViento);
  const norte = tas * Math.cos(h) + viento.kt * Math.cos(haciaViento);
  const gs = Math.hypot(este, norte);
  const track = gs > 0.1 ? (Math.atan2(este, norte) / RAD + 360) % 360 : e.track;
  const p = mover(e.lat, e.lon, norte, este, dt);

  // 4. Suelo: tocar es quedarse en tierra (sin daños).
  let altFt = e.altFt + (vs / 60) * dt;
  let enTierra = false;
  if (altFt <= sueloFt && vs <= 0) {
    altFt = sueloFt;
    vs = 0;
    enTierra = true;
  }
  return { ...p, altFt, ias, gs, vs, cabeceo, inclinacion, rumboV, track, vLat: 0, colectivo: o.colectivo, enTierra, bola: clamp(o.pedales * 0.5, -1, 1) };
}
