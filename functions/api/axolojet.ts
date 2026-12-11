// Intermediario del resumen público de Axolojet (axolojetva.com/api/horas.php) para el Centro de mando.
// Axolojet no envía cabeceras CORS, así que el navegador no puede pedirlo directo. Se guarda 30 min en la caché de Cloudflare
// y se devuelve solo lo que el Centro usa (sin el mapa, que pesa). Axolojet a veces tarda al recalcular: espera hasta 15 s.
const ORIGEN = "https://axolojetva.com/api/horas.php";
const UA = { "user-agent": "VillanuevaAviation/1.0 (+https://villanueva-aviation.pages.dev)" };

const json = (cuerpo: unknown, status = 200) =>
  new Response(JSON.stringify(cuerpo), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": status === 200 ? "public, max-age=1800" : "no-store" },
  });

export const onRequestGet = async ({ request, waitUntil }: { request: Request; waitUntil: (p: Promise<unknown>) => void }) => {
  const cache = (globalThis as unknown as { caches: { default: Cache } }).caches.default;
  const clave = new Request(new URL("/api/axolojet", request.url).toString());
  const guardada = await cache.match(clave);
  if (guardada) return guardada;
  try {
    const r = await fetch(ORIGEN, { headers: UA, signal: AbortSignal.timeout(15000) });
    // El JSON viene de Axolojet: se toma solo lo conocido y lo demás se descarta.
    const d = r.ok ? ((await r.json()) as { ok?: boolean; total?: unknown; mes?: unknown; actualizado?: unknown; tablas?: { meses?: unknown[]; historico?: unknown[] }; estadisticas?: { aterrizajes?: { masSuave?: unknown; mes?: unknown[] }; records?: unknown } }) : null;
    if (!d?.ok || !d.tablas) return json({ error: "Axolojet no respondió" }, 502);
    const e = d.estadisticas ?? {};
    const respuesta = json({
      total: d.total,
      mes: d.mes,
      tablas: { meses: d.tablas.meses ?? [], historico: d.tablas.historico ?? [] },
      aterrizajes: { masSuave: e.aterrizajes?.masSuave, mes: e.aterrizajes?.mes ?? [] },
      records: e.records ?? {},
      actualizado: d.actualizado ?? null,
    });
    waitUntil(cache.put(clave, respuesta.clone()));
    return respuesta;
  } catch (e) {
    console.log("axolojet: sin respuesta", String(e));
    return json({ error: "Axolojet no respondió" }, 502);
  }
};
