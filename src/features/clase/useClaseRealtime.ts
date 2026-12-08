import { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { agregarRastro, canalClase, type MuestraClase } from "./clase";

const EVENTO = "muestra";
const CADA_MS = 1000;

export type EstadoCanal = "apagado" | "conectando" | "compartiendo" | "error";

/** Cadete: con código, manda una muestra por segundo al canal de la clase. Sin código, cierra el canal. */
export function useCompartir(codigo: string | null, obtener: () => MuestraClase | null): EstadoCanal {
  const [estado, setEstado] = useState<EstadoCanal>("apagado");
  const leer = useRef(obtener);
  leer.current = obtener;

  useEffect(() => {
    if (!codigo) {
      setEstado("apagado");
      return;
    }
    setEstado("conectando");
    const canal = supabase.channel(canalClase(codigo), { config: { broadcast: { self: false, ack: false } } });
    let timer: number | undefined;
    canal.subscribe((s) => {
      if (s === "SUBSCRIBED") {
        setEstado("compartiendo");
        clearInterval(timer);
        timer = window.setInterval(() => {
          const payload = leer.current();
          if (payload) void canal.send({ type: "broadcast", event: EVENTO, payload });
        }, CADA_MS);
      } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") setEstado("error");
    });
    return () => {
      clearInterval(timer);
      void supabase.removeChannel(canal);
    };
  }, [codigo]);

  return estado;
}

/** Erik: escucha el canal de la clase; guarda la última muestra, cuándo llegó y el rastro del avión. */
export function useVerClase(codigo: string | null): {
  estado: EstadoCanal;
  muestra: MuestraClase | null;
  recibidaMs: number | null;
  rastro: [number, number][];
} {
  const [estado, setEstado] = useState<EstadoCanal>("apagado");
  const [muestra, setMuestra] = useState<MuestraClase | null>(null);
  const [recibidaMs, setRecibidaMs] = useState<number | null>(null);
  const [rastro, setRastro] = useState<[number, number][]>([]);

  useEffect(() => {
    setMuestra(null);
    setRecibidaMs(null);
    setRastro([]);
    if (!codigo) {
      setEstado("apagado");
      return;
    }
    setEstado("conectando");
    const canal = supabase
      .channel(canalClase(codigo))
      .on("broadcast", { event: EVENTO }, ({ payload }) => {
        const m = payload as MuestraClase;
        setMuestra(m);
        setRecibidaMs(Date.now());
        setRastro((r) => agregarRastro(r, m.lat !== undefined && m.lon !== undefined ? [m.lat, m.lon] : null));
      })
      .subscribe((s) => {
        if (s === "SUBSCRIBED") setEstado("compartiendo");
        else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") setEstado("error");
      });
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [codigo]);

  return { estado, muestra, recibidaMs, rastro };
}
