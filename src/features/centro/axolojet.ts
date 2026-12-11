// Resumen público de Axolojet (axolojetva.com/api/horas.php, vía /api/axolojet) → lo que el Centro muestra de un piloto.

export interface Fila { nombre: string; vid: string | null; horas: number; vuelos: number; avion?: string; fpm: number | null }
interface Aterrizaje { nombre: string; fpm: number; g?: number; arr: string; arrC: string; avion: string; fecha: string }
interface Ruta { nombre: string; dep: string; arr: string; depC: string; arrC: string; avion: string; horas: number; nm: number }
export interface DatosAxolojet {
  total: { horas: number; vuelos: number; pilotos: number };
  mes: { horas: number; vuelos: number; pilotos: number };
  tablas: { meses: { periodo: string; filas: Fila[] }[]; historico: Fila[] };
  aterrizajes?: { masSuave?: Aterrizaje; mes?: Aterrizaje[] };
  records?: { masLargo?: Ruta; masLejano?: Ruta; masVuelosDia?: { nombre: string; vuelos: number; fecha: string } };
}
export interface Puesto { horas: number; vuelos: number; fpm: number | null; lugar: number | null; de: number }
export interface ResumenPiloto {
  nombre: string;
  mes: Puesto & { periodo: string };
  historico: Puesto;
  historial: (Puesto & { periodo: string })[];
  destacados: { titulo: string; detalle: string }[];
}

const fecha = (f: string) => new Date(`${f.slice(0, 10)}T12:00:00`).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" });

/** Tu fila en una tabla y tu lugar por horas (1 = el que más voló). */
function puesto(filas: Fila[], vid: string): Puesto {
  const orden = [...filas].sort((a, b) => b.horas - a.horas);
  const i = orden.findIndex((f) => f.vid === vid);
  if (i < 0) return { horas: 0, vuelos: 0, fpm: null, lugar: null, de: filas.length };
  const f = orden[i];
  return { horas: f.horas, vuelos: f.vuelos, fpm: f.fpm ?? null, lugar: i + 1, de: filas.length };
}

/** Lo tuyo en Axolojet, buscándote por tu VID de IVAO. Null si no apareces en ninguna tabla. */
export function resumenPiloto(d: DatosAxolojet, vid: string, mesActual = d.tablas.meses[0]?.periodo ?? ""): ResumenPiloto | null {
  const yo = d.tablas.historico.find((f) => f.vid === vid) ?? d.tablas.meses.flatMap((m) => m.filas).find((f) => f.vid === vid);
  if (!yo) return null;
  const nombre = yo.nombre;
  const delMes = d.tablas.meses.find((m) => m.periodo === mesActual);
  const historial = d.tablas.meses
    .filter((m) => m.filas.some((f) => f.vid === vid))
    .map((m) => ({ periodo: m.periodo, ...puesto(m.filas, vid) }));

  const destacados: ResumenPiloto["destacados"] = [];
  const aterr = (a: Aterrizaje) => `${a.fpm} fpm · ${a.arrC} (${a.arr}) · ${a.avion} · ${fecha(a.fecha)}`;
  const s = d.aterrizajes?.masSuave;
  if (s?.nombre === nombre) destacados.push({ titulo: "Aterrizaje más suave de Axolojet", detalle: aterr(s) });
  for (const a of d.aterrizajes?.mes ?? []) if (a.nombre === nombre) destacados.push({ titulo: "Aterrizaje entre los mejores del mes", detalle: aterr(a) });
  const ruta = (r: Ruta) => `${r.depC} → ${r.arrC} · ${r.horas} h · ${r.nm.toLocaleString("es-MX")} nm · ${r.avion}`;
  const rec = d.records;
  if (rec?.masLargo?.nombre === nombre) destacados.push({ titulo: "Vuelo más largo", detalle: ruta(rec.masLargo) });
  if (rec?.masLejano?.nombre === nombre) destacados.push({ titulo: "Vuelo más lejano", detalle: ruta(rec.masLejano) });
  if (rec?.masVuelosDia?.nombre === nombre) destacados.push({ titulo: "Más vuelos en un día", detalle: `${rec.masVuelosDia.vuelos} vuelos · ${fecha(rec.masVuelosDia.fecha)}` });

  return {
    nombre,
    mes: { periodo: mesActual, ...(delMes ? puesto(delMes.filas, vid) : { horas: 0, vuelos: 0, fpm: null, lugar: null, de: 0 }) },
    historico: puesto(d.tablas.historico, vid),
    historial,
    destacados,
  };
}
