// El simulador web de Villanueva (/simulador) como fuente del instructor. Puro.
import type { Aeronave } from "../simulador/bucle.ts";
import type { Muestra } from "./evaluador.ts";

/** El título del «avión» en cada muestra del simulador web; cabe en la columna `avion` (20 caracteres). */
export const TITULO_SIM_WEB = "H135 simulador web";
/** El avión del simulador web. Sin checklist aunque diga «C172»; sus velocidades sí se califican. */
export const TITULO_SIM_WEB_AVION = "C172 simulador web";
export const tituloSimWeb = (a: Aeronave) => (a === "c172" ? TITULO_SIM_WEB_AVION : TITULO_SIM_WEB);

export const esSimWeb = (m: Muestra) => m.titulo === TITULO_SIM_WEB || m.titulo === TITULO_SIM_WEB_AVION;

/** En el checkride del simulador web, el AP que mueve la aeronave (HDG, NAV, APR, ALT, VS, IAS) anula. MSFS no cambia. */
export const anulaPorAp = (m: Muestra, modo: "practica" | "checkride") => esSimWeb(m) && modo === "checkride" && !!m.autopiloto && !m.enTierra;

export const MOTIVO_AP = {
  es: "Usaste el piloto automático en el checkride: no se califica.",
  en: "You used the autopilot in the checkride: it is not graded.",
};
