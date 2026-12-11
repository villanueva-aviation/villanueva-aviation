import { fetchTodasReservas } from "../admin/reservas";
import { fetchReportes } from "../reportes/reportes";
import { contarVuelosPendientes } from "../practica/vuelosPractica";
import { contarPorRevisar } from "../instructor/intentos";
import { contarGraduadosPorReconocer } from "../progress/graduacionTeoria";
import type { DatosSitio } from "./hoy.ts";

/** Todo lo del sitio que alimenta el radar. Si una consulta falla, esa parte queda vacía y lo demás se muestra. */
export async function fetchDelSitio(): Promise<DatosSitio> {
  const o = <T,>(p: Promise<T>, vacio: T) => p.catch(() => vacio);
  const [reservas, reportes, vuelos, maniobras, graduados] = await Promise.all([
    o(fetchTodasReservas(), []),
    o(fetchReportes(), []),
    o(contarVuelosPendientes(), 0),
    o(contarPorRevisar(), 0),
    o(contarGraduadosPorReconocer(), 0),
  ]);
  return { reservas, reportes, vuelos, maniobras, graduados };
}
