# Vuelo real de fondo en /instructor — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** La toma de MSFS de Erik a pantalla completa detrás de la historia de /instructor, avanzando cuadro por cuadro con el scroll.

**Architecture:** Un script de Python saca ~341 cuadros WebP del MP4 en dos tamaños. Una función pura traduce (capítulo, avance local) a capas `{seg, espejo, alfa}`; un componente con canvas carga los cuadros en orden progresivo y dibuja las capas. `HistoriaInstructor` ya calcula `indice` y `local` con `momento()`; solo se le agrega la capa de fondo.

**Tech Stack:** React + Vite + Tailwind, `node --experimental-strip-types --test`, Python 3 + Pillow (WebP disponible), ffmpeg de Remotion (`remotion-video/node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe`).

**Spec:** `docs/superpowers/specs/2026-11-29-instructor-video-fondo-design.md`

## Global Constraints

- Toma: `grabaciones/instructor-viraje/toma-principal.mp4` (raíz del repo principal, fuera del worktree; NO se commitea). 1920×1080, 50 fps, HEVC, 85.96 s.
- Cuadros: segundos 1 → 86 a 4 por segundo = 341 cuadros (índice i ↔ seg = 1 + i/4). Archivos `public/instructor/viraje/d/NNN.webp` (1280 px de ancho) y `public/instructor/viraje/m/NNN.webp` (720 px), NNN con 3 dígitos desde 000.
- Peso: ≤ 20 MB en `d/`, ≤ 7 MB en `m/`. Si se pasa, bajar calidad WebP (no la cantidad de cuadros).
- Recorrido (segundos de la toma): zona 1→15 · entrada 15→22 · instructor 22→40 · error 40→64 · lado2 espejo 12→60 con fundido desde seg 64 normal durante el primer 15 % del capítulo · debriefing espejo 60→86.
- Movimiento reducido o `navigator.connection.saveData`: un solo cuadro fijo (índice 0), sin descargar la secuencia.
- Sin Three.js, sin audio, sin cambios de texto, demo ni `EscenaVuelo`.
- Python de horneado con prioridad Idle; revisar `tasklist` antes (MSFS puede estar abierto).
- Commits solo con archivos nombrados; `-m "..." -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`. Push a main solo con el «Sí, súbelo» de Erik.

## Review Focus

1. Saltar con Fin/Inicio antes de que carguen los cuadros → se dibuja el cuadro cargado más cercano, nunca un fondo vacío (prueba `masCercano`).
2. Girar el celular / cambiar el tamaño de ventana → el canvas se redibuja recortando como `object-fit: cover`, sin estirarse (revisión en preview, móvil y escritorio).
3. Movimiento reducido → una sola petición de imagen, no 341 (revisión en la pestaña de red del preview).
4. Pantallas con DPR 3 → el canvas limita el DPR a 2 para no gastar memoria (revisión en código y preview).
5. El sol de frente detrás del texto → el degradado mantiene el texto legible (captura en escritorio y móvil).

---

### Task 1: Hornear los cuadros

**Files:**
- Create: `scripts/cuadros_viraje.py`
- Create: `public/instructor/viraje/d/000.webp … 340.webp`, `public/instructor/viraje/m/000.webp … 340.webp`

**Interfaces:**
- Produces: 341 cuadros por tamaño con los nombres de Global Constraints.

- [ ] **Step 1:** `cuadros_viraje.py <mp4> <salida>`: con el ffmpeg de Remotion saca `-ss 1 -t 85 -r 4` a PNG en una carpeta temporal, y con Pillow guarda cada uno como WebP a 1280 y 720 de ancho (LANCZOS, calidad inicial 72, `method=6`). Al final imprime cuántos cuadros y MB hay por carpeta, y falla si no son 341.
- [ ] **Step 2:** `tasklist` para ver si corre MSFS; correr el script con prioridad Idle.
  Expected: `d: 341 cuadros, ≤ 20 MB` y `m: 341 cuadros, ≤ 7 MB`. Si no, bajar calidad y repetir.
- [ ] **Step 3:** Ver 4 cuadros (000, 120, 200, 340) para confirmar encuadre y que no aparece el cursor.
- [ ] **Step 4:** Commit `scripts/cuadros_viraje.py public/instructor/viraje` — «Add the steep-turn flight frames for the instructor page».

### Task 2: El recorrido de la toma (puro)

**Files:**
- Create: `src/features/instructor/fondoViraje.ts`
- Test: `src/features/instructor/fondoViraje.test.ts` (agregar a la lista de `test` en `package.json`)

**Interfaces:**
- Consumes: `IdCapitulo` de `./historia.ts`.
- Produces:
  - `CUADROS = { total: 341, seg0: 1, porSegundo: 4 }`
  - `interface Capa { seg: number; espejo: boolean; alfa: number }`
  - `capasFondo(id: IdCapitulo, local: number): Capa[]` — de abajo hacia arriba; `local` se acota a 0..1.
  - `indiceCuadro(seg: number): number` — `round((seg - 1) * 4)` acotado a 0..340.
  - `ordenCarga(total: number, paso = 8): number[]` — primero 0, paso, 2·paso…; luego el resto en orden; cada índice una vez.
  - `masCercano(cargados: boolean[], i: number): number` — i si está; si no, el cargado más cercano (empate: el menor); -1 si ninguno.

- [ ] **Step 1: Pruebas que fallan**

