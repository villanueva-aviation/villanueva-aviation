import { useEffect, useRef, useState } from "react";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { agregarRastro, canalClase, type MuestraClase } from "./clase";

const EVENTO = "muestra";
const CADA_MS = 1000;

export type EstadoCanal = "apagado" | "conectando" | "compartiendo" | "error";

/*
 * La página del cadete queda detrás de MSFS en pantalla completa: el navegador la trata como oculta y,
 * tras 5 min, frena sus temporizadores a uno por minuto. Por eso el latido del canal y el envío de cada
 * segundo corren en Web Workers, que no se frenan así. Cliente aparte, solo para este canal, sin sesión.
 */
let cliente: SupabaseClient | null = null;
function clienteClase(): SupabaseClient {
  cliente ??= createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
    realtime: { worker: true },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "va-clase" },
  });
  return cliente;
}

/** Como setInterval, pero el reloj vive en un Worker. Sin Workers, setInterval normal. */
function cadaSegundo(f: () => void): () => void {
  if (typeof Worker === "undefined") {
    const id = window.setInterval(f, CADA_MS);
    return () => clearInterval(id);
  }
  const url = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${CADA_MS});`], { type: "text/javascript" }));
  const w = new Worker(url);
  w.onmessage = f;
  return () => {
    w.terminate();
    URL.revokeObjectURL(url);
  };
}

/** Cadete: con código, manda una muestra por segundo al canal de la clase. Sin código, cierra el canal. */
export function useCompartir(codigo: string | null, obtener: () => Promise<MuestraClase | null>): EstadoCanal {
  const [estado, setEstado] = useState<EstadoCanal>("apagado");
  const leer = useRef(obtener);
  leer.current = obtener;

  useEffect(() => {
    if (!codigo) {
      setEstado("apagado");
      return;
    }
    setEstado("conectando");
    const sb = clienteClase();
    const canal = sb.channel(canalClase(codigo), { config: { broadcast: { self: false, ack: false } } });
    let parar: (() => void) | undefined;
    let ocupado = false;
    canal.subscribe((s) => {
      if (s === "SUBSCRIBED") {
        setEstado("compartiendo");
        parar?.();
        parar = cadaSegundo(async () => {
          if (ocupado) return; // un lector lento no apila pedidos
          ocupado = true;
          try {
            const payload = await leer.current();
            if (payload) void canal.send({ type: "broadcast", event: EVENTO, payload });
          } finally {
            ocupado = false;
          }
        });
      } else if (s === "CHANNEL_ERROR" || s === "TIMED_OUT") setEstado("error");
    });
    return () => {
      parar?.();
      void sb.removeChannel(canal);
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
    const sb = clienteClase();
    const canal = sb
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
      void sb.removeChannel(canal);
    };
  }, [codigo]);

  return { estado, muestra, recibidaMs, rastro };
}
