// El vuelo de demostración de la página /instructor: un viraje escarpado simulado (lado 1 con una caída
// de 130 ft, lado 2 limpio) pasado por el instructor real, que da los mensajes, la calificación y el debriefing. Puro.
import type { Muestra, Resultado } from "./evaluador.ts";
import type { Linea } from "./explicacion.ts";
import { MANIOBRAS } from "./maniobras.ts";
import { simularManiobra } from "./simular.ts";
import { filtrarAviso, MEMORIA_VACIA } from "./voz.ts";

export interface EventoDemo { t: number; tipo: "orden" | "aviso"; texto: string; nivel?: "ambar" | "rojo" }

export interface DemoEscarpado {
  muestras: Muestra[];
  /** Ordenados por t. Texto escrito (para la pantalla); la voz le aplica `paraVoz`. */
  eventos: EventoDemo[];
  resultado: Resultado;
  debriefing: Linea[];
  marcas: { entrada: number; error: number; lado2: number; fin: number };
}

export function demoEscarpado(): DemoEscarpado {
  const def = MANIOBRAS["viraje-escarpado"];
  const muestras = simularManiobra({ caidaAltitud: { lado: 0, ft: 130, segundos: 6, enGrados: 90 } });
  const eventos: EventoDemo[] = [];
  let ev = def.armar(muestras[0], 3); // nivel 3: tolerancias de checkride (±100 ft); en el 2 la caída de 130 ft no sale
  let pasoAntes: string | null = null;
  let mem = MEMORIA_VACIA;
  for (const m of muestras.slice(1)) {
    ev = def.avanzar(ev, m);
    const paso = def.paso(ev, m);
    const orden = def.orden(pasoAntes, paso, ev, "es");
    pasoAntes = paso;
    if (orden) eventos.push({ t: m.t, tipo: "orden", texto: orden });
    const aviso = def.aviso(ev, m, "practica", "es");
    const f = filtrarAviso(mem, aviso, m.t);
    mem = f.mem;
    if (f.decir && aviso) eventos.push({ t: m.t, tipo: "aviso", texto: f.decir, nivel: aviso.nivel });
  }
  const resultado = def.resultado(ev);
  if (!resultado) throw new Error("el demo del viraje escarpado no terminó");
  const [l1, l2] = resultado.lados;
  return {
    muestras,
    eventos,
    resultado,
    debriefing: def.explicar(resultado, "es"),
    marcas: { entrada: l1.entrada.t, error: l1.fuera.altitud[0].inicio, lado2: l2.entrada.t, fin: muestras[muestras.length - 1].t },
  };
}