```ts
test("cada capítulo arranca en el cuadro donde terminó el anterior", () => {
  const ids: IdCapitulo[] = ["zona", "entrada", "instructor", "error", "lado2", "debriefing"];
  for (let k = 0; k < ids.length - 1; k++) {
    const fin = capasFondo(ids[k], 1).at(-1)!;
    const ini = capasFondo(ids[k + 1], 0)[0];
    assert.deepEqual([ini.seg, ini.espejo], [fin.seg, fin.espejo]);
  }
});
test("lado2 funde la toma espejeada sobre el último cuadro nivelado", () => {
  assert.deepEqual(capasFondo("lado2", 0), [{ seg: 64, espejo: false, alfa: 1 }, { seg: 12, espejo: true, alfa: 0 }]);
  assert.deepEqual(capasFondo("lado2", 0.5), [{ seg: 36, espejo: true, alfa: 1 }]);
});
test("los extremos del recorrido", () => {
  assert.deepEqual(capasFondo("zona", 0), [{ seg: 1, espejo: false, alfa: 1 }]);
  assert.deepEqual(capasFondo("debriefing", 1), [{ seg: 86, espejo: true, alfa: 1 }]);
  assert.deepEqual(capasFondo("zona", -3), capasFondo("zona", 0));
});
test("indiceCuadro redondea y acota", () => {
  assert.equal(indiceCuadro(1), 0); assert.equal(indiceCuadro(86), 340);
  assert.equal(indiceCuadro(1.13), 1); assert.equal(indiceCuadro(0), 0); assert.equal(indiceCuadro(99), 340);
});
test("ordenCarga trae primero 1 de cada 8 y cada cuadro una vez", () => {
  const o = ordenCarga(341);
  assert.deepEqual(o.slice(0, 3), [0, 8, 16]);
  assert.equal(o.length, 341); assert.equal(new Set(o).size, 341);
});
test("masCercano", () => {
  const c = [true, false, false, false, true];
  assert.equal(masCercano(c, 0), 0); assert.equal(masCercano(c, 1), 0);
  assert.equal(masCercano(c, 3), 4); assert.equal(masCercano(c, 2), 0);
  assert.equal(masCercano([false, false], 1), -1);
});
```

- [ ] **Step 2:** `node --experimental-strip-types --test src/features/instructor/fondoViraje.test.ts` → FAIL (módulo no existe).
- [ ] **Step 3:** Implementar con una tabla `TRAMOS: Record<IdCapitulo, { de: number; a: number; espejo: boolean }>` con los valores de Global Constraints; lado2 agrega la capa de abajo `{64, false, 1}` y la de arriba con `alfa = min(1, local / 0.15)`, y solo la de arriba cuando `alfa === 1`. En lado2 el `seg` avanza lineal de 12 a 60 sobre todo `local` (0.5 → 36).
- [ ] **Step 4:** Misma corrida → PASS. Luego `npm test` y `npx tsc --noEmit -p .` en verde.
- [ ] **Step 5:** Commit `fondoViraje.ts fondoViraje.test.ts package.json` — «Map each chapter of the instructor story to the flight footage».

### Task 3: El fondo en la página

**Files:**
- Create: `src/features/instructor/FondoViraje.tsx`
- Modify: `src/features/instructor/HistoriaInstructor.tsx`

**Interfaces:**
- Consumes: todo lo de Task 2; `momento()` ya da `indice` y `local`.
- Produces: `FondoViraje({ capitulo, local, fijo }: { capitulo: IdCapitulo; local: number; fijo?: boolean })`.

- [ ] **Step 1:** `FondoViraje`: canvas a pantalla completa. Tamaño `d` o `m` según `matchMedia("(max-width: 767px)")` al montar. Con `fijo` o `saveData` carga solo el cuadro 0; si no, carga con `ordenCarga` (6 peticiones a la vez) marcando `cargados`. Dibuja en rAF cuando cambian capas o llega un cuadro: cada capa con `globalAlpha = alfa`, imagen `masCercano(cargados, indiceCuadro(seg))`, recorte tipo cover, espejo con `scale(-1, 1)`. DPR acotado a 2; redibuja en `resize`. `aria-hidden`, fondo `bg-navy-950` mientras no hay cuadro.
- [ ] **Step 2:** En `HistoriaInstructor` (rama normal): envolver la rejilla en `relative`; primer hijo `div.pointer-events-none absolute inset-0 -z-0` con un `div.sticky top-0 h-[100svh]` que contiene `<FondoViraje capitulo={caps[indice].id} local={local} />` y un degradado encima (`bg-navy-950/55` en celular; en `lg` de `navy-950/90` a la izquierda a transparente a la derecha). La rejilla queda `relative z-10`. Rama de movimiento reducido: el mismo fondo con `fijo`, detrás de la portada.
- [ ] **Step 3:** `npx tsc --noEmit -p .` y `npm test` en verde.
- [ ] **Step 4:** Preview (`instructor-inmersivo`, puerto 5198) en `/instructor`: bajar por los seis capítulos en escritorio y en móvil; captura de zona, error, el fundido de lado2 y debriefing. Revisar los 5 puntos de Review Focus (red con movimiento reducido emulado; Fin antes de cargar; resize). Consola sin errores.
- [ ] **Step 5:** Commit `FondoViraje.tsx HistoriaInstructor.tsx` — «Play the real steep-turn footage behind the instructor story».

### Final
Auto-revisión de la rama (sin subagentes), luego mostrar capturas a Erik y esperar «Sí, súbelo» para la secuencia de push.
