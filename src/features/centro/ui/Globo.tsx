import { useEffect, useMemo, useRef, useState } from "react";
import { geoArea, geoDistance, geoGraticule10, geoOrthographic, geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import { useReducedMotion } from "framer-motion";
import { paisesVisitados, type Region, type Volados } from "../tours.ts";
import { cargarMapa, type Paises } from "../toursDatos";

const MAG = "#f06bb6";
/**
 * Contornos más ligeros solo para el globo: decodifica los arcos y deja un punto cada ~0.4° (a ese tamaño no se nota).
 * Con el mapa completo cada cuadro tardaba ~85 ms; así, menos de la mitad.
 */
function aligerar(t: Paises, tol = 0.4): Paises {
  const tr = t.transform;
  const arcs = t.arcs.map((a) => {
    let x = 0, y = 0;
    const abs = a.map(([dx, dy]) => (tr ? (x += dx, y += dy, [x * tr.scale[0] + tr.translate[0], y * tr.scale[1] + tr.translate[1]]) : [dx, dy]));
    if (abs.length <= 2) return abs;
    const out = [abs[0]];
    for (let i = 1; i < abs.length - 1; i++) {
      const u = out[out.length - 1];
      if (Math.abs(abs[i][0] - u[0]) + Math.abs(abs[i][1] - u[1]) > tol) out.push(abs[i]);
    }
    out.push(abs[abs.length - 1]);
    return out;
  });
  return { ...t, transform: undefined, arcs } as Paises;
}

// Estrellas fijas (mismo cielo en cada visita).
const ESTRELLAS = Array.from({ length: 140 }, (_, i) => [((i * 7919) % 1000) / 1000, ((i * 104729) % 997) / 997, ((i * 31) % 10) / 10]);

/** Pasaporte en 3D: globo que gira solo, se arrastra, y muestra países sellados, tramos volados y paradas visitadas. */
export function Globo({ regiones, volados }: { regiones: Region[]; volados: Volados }) {
  const lienzo = useRef<HTMLCanvasElement>(null);
  const [paises, setPaises] = useState<Paises | null>(null);
  const quieto = useReducedMotion();
  useEffect(() => { let vivo = true; cargarMapa().then((p) => vivo && setPaises(p)); return () => { vivo = false; }; }, []);

  const datos = useMemo(() => {
    // EE. UU. y Canadá van por estado/provincia: no se sella el país entero, sus paradas salen como punto.
    const sellados = paisesVisitados(regiones.filter((r) => !r.puntos), volados);
    // Contornos ligeros para que gire fluido. Las islas pequeñas conservan su contorno original: al simplificarlas
    // se vuelven casi planas y, en ciertos ángulos, el recorte las «voltea» y cubren todo el globo (se veía un destello).
    const ligero = paises && aligerar(paises, 0.5);
    const orig = paises ? feature(paises, paises.objects.countries).features : [];
    const partes = (g: (typeof orig)[number]["geometry"]) => (!g ? [] : g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []);
    const fs = ligero ? feature(ligero, ligero.objects.countries).features.map((f, i) => {
      const po = partes(orig[i].geometry), ps = partes(f.geometry);
      if (!ps.length || ps.length !== po.length) return orig[i];
      return { ...f, geometry: { type: "MultiPolygon" as const, coordinates: ps.map((c, k) => (geoArea({ type: "Polygon", coordinates: po[k] }) < 0.0003 ? po[k] : c)) } };
    }) : [];
    const visitada = (r: Region, i: number) => (i === 0 ? r.tramos.some((t) => volados.has(t.id)) : volados.has(r.tramos[i - 1].id));
    return {
      tierra: { type: "FeatureCollection" as const, features: fs },
      vistos: { type: "FeatureCollection" as const, features: fs.filter((f) => f.id !== undefined && sellados.has(String(f.id))) },
      fronteras: ligero ? mesh(ligero, ligero.objects.countries, (a, b) => a !== b) : null,
      arcos: regiones.flatMap((r) => r.tramos.filter((t) => volados.has(t.id)).map((t) => {
        const a = r.paradas.find((p) => p.icao === t.de)!, b = r.paradas.find((p) => p.icao === t.a)!;
        return { type: "LineString" as const, coordinates: [[a.lon, a.lat], [b.lon, b.lat]] };
      })),
      puntos: regiones.flatMap((r) => r.paradas.filter((_, i) => visitada(r, i)).map((p) => [p.lon, p.lat] as [number, number])),
    };
  }, [paises, regiones, volados]);

  useEffect(() => {
    const cv = lienzo.current;
    if (!cv) return;
    const g = cv.getContext("2d")!;
    // Arranca mirando la última parada visitada (o Guadalajara).
    const ult = datos.puntos.at(-1) ?? [-103.3, 20.5];
    const rot: [number, number] = [-ult[0], -Math.max(-40, Math.min(40, ult[1] * 0.6))];
    let arrastre: { x: number; y: number } | null = null, soltado = -1e9, prev = performance.now(), id = 0;
    const reticula = geoGraticule10();

    function dibujar(now: number) {
      const w = cv!.clientWidth, h = cv!.clientHeight, dpr = Math.min(devicePixelRatio || 1, 2);
      if (cv!.width !== Math.round(w * dpr)) { cv!.width = Math.round(w * dpr); cv!.height = Math.round(h * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      const R = Math.min(w, h) / 2 - 14, cx = w / 2, cy = h / 2;
      const proy = geoOrthographic().scale(R).translate([cx, cy]).rotate([rot[0], rot[1]]).clipAngle(90);
      const camino = geoPath(proy, g);
      for (const [x, y, b] of ESTRELLAS) { g.fillStyle = `rgba(233,238,246,${0.15 + b * 0.45})`; g.fillRect(x * w, y * h, 1.4, 1.4); }
      // Atmósfera.
      const halo = g.createRadialGradient(cx, cy, R * 0.98, cx, cy, R * 1.12);
      halo.addColorStop(0, "rgba(127,184,255,.35)"); halo.addColorStop(1, "rgba(127,184,255,0)");
      g.fillStyle = halo; g.beginPath(); g.arc(cx, cy, R * 1.12, 0, Math.PI * 2); g.fill();
      // Océano con luz desde arriba a la izquierda.
      const mar = g.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.1, cx, cy, R);
      mar.addColorStop(0, "#1d4a7a"); mar.addColorStop(1, "#071526");
      g.fillStyle = mar; g.beginPath(); camino({ type: "Sphere" }); g.fill();
      g.strokeStyle = "rgba(127,184,255,.10)"; g.lineWidth = 0.6; g.beginPath(); camino(reticula); g.stroke();
      g.fillStyle = "#1a3a5f"; g.beginPath(); camino(datos.tierra); g.fill();
      g.fillStyle = MAG; g.globalAlpha = 0.8; g.beginPath(); camino(datos.vistos); g.fill(); g.globalAlpha = 1;
      if (datos.fronteras) { g.strokeStyle = "rgba(10,26,46,.9)"; g.lineWidth = 0.5; g.beginPath(); camino(datos.fronteras); g.stroke(); }
      g.strokeStyle = MAG; g.lineWidth = 2.2; g.lineCap = "round";
      for (const a of datos.arcos) { g.beginPath(); camino(a); g.stroke(); }
      const centro: [number, number] = [-rot[0], -rot[1]];
      for (const p of datos.puntos) {
        if (geoDistance(p, centro) > Math.PI / 2 - 0.02) continue;
        const [x, y] = proy(p)!;
        g.fillStyle = MAG; g.strokeStyle = "#fff"; g.lineWidth = 1; g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill(); g.stroke();
      }
      // Sombra del lado de la noche: da volumen a la esfera.
      const sombra = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.2, cx, cy, R * 1.02);
      sombra.addColorStop(0, "rgba(0,0,0,0)"); sombra.addColorStop(0.7, "rgba(0,0,0,.15)"); sombra.addColorStop(1, "rgba(0,0,0,.55)");
      g.fillStyle = sombra; g.beginPath(); camino({ type: "Sphere" }); g.fill();
      g.strokeStyle = "rgba(127,184,255,.35)"; g.lineWidth = 1; g.beginPath(); camino({ type: "Sphere" }); g.stroke();
      // Giro automático (6° por segundo) cuando nadie lo arrastra.
      const dt = now - prev; prev = now;
      if (!quieto && !arrastre && now - soltado > 2500) rot[0] += dt * 0.006;
      if (!quieto || arrastre) id = requestAnimationFrame(dibujar);
    }

    const abajo = (e: PointerEvent) => { arrastre = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; if (quieto) id = requestAnimationFrame(dibujar); };
    const mueve = (e: PointerEvent) => {
      if (!arrastre) return;
      const k = 90 / (Math.min(cv.clientWidth, cv.clientHeight) / 2);
      rot[0] += (e.clientX - arrastre.x) * k;
      rot[1] = Math.max(-70, Math.min(70, rot[1] - (e.clientY - arrastre.y) * k));
      arrastre = { x: e.clientX, y: e.clientY };
    };
    const arriba = () => { arrastre = null; soltado = performance.now(); cv.style.cursor = "grab"; };
    cv.addEventListener("pointerdown", abajo);
    cv.addEventListener("pointermove", mueve);
    cv.addEventListener("pointerup", arriba);
    cv.addEventListener("pointercancel", arriba);
    id = requestAnimationFrame(dibujar);
    return () => {
      cancelAnimationFrame(id);
      cv.removeEventListener("pointerdown", abajo);
      cv.removeEventListener("pointermove", mueve);
      cv.removeEventListener("pointerup", arriba);
      cv.removeEventListener("pointercancel", arriba);
    };
  }, [datos, quieto]);

  return <canvas ref={lienzo} className="cm-globo" role="img" aria-label="Globo terráqueo con los países visitados; arrástralo para girarlo" />;
}
