// Tours del Centro de mando: rutas fijas (tours.json, generado por scripts/generar-tours.mjs) + avance en Supabase.

export interface Parada { icao: string; lugar: string; paisId: string | null; lat: number; lon: number }
export interface Tramo { id: string; de: string; a: string; nm: number; min: number; avisos: string[] }
export interface Region { id: string; nombre: string; puntos: boolean; paradas: Parada[]; tramos: Tramo[] }
/** tramo_id → fecha en que se voló (AAAA-MM-DD). */
export type Volados = Map<string, string>;

export interface Resumen { visitadas: number; total: number; nm: number; min: number; siguiente: Tramo | null }

/** La parada de salida cuenta como visitada; cada tramo volado suma su destino. */
export function resumen(r: Region, volados: Volados): Resumen {
  const hechos = r.tramos.filter((t) => volados.has(t.id));
  return {
    visitadas: 1 + hechos.length,
    total: r.paradas.length,
    nm: hechos.reduce((s, t) => s + t.nm, 0),
    min: hechos.reduce((s, t) => s + t.min, 0),
    siguiente: r.tramos.find((t) => !volados.has(t.id)) ?? null,
  };
}

/** Ids de país (los del mapa) ya sellados: la salida de un tour cuenta solo cuando ese tour tiene avance. */
export function paisesVisitados(regiones: Region[], volados: Volados): Set<string> {
  const out = new Set<string>();
  for (const r of regiones) {
    const hechos = r.tramos.filter((t) => volados.has(t.id));
    if (!hechos.length) continue;
    if (r.paradas[0]?.paisId) out.add(r.paradas[0].paisId);
    for (const t of hechos) {
      const p = r.paradas.find((x) => x.icao === t.a);
      if (p?.paisId) out.add(p.paisId);
    }
  }
  return out;
}

export function formatoHoras(min: number): string {
  return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
}
