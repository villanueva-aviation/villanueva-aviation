// Tours del Centro de mando: rutas fijas (tours.json, generado por scripts/generar-tours.mjs), tours propios
// (IVAO, BeyondATC…) que Erik da de alta, y el avance en Supabase.
import { geoDistance } from "d3-geo";

export interface Parada { icao: string; lugar: string; paisId: string | null; lat: number; lon: number }
export interface Tramo { id: string; de: string; a: string; nm: number; min: number; avisos: string[]; nota?: string }
export type Origen = "ivao-hq" | "ivao-div" | "beyondatc" | "otro";
export interface Propio { origen: Origen; division: string; enlace: string }
export interface Region { id: string; nombre: string; puntos: boolean; paradas: Parada[]; tramos: Tramo[]; propio?: Propio }
/** Fila de centro_tours_propios. */
export interface TourPropio extends Propio { id: string; nombre: string; paradas: Parada[]; notas: string[] }
/** Estado de IVAO de un tramo; «pendiente» = sin fila, «volado» = fila sin más estado. */
export type EstadoTramo = "pendiente" | "volado" | "reportado" | "validado";
/** tramo_id → estado, solo para reportado/validado. */
export type Estados = Map<string, "reportado" | "validado">;
/** OACI → [lat, lon, paisId, nombre] (public/data/aeropuertos-oaci.json). */
export type Indice = Record<string, [number, number, string | null, string]>;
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

export const esIvao = (o: Origen) => o === "ivao-hq" || o === "ivao-div";

export function etiquetaOrigen(p: Propio): string {
  if (p.origen === "ivao-hq") return "IVAO HQ";
  if (p.origen === "ivao-div") return p.division.trim() ? `IVAO ${p.division.trim()}` : "IVAO división";
  return p.origen === "beyondatc" ? "BeyondATC" : "Otro";
}

/** Códigos OACI en el orden en que se pegaron (separados por espacios, comas, guiones o flechas). */
export function leerCodigos(texto: string): string[] {
  return texto.toUpperCase().split(/[\s,;\-–—>→]+/).filter(Boolean);
}

export function armarParadas(codigos: string[], indice: Indice): { paradas: Parada[]; error: string | null } {
  if (codigos.length < 2) return { paradas: [], error: "Pon al menos 2 aeropuertos." };
  if (codigos.length > 100) return { paradas: [], error: "Máximo 100 aeropuertos." };
  const faltan = [...new Set(codigos.filter((c) => !indice[c]))];
  if (faltan.length) return { paradas: [], error: `No encontré: ${faltan.join(", ")}` };
  const doble = codigos.find((c, i) => i > 0 && c === codigos[i - 1]);
  if (doble) return { paradas: [], error: `${doble} va dos veces seguidas.` };
  return { paradas: codigos.map((icao) => { const [lat, lon, paisId, lugar] = indice[icao]; return { icao, lugar, paisId, lat, lon }; }), error: null };
}

const NM_RAD = 3440.065;
/** Mismo supuesto que los tours fijos (Citation X a ~470 kt + 21 min); en los propios no se muestra. */
const minutos = (nm: number) => Math.round((nm / 470) * 60 + 21);

export function regionPropia(t: TourPropio): Region {
  const tramos = t.paradas.slice(1).map((b, i) => {
    const a = t.paradas[i], nm = Math.round(geoDistance([a.lon, a.lat], [b.lon, b.lat]) * NM_RAD);
    return { id: `${t.id}:${i + 1}`, de: a.icao, a: b.icao, nm, min: minutos(nm), avisos: [], nota: t.notas[i] ?? "" };
  });
  return { id: t.id, nombre: t.nombre, puntos: false, paradas: t.paradas, tramos, propio: { origen: t.origen, division: t.division, enlace: t.enlace } };
}

/** Siguiente paso al tocar el estado: solo los tours de IVAO pasan de volado. */
export function avanzar(e: EstadoTramo, ivao: boolean): EstadoTramo {
  if (e === "pendiente") return "volado";
  if (!ivao) return e;
  return e === "volado" ? "reportado" : "validado";
}

export function estadoDe(id: string, volados: Volados, estados: Estados): EstadoTramo {
  return volados.has(id) ? (estados.get(id) ?? "volado") : "pendiente";
}

export function pendientesIvao(r: Region, volados: Volados, estados: Estados): { porReportar: Tramo[]; porValidar: Tramo[] } {
  const e = (t: Tramo) => estadoDe(t.id, volados, estados);
  return { porReportar: r.tramos.filter((t) => e(t) === "volado"), porValidar: r.tramos.filter((t) => e(t) === "reportado") };
}

/** El avión de cada tour se guarda en centro_ajustes como «avion:<id del tour>». */
export const claveAvion = (tourId: string) => `avion:${tourId}`;

const AVION_POR_DEFECTO: Record<string, string> = { eeuu: "Cessna Citation X (C750)" };

export function avionesDeAjustes(filas: { clave: string; valor: string }[]): Map<string, string> {
  const m = new Map<string, string>();
  for (const f of filas) if (f.clave.startsWith("avion:") && f.valor.trim()) m.set(f.clave.slice(6), f.valor.trim());
  return m;
}

/** El avión elegido para un tour, o el de siempre si no se ha elegido ("" = sin asignar). */
export const avionDe = (tourId: string, aviones: Map<string, string>) => aviones.get(tourId) ?? AVION_POR_DEFECTO[tourId] ?? "";
