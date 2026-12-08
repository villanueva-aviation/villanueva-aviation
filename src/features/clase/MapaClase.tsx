import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const LLAVE = import.meta.env.VITE_ARCGIS_KEY as string | undefined;
const MOSAICO = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}${LLAVE ? `?token=${LLAVE}` : ""}`;
const ATRIBUCION = "Imagen: Esri, Maxar, Earthstar Geographics";
const ORO = "#d4af37";

const avion = (rumbo: number) =>
  L.divIcon({
    className: "",
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    html: `<svg width="30" height="30" viewBox="-12 -12 24 24" style="transform:rotate(${rumbo}deg);filter:drop-shadow(0 1px 2px #000)"><path d="M0,-10 L3,-2 L10,2 L3,2 L2,8 L5,10 L-5,10 L-2,8 L-3,2 L-10,2 L-3,-2 Z" fill="${ORO}" stroke="#000" stroke-width=".6"/></svg>`,
  });

/** Mapa satelital en vivo: el avión rotado por su rumbo y su rastro. Sigue al avión salvo que Erik lo mueva. */
export function MapaClase({ rastro, rumbo }: { rastro: [number, number][]; rumbo: number }) {
  const contenedor = useRef<HTMLDivElement>(null);
  const mapa = useRef<L.Map | null>(null);
  const linea = useRef<L.Polyline | null>(null);
  const marca = useRef<L.Marker | null>(null);
  const seguir = useRef(true);

  useEffect(() => {
    if (!contenedor.current) return;
    const m = L.map(contenedor.current, { zoomControl: true, scrollWheelZoom: false, maxZoom: 18 }).setView([20.5, -103.3], 11);
    L.tileLayer(MOSAICO, { attribution: ATRIBUCION, maxZoom: 18 }).addTo(m);
    linea.current = L.polyline([], { color: ORO, weight: 3, opacity: 0.9 }).addTo(m);
    m.on("dragstart", () => (seguir.current = false));
    mapa.current = m;
    return () => {
      m.remove();
      mapa.current = null;
      marca.current = null; // el marcador era de este mapa; el siguiente mapa crea el suyo
    };
  }, []);

  const ultimo = rastro[rastro.length - 1];
  useEffect(() => {
    const m = mapa.current;
    if (!m || !ultimo) return;
    linea.current?.setLatLngs(rastro);
    if (!marca.current) marca.current = L.marker(ultimo, { icon: avion(rumbo), interactive: false }).addTo(m);
    else marca.current.setLatLng(ultimo).setIcon(avion(rumbo));
    if (seguir.current) m.panTo(ultimo, { animate: true });
  }, [rastro, ultimo, rumbo]);

  return (
    <div className="relative isolate">
      <div ref={contenedor} className="h-[420px] w-full overflow-hidden rounded-xl border border-white/10" />
      <button
        type="button"
        onClick={() => {
          seguir.current = true;
          if (ultimo) mapa.current?.panTo(ultimo);
        }}
        className="absolute right-3 top-3 z-[500] rounded-full bg-navy-950/90 px-3 py-1.5 text-xs font-semibold text-gold-300 ring-1 ring-gold-500/40"
      >
        Seguir al avión
      </button>
    </div>
  );
}
