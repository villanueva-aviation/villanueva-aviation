// Cifras del avión para el modelo de equilibrio (aproximadas al C172S, para práctica de instrumentos).
// Otro avión (C152…) es otra ficha: `pasoAvion` no cambia.
export type FichaAvion = {
  nombre: string;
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
