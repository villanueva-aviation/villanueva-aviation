// Reglas del reporte de problemas: sin Supabase, para poder probarlas.

const MIN = 10;
const MAX = 2000;
const MAX_PAGINA = 200;

export function revisarDescripcion(texto: string): { ok: true; texto: string } | { ok: false; error: string } {
  const t = texto.trim();
  if (t.length < MIN) return { ok: false, error: "Cuéntanos un poco más: qué hiciste y qué pasó." };
  return { ok: true, texto: t.slice(0, MAX) };
}

/** La página donde estaba el cadete (?desde=), solo si es una ruta de este sitio. */
export function paginaDesde(busqueda: string): string | null {
  const p = new URLSearchParams(busqueda).get("desde") ?? "";
  return p.startsWith("/") && !p.startsWith("//") ? p.slice(0, MAX_PAGINA) : null;
}
