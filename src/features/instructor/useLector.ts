import { useCallback, useEffect, useRef, useState } from "react";
import type { Muestra } from "./evaluador.ts";
import { continuarLectura, LECTOR_INICIAL, recibir } from "./lector.ts";
import { leerAeropuerto, type Aeropuerto } from "./aeropuertoSim.ts";
import { leerVors, type VorSim } from "./vorSim.ts";
import { useFuenteMuestras } from "./fuenteMuestras.ts";

export const URL_LECTOR = "http://127.0.0.1:8766/muestra";
const CADA_MS = 100;

export type EstadoLector = "sin-lector" | "sin-simulador" | "conectado";

/**
 * Lee el lector local cada 100 ms. Sigue leyendo con la pestaña oculta o la ventana tapada por MSFS:
 * Chrome frena el temporizador a ~1 s, y por eso pide `?desde=` la última muestra recibida y el lector
 * le manda todas las que se juntaron. `alRecibir` recibe cada lote nuevo, en orden.
 * Dentro del simulador web (FuenteMuestrasContext) toma sus muestras y no lee el lector local.
 */
export function useLector(alRecibir?: (muestras: Muestra[]) => void): {
  estado: EstadoLector;
  muestra: Muestra | null;
  aeropuerto: Aeropuerto | null;
  vors: VorSim[];
  continuarDesde: (t: number, guardadoMs: number) => void;
} {
  const fuente = useFuenteMuestras();
  const [estado, setEstado] = useState<EstadoLector>(fuente ? "sin-simulador" : "sin-lector");
  const [muestra, setMuestra] = useState<Muestra | null>(null);
  const [aeropuerto, setAeropuerto] = useState<Aeropuerto | null>(null);
  const [vors, setVors] = useState<VorSim[]>([]);
  const lecturaRef = useRef(LECTOR_INICIAL);
  const callback = useRef(alRecibir);
  callback.current = alRecibir;

  useEffect(() => {
    if (fuente) {
      let aero: Aeropuerto | null | undefined;
      let listaVors: VorSim[] | undefined;
      return fuente.suscribir((l) => {
        if (l.aeropuerto !== aero) setAeropuerto((aero = l.aeropuerto));
        if (l.vors !== listaVors) setVors((listaVors = l.vors));
        if (!l.muestras.length) return;
        setEstado("conectado");
        callback.current?.(l.muestras);
        setMuestra(l.muestras[l.muestras.length - 1]);
      });
    }
    let vivo = true;
    let timer: number | undefined;
    let aeropuertoCrudo = "null"; // para no volver a renderizar si no cambio
    let vorsCrudo = "[]";

    const leer = async () => {
      try {
        const lectura = lecturaRef.current;
        const url = lectura.desde === null ? URL_LECTOR : `${URL_LECTOR}?desde=${lectura.desde}`;
        const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(2000) });
        const json = (await res.json()) as { conectado: boolean; muestra: Muestra | null; muestras?: Muestra[]; aeropuerto?: unknown; vors?: unknown };
        if (!vivo) return;
        const crudo = JSON.stringify(json.aeropuerto ?? null);
        if (crudo !== aeropuertoCrudo) {
          aeropuertoCrudo = crudo;
          setAeropuerto(leerAeropuerto(json.aeropuerto));
        }
        const crudoVors = JSON.stringify(json.vors ?? []);
        if (crudoVors !== vorsCrudo) {
          vorsCrudo = crudoVors;
          setVors(leerVors(json.vors));
        }
        setEstado(json.conectado && json.muestra ? "conectado" : "sin-simulador");
        if (json.muestra) {
          const r = recibir(lecturaRef.current, json.muestra, json.muestras ?? [], Date.now());
          lecturaRef.current = r.estado;
          if (r.lote.length) {
            callback.current?.(r.lote);
            setMuestra(r.lote[r.lote.length - 1]);
          }
        }
      } catch {
        if (vivo) setEstado("sin-lector");
      }
      if (vivo) timer = window.setTimeout(leer, CADA_MS);
    };

    leer();
    return () => {
      vivo = false;
      window.clearTimeout(timer);
    };
  }, [fuente]);

  const continuarDesde = useCallback((t: number, guardadoMs: number) => {
    lecturaRef.current = continuarLectura(lecturaRef.current, t, guardadoMs);
  }, []);
  return { estado, muestra, aeropuerto, vors, continuarDesde };
}
