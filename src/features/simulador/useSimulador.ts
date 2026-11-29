// Corre la física a 50 Hz fuera del render de React (requestAnimationFrame + paso fijo) y publica
// una foto del estado a la UI como mucho 30 veces por segundo.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { avanzar, inicio, pasosPendientes, type Sim } from "./bucle.ts";
import type { AeropuertoSim, DatosPais } from "./datos.ts";
import { aeropuertosCerca, sueloPistas } from "./pistas.ts";
import type { Terreno } from "./terreno.ts";

export type Arranque = {
  args: Parameters<typeof inicio>;
  ajustar?: (s: Sim) => Sim; // radios, viento… del lugar elegido
  decl: number; // ponytail: declinación del VOR más cercano al inicio; recalcular si se vuela muy lejos
  respaldoFt: number; // suelo si no hay terreno
};

export function useSimulador(datos: DatosPais | null, arranque: Arranque | null, terrenoRef: { current: Terreno | null }) {
  const sim = useRef<Sim | null>(null);
  const publicado = useRef<Sim | null>(null);
  const oyentes = useRef(new Set<() => void>());
  const oyentesMuestras = useRef(new Set<(s: Sim, t: number) => void>());
  const [teclas] = useState(() => new Set<string>());
  // Rapidez de la simulación (×1, ×2, ×4, ×8): vuelve a ×1 con cada arranque (vuelo nuevo o Reiniciar).
  const rapidezRef = useRef(1);
  const [rapidezDe, setRapidezDe] = useState<{ de: Arranque | null; r: number }>({ de: null, r: 1 });
  const rapidez = rapidezDe.de === arranque ? rapidezDe.r : 1;
  const setRapidez = useCallback(
    (r: number) => {
      rapidezRef.current = r;
      setRapidezDe({ de: arranque, r });
    },
    [arranque],
  );
  // Reloj de las muestras del instructor: corre con la rapidez, así las razones (°/s, ft/min) salen bien.
  const reloj = useRef(0);
  // Pistas cerca (se recalculan cada segundo): dentro de una, el suelo es plano a la elevación del aeropuerto.
  const cerca = useRef<AeropuertoSim[]>([]);
  const sueloEn = useCallback(
    (lat: number, lon: number) => sueloPistas(cerca.current, lat, lon) ?? terrenoRef.current?.alturaEn(lat, lon) ?? null,
    [terrenoRef],
  );

  const publicar = useCallback(() => {
    publicado.current = sim.current;
    for (const o of oyentes.current) o();
  }, []);

  useEffect(() => {
    if (!arranque || !datos) return;
    const s0 = inicio(...arranque.args);
    sim.current = arranque.ajustar ? arranque.ajustar(s0) : s0;
    publicar();
    rapidezRef.current = 1;
    let id = 0;
    let antes = performance.now();
    let acumulado = 0;
    let ultimoAviso = 0;
    let ultimaMuestra = -Infinity;
    let ultimaCerca = -Infinity;
    const cuadro = (t: number) => {
      id = requestAnimationFrame(cuadro);
      // Pestaña oculta: no se acumula tiempo, así no hay salto al volver.
      if (document.hidden) {
        antes = t;
        return;
      }
      const dtReal = (t - antes) / 1000;
      const r = pasosPendientes(acumulado, dtReal, rapidezRef.current);
      reloj.current += Math.min(Math.max(0, dtReal), 0.1) * rapidezRef.current;
      antes = t;
      acumulado = r.resto;
      let s = sim.current!;
      if (t - ultimaCerca >= 1000) {
        ultimaCerca = t;
        cerca.current = aeropuertosCerca(datos.aeropuertos, s.e.lat, s.e.lon);
      }
      for (let i = 0; i < r.pasos; i++) s = avanzar(s, teclas, datos.vors, sueloEn, arranque.respaldoFt, arranque.decl);
      sim.current = s;
      // Muestras para el instructor a 10 Hz, con el reloj de arriba: no vuelve a cero al reiniciar y en pausa
      // siguen llegando (con pausa: true), como las del lector de MSFS. Pestaña oculta: ninguna (arriba).
      if (t - ultimaMuestra >= 100) {
        ultimaMuestra = t;
        for (const o of oyentesMuestras.current) o(s, reloj.current);
      }
      if (t - ultimoAviso >= 1000 / 30) {
        ultimoAviso = t;
        publicar();
      }
    };
    id = requestAnimationFrame(cuadro);
    return () => cancelAnimationFrame(id);
  }, [arranque, datos, teclas, sueloEn, publicar]);

  const suscribir = useCallback((o: () => void) => {
    oyentes.current.add(o);
    return () => oyentes.current.delete(o);
  }, []);
  const foto = useSyncExternalStore(suscribir, () => publicado.current);
  /** Recibe el estado y el reloj (s) cada 100 ms mientras la pestaña está visible. */
  const suscribirMuestras = useCallback((o: (s: Sim, t: number) => void) => {
    oyentesMuestras.current.add(o);
    return () => {
      oyentesMuestras.current.delete(o);
    };
  }, []);
  const leer = useCallback(() => sim.current!, []);
  const leerEstado = useCallback(() => sim.current!.e, []);
  const accion = useCallback(
    // `avisar = false` para entradas muy frecuentes (ratón): el bucle publica a 30 Hz de todos modos.
    (f: (s: Sim) => Sim, avisar = true) => {
      if (!sim.current) return;
      sim.current = f(sim.current);
      if (avisar) publicar();
    },
    [publicar],
  );
  return { sim: foto, leer, leerEstado, accion, teclas, suscribirMuestras, sueloEn, rapidez, setRapidez };
}
