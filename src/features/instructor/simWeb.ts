// El simulador web de Villanueva (/simulador) como fuente del instructor. Puro.
import type { Aeronave } from "../simulador/bucle.ts";
import { FICHAS, type FichaAvion } from "../simulador/fichaAvion.ts";
import type { Muestra } from "./evaluador.ts";

/** El título del «avión» en cada muestra del simulador web; cabe en la columna `avion` (20 caracteres). */
export const TITULO_SIM_WEB = "H135 simulador web";
/** Los aviones del simulador web («C172 simulador web», «A36…», «PA-34…»). Sin checklist aunque digan «C172». */
export const TITULO_SIM_WEB_AVION = "C172 simulador web";
export const tituloSimWeb = (a: Aeronave) => (a === "h135" ? TITULO_SIM_WEB : `${FICHAS[a].nombre} simulador web`);
/** La ficha del avión del simulador web con ese título, o null si no es uno. */
export const fichaWeb = (titulo: string): FichaAvion | null => Object.values(FICHAS).find((f) => `${f.nombre} simulador web` === titulo) ?? null;

export const esSimWeb = (m: Muestra) => m.titulo === TITULO_SIM_WEB || !!fichaWeb(m.titulo);

/** En el checkride del simulador web, el AP que mueve la aeronave (HDG, NAV, APR, ALT, VS, IAS) anula. MSFS no cambia. */
export const anulaPorAp = (m: Muestra, modo: "practica" | "checkride") => esSimWeb(m) && modo === "checkride" && !!m.autopiloto && !m.enTierra;

export const MOTIVO_AP = {
  es: "Usaste el piloto automático en el checkride: no se califica.",
  en: "You used the autopilot in the checkride: it is not graded.",
};
