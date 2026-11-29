// Cifras de cada avión para el modelo de equilibrio (aproximadas a sus manuales, para práctica de instrumentos).
// Otro avión es otra ficha: `pasoAvion` no cambia. Flaps en pasos de 10° para todos (ponytail: el A36 usa 15/30 y el
// PA-34 10/25/40; ajustar los pasos si alguien practica con las marcas reales).
export type FichaAvion = {
  nombre: string;
  matricula: string;
  final: number; // kt IAS en final con flaps abajo (para la guía)
  enAire: number; // kt IAS al empezar en el aire sobre un VOR
  vle?: number; // tren retráctil: bajarlo solo hasta aquí (sin vle = tren fijo)
  cdTren?: number; // resistencia del tren abajo: cdTren · IAS²
  vs0: number; // kt IAS, pérdida con flaps 30
  vs1: number; // kt IAS, pérdida limpio
  vr: number;
  vy: number;
  vno: number;
  vne: number;
  vfe10: number; // flaps 10° hasta aquí
  vfe30: number; // flaps 20–30° hasta aquí
  cabeceoMax: number; // grados, nariz abajo
  cabeceoArribaMax: number; // grados, nariz arriba
  inclinacionMax: number;
  pesoLb: number;
  // Afinación del modelo (aceleraciones en kt/s).
  tauActitud: number; // s
  alfaPerdida: number; // grados de ataque en Vs
  incidencia: number; // grados del ala sobre el eje del avión
  potencia: number; // empuje × velocidad a potencia completa al nivel del mar (kt²/s)
  empujeVmin: number; // kt: abajo de esto el empuje ya no crece (empuje estático)
  cd0: number; // resistencia parásita: cd0 · IAS²
  ci: number; // resistencia inducida: ci / IAS² (× factor de carga²)
  cdFlaps: number; // resistencia de flaps 30°: cdFlaps · IAS²
  friccion: number; // rodaje
  frenos: number;
};

export const C172: FichaAvion = {
  nombre: "C172",
  matricula: "XB-VNA",
  final: 65,
  enAire: 90,
  vs0: 40,
  vs1: 48,
  vr: 55,
  vy: 74,
  vno: 129,
  vne: 163,
  vfe10: 110,
  vfe30: 85,
  cabeceoMax: 15,
  cabeceoArribaMax: 20,
  inclinacionMax: 30,
  pesoLb: 2300,
  tauActitud: 1,
  alfaPerdida: 15,
  incidencia: 1.5,
  potencia: 251,
  empujeVmin: 45,
  cd0: 1.02e-4,
  ci: 5783,
  cdFlaps: 2.4e-4,
  friccion: 0.4,
  frenos: 6,
};

/** Bonanza A36: monomotor de 300 hp, tren retráctil, unos 155 kt de crucero bajo. */
export const A36: FichaAvion = {
  nombre: "A36",
  matricula: "XB-BNZ",
  final: 85,
  enAire: 120,
  vle: 154,
  cdTren: 1.7e-5,
  vs0: 59,
  vs1: 67,
  vr: 75,
  vy: 96,
  vno: 165,
  vne: 205,
  vfe10: 154,
  vfe30: 123,
  cabeceoMax: 15,
  cabeceoArribaMax: 20,
  inclinacionMax: 30,
  pesoLb: 3650,
  tauActitud: 1.2,
  alfaPerdida: 15,
  incidencia: 1.5,
  potencia: 400,
  empujeVmin: 55,
  cd0: 5.8e-5,
  ci: 11055,
  cdFlaps: 2.0e-4,
  friccion: 0.4,
  frenos: 6,
};

/** Seneca PA-34: bimotor (un acelerador para los dos, sin falla de motor), tren retráctil. */
export const PA34: FichaAvion = {
  nombre: "PA-34",
  matricula: "XB-SNV",
  final: 90,
  enAire: 120,
  vle: 140,
  cdTren: 2.0e-5,
  vs0: 61,
  vs1: 69,
  vr: 75,
  vy: 88,
  vno: 164,
  vne: 204,
  vfe10: 138,
  vfe30: 111,
  cabeceoMax: 15,
  cabeceoArribaMax: 20,
  inclinacionMax: 30,
  pesoLb: 4750,
  tauActitud: 1.3,
  alfaPerdida: 15,
  incidencia: 1.5,
  potencia: 530,
  empujeVmin: 55,
  cd0: 6.5e-5,
  ci: 12000,
  cdFlaps: 2.4e-4,
  friccion: 0.4,
  frenos: 6,
};

export type Avion = "c172" | "a36" | "pa34";
export const FICHAS: Record<Avion, FichaAvion> = { c172: C172, a36: A36, pa34: PA34 };

/** Velocidad de pérdida (IAS) con los flaps y la inclinación dados. */
export function vPerdida(f: FichaAvion, flaps: number, inclinacion: number): number {
  return (f.vs1 - ((f.vs1 - f.vs0) * flaps) / 30) / Math.sqrt(Math.cos((Math.abs(inclinacion) * Math.PI) / 180));
}

/** Un paso de flaps (0-10-20-30): subir siempre; bajar solo debajo de su Vfe (si no, se quedan). */
export function flapsSiguientes(f: FichaAvion, flaps: number, dir: 1 | -1, ias: number): number {
  const pedido = Math.min(30, Math.max(0, flaps + 10 * dir));
  if (pedido <= flaps) return pedido;
  return ias <= (pedido === 10 ? f.vfe10 : f.vfe30) ? pedido : flaps;
}
