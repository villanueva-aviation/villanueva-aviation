import { useEffect, useRef, useState } from "react";
import { CUADROS, capasFondo, indiceCuadro, masCercano, ordenCarga, type Virajes } from "./fondoViraje";

const A_LA_VEZ = 6;
const ahorroDeDatos = () =>
  typeof navigator !== "undefined" && !!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;

/**
 * La toma real del viraje a pantalla completa, dibujada en un canvas en el segundo `t` del vuelo de demostración.
 * Con `fijo` (movimiento reducido) o con ahorro de datos solo carga y dibuja el primer cuadro.
 */
export function TomaDeFondo({ t, virajes, fijo = false }: { t: number; virajes: Virajes; fijo?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const imgs = useRef<HTMLImageElement[]>([]);
  const cargados = useRef<boolean[]>(new Array(CUADROS.total).fill(false));
  const [, setListos] = useState(0);
  const solo = fijo || ahorroDeDatos();
  const capas = capasFondo(solo ? virajes.inicio : t, virajes);

  // Vertical (celular de pie) usa el recorte 608x1080; horizontal, el cuadro 1280x720.
  useEffect(() => {
    const tam = window.matchMedia("(orientation: portrait)").matches ? "m" : "d";
    const orden = solo ? [0] : ordenCarga(CUADROS.total);
    let siguiente = 0;
    let vivo = true;
    const pedir = () => {
      const i = orden[siguiente++];
      if (i === undefined || !vivo) return;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (!vivo) return;
        imgs.current[i] = img;
        cargados.current[i] = true;
        setListos((n) => n + 1);
        pedir();
      };
      img.onerror = pedir;
      img.src = `/instructor/viraje/${tam}/${String(i).padStart(3, "0")}.webp`;
    };
    for (let k = 0; k < A_LA_VEZ; k++) pedir();
    return () => {
      vivo = false;
    };
  }, [solo]);

  const dibujar = () => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const [w, h] = [Math.round(c.clientWidth * dpr), Math.round(c.clientHeight * dpr)];
    if (c.width !== w || c.height !== h) [c.width, c.height] = [w, h];
    ctx.clearRect(0, 0, w, h);
    for (const capa of capas) {
      const k = masCercano(cargados.current, indiceCuadro(capa.seg));
      if (k < 0 || capa.alfa <= 0) continue;
      const img = imgs.current[k];
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight); // como object-fit: cover
      const [dw, dh] = [img.naturalWidth * s, img.naturalHeight * s];
      ctx.save();
      ctx.globalAlpha = capa.alfa;
      if (capa.espejo) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.restore();
    }
  };
  const dibujarRef = useRef(dibujar);
  dibujarRef.current = dibujar;

  useEffect(() => {
    const id = requestAnimationFrame(() => dibujarRef.current());
    return () => cancelAnimationFrame(id);
  });
  useEffect(() => {
    const otraVez = () => requestAnimationFrame(() => dibujarRef.current());
    window.addEventListener("resize", otraVez);
    return () => window.removeEventListener("resize", otraVez);
  }, []);

  return <canvas ref={canvas} aria-hidden className="block h-full w-full bg-navy-950" />;
}
