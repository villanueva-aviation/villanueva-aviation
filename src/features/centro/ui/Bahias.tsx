import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ESTADOS, esAtrasada, type Area, type Estado, type Tarea } from "../hoy.ts";
import { COLOR_AREA, diaLargo } from "./colores.ts";

/** Tira que no se arrastra: sesiones de hoy y el siguiente tramo del tour activo. */
export interface TiraFija { id: string; titulo: string; detalle: string; area?: Area; onClick?: () => void }

/** Bahía bajo un punto de la pantalla (coordenadas del viewport). */
function bahiaEn(x: number, y: number): Estado | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const b = (el as HTMLElement).closest?.("[data-bahia]");
    if (b) return b.getAttribute("data-bahia") as Estado;
  }
  return null;
}

// En pantallas táctiles el arrastre bloquearía el desplazamiento: ahí se mueve con el menú «Mover a…».
const tactil = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

function Tira({ t, hoy, onMover, onAbrir, alArrastrar }: { t: Tarea; hoy: string; onMover: (e: Estado) => void; onAbrir: () => void; alArrastrar: (e: Estado | null) => void }) {
  const quieto = useReducedMotion();
  const arrastro = useRef(false); // al soltar un arrastre, framer también dispara onTap: se ignora
  return (
    <motion.div
      layout={!quieto}
      layoutId={quieto ? undefined : t.id}
      drag={!tactil}
      dragSnapToOrigin
      dragElastic={0.2}
      whileDrag={{ scale: 1.04, rotate: -1.5, zIndex: 30, boxShadow: "0 12px 26px #000c" }}
      onPointerDown={() => { arrastro.current = false; }}
      onDragStart={() => { arrastro.current = true; }}
      onDrag={(_, i) => alArrastrar(bahiaEn(i.point.x - window.scrollX, i.point.y - window.scrollY))}
      onDragEnd={(_, i) => {
        alArrastrar(null);
        const b = bahiaEn(i.point.x - window.scrollX, i.point.y - window.scrollY);
        if (b && b !== t.estado) onMover(b);
      }}
      onTap={() => { if (!arrastro.current) onAbrir(); }}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onAbrir(); } }}
      tabIndex={0}
      role="button"
      aria-label={`${t.titulo}. Abrir acciones`}
      className={`cm-tira ${t.estado === "hecho" ? "hecha" : ""}`}
      style={{ ["--c" as string]: COLOR_AREA[t.area] }}
      transition={{ duration: 0.2 }}
    >
      <b>{t.titulo}</b>
      <small>
        <span>{t.area.toUpperCase()}</span>
        {esAtrasada(t, hoy) && t.fecha && <span className="atr">ATRASADA · {diaLargo(t.fecha)}</span>}
      </small>
    </motion.div>
  );
}

/** Las tres bahías de tiras. Se arrastra entre ellas; tocar una tira abre sus acciones. */
export function Bahias({ tiras, fijas, hoy, onMover, onAbrir }: { tiras: Tarea[]; fijas: TiraFija[]; hoy: string; onMover: (t: Tarea, e: Estado) => void; onAbrir: (t: Tarea) => void }) {
  const [sobre, setSobre] = useState<Estado | null>(null);
  return (
    <div className="cm-bahias">
      {ESTADOS.map((b) => {
        const aqui = tiras.filter((t) => t.estado === b.id);
        return (
          <section key={b.id} data-bahia={b.id} className={`cm-bahia ${sobre === b.id ? "sobre" : ""}`} aria-label={b.nombre}>
            <header><span>{b.nombre.toUpperCase()}</span><span>{aqui.length + (b.id === "por_hacer" ? fijas.length : 0)}</span></header>
            {b.id === "por_hacer" && fijas.map((f) => (
              f.onClick ? (
                <button key={f.id} type="button" className="cm-tira fija" style={{ ["--c" as string]: COLOR_AREA[f.area ?? "Clientes"], textAlign: "left" }} onClick={f.onClick}>
                  <b>{f.titulo}</b><small><span>{f.detalle}</span></small>
                </button>
              ) : (
                <div key={f.id} className="cm-tira fija" style={{ ["--c" as string]: COLOR_AREA[f.area ?? "Clientes"] }}>
                  <b>{f.titulo}</b><small><span>{f.detalle}</span></small>
                </div>
              )
            ))}
            {aqui.map((t) => (
              <Tira key={t.id} t={t} hoy={hoy} onMover={(e) => onMover(t, e)} onAbrir={() => onAbrir(t)} alArrastrar={setSobre} />
            ))}
            {aqui.length === 0 && !(b.id === "por_hacer" && fijas.length) && (
              <p className="cm-vacio">{b.id === "hecho" ? "Arrastra aquí lo que termines." : b.id === "en_curso" ? "Nada en curso." : "Nada pendiente para hoy."}</p>
            )}
          </section>
        );
      })}
    </div>
  );
}
