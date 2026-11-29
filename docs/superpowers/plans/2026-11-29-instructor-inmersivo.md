# /instructor inmersivo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convertir `/instructor` en una historia de scroll donde una escena fija vuela un viraje escarpado de demostración y lleva a «Crea tu cuenta y prueba el viraje escarpado gratis».

**Architecture:** Un demo puro del viraje escarpado (muestras de `simularManiobra` pasadas por `MANIOBRAS["viraje-escarpado"]`) da muestras, mensajes del instructor, resultado y marcas de tiempo. Funciones puras convierten el progreso del scroll en tiempo `t` y capítulo. Un componente con escena `sticky` dibuja actitud, altitud, rumbo, trayectoria, globo del instructor y, al final, el debriefing.

**Tech Stack:** React 19 + Vite + Tailwind, `node --experimental-strip-types --test` (script `npm test`, lista explícita de archivos en `package.json`).

**Spec:** `docs/superpowers/specs/2026-11-29-instructor-inmersivo-design.md`

## Global Constraints

- Sin dependencias nuevas; `position: sticky` + hook propio de progreso de scroll.
- Prohibido en textos: «certificado», «licencia», «CFI», «curso oficial», «examen de la AFAC», «con IA», «Garmin» (lo cubre la prueba de palabras de `paginaInstructor.test.ts`).
- Sin imágenes hechas con IA. Todo texto del instructor en la escena sale de `MANIOBRAS["viraje-escarpado"]` (`orden`, `aviso`, `explicar`).
- El demo se rotula «Vuelo de demostración».
- El botón sale de `botonInstructor(!!user)` (no cambia) y aparece en la portada (visible sin bajar), tras el debriefing y en el cierre.
- `prefers-reduced-motion: reduce`: sin escena fija; un cuadro estático por capítulo.
- La voz nunca suena sola: solo tras pulsar «🔊 Escuchar al instructor».
- `DemoVuelo`, `Pantalla` y `grabacionDemo` siguen existiendo (los usan `Home.tsx` e `InstructorVuelo.tsx`); no se borran.
- `PAGINA_INSTRUCTOR.titulo` y `.subtitulo` siguen existiendo (los usa `Home.tsx`).

## Review Focus

1. Saltar de golpe (tecla Fin, arrastrar la barra, volver a la página con el scroll restaurado): la escena debe mostrar el `t` de la posición actual, no "alcanzarla" ni quedarse atrás. → prueba de `momento` (Task 2).
2. Subir con la voz prendida: no debe soltar en ráfaga todos los mensajes al cruzarlos hacia atrás. → prueba de `eventoNuevo` (Task 2).
3. Girar el celular o cambiar el tamaño de la ventana a media historia: el progreso se recalcula con la geometría nueva. → verificación de Task 4.
4. Celular horizontal (alto ~375 px): la escena no tapa el texto del capítulo. → verificación de Task 5.
5. «Reducir movimiento»: nada fijo ni animado, y cada capítulo con su cuadro. → verificación de Task 5.

---

### Task 1: Demo del viraje escarpado

**Files:**
- Create: `src/features/instructor/demoEscarpado.ts`
- Test: `src/features/instructor/demoEscarpado.test.ts` (agregarlo al script `test` de `package.json`)

**Interfaces:**
- Consumes: `simularManiobra` (`simular.ts`), `MANIOBRAS["viraje-escarpado"]` (`maniobras.ts`), `filtrarAviso`, `MEMORIA_VACIA`, `paraVoz` (`voz.ts`), tipos `Muestra`, `Resultado` (`evaluador.ts`), `Linea` (`explicacion.ts`).
- Produces:
  ```ts
  export interface EventoDemo { t: number; tipo: "orden" | "aviso"; texto: string; nivel?: "ambar" | "rojo" }
  export interface DemoEscarpado {
    muestras: Muestra[];
    eventos: EventoDemo[];          // ordenados por t
    resultado: Resultado;
    debriefing: Linea[];            // def.explicar(resultado, "es")
    marcas: { entrada: number; error: number; lado2: number; fin: number }; // segundos
  }
  export function demoEscarpado(): DemoEscarpado;
  ```

- [ ] **Step 1: Write the failing test** `demoEscarpado.test.ts`:
  - `"lado 1 con la caída de altitud y lado 2 limpio"`: `r.lados[0].ns.altitud === true`, `r.lados[1].ns.altitud === false`, `Math.round(r.lados[0].peor.altitud) === -130`.
  - `"marcas en orden"`: `entrada < error < lado2 < fin`; `entrada === r.lados[0].entrada.t`; `error === r.lados[0].fuera.altitud[0].inicio`; `lado2 === r.lados[1].entrada.t`.
  - `"el instructor avisa en rojo durante el error"`: existe un evento `tipo "aviso"`, `nivel "rojo"`, con `marcas.error <= t <= marcas.lado2`.
  - `"eventos ordenados y con texto"`: `t` no decreciente y todo `texto.trim() !== ""`; hay al menos un evento `"orden"`.
  - `"debriefing con algo bien y algo mal"`: `debriefing.some(l => l.tipo === "mal")` y `some(l => l.tipo === "bien")`.
  - `"puro"`: dos llamadas dan `JSON.stringify` igual.
- [ ] **Step 2: Run** `node --experimental-strip-types --test src/features/instructor/demoEscarpado.test.ts` — Expected: FAIL (módulo no existe).
- [ ] **Step 3: Implement `demoEscarpado()`** con `simularManiobra({ caidaAltitud: { lado: 0, ft: 130, segundos: 6, enGrados: 90 } })` (el caso que `evaluador.test.ts` ya prueba). Con esa caída la maniobra completa sale **no aprobada**; es a propósito: el debriefing muestra qué corregir y el botón invita a hacerlo mejor. Recorre las muestras igual que el bucle de `InstructorPrograma.tsx:302-313`: `ev = def.armar(m0, 2)` y luego `def.avanzar`; en cada muestra `paso = def.paso(ev, m)`, `orden = def.orden(pasoAntes, paso, ev, "es")` → evento `"orden"`; `aviso = def.aviso(ev, m, "practica", "es")` pasado por `filtrarAviso` → evento `"aviso"` con `aviso.nivel`. Textos con `paraVoz(..., "es")` unidos con espacio si devuelve arreglo. Nivel 2 = el que usa el viraje gratis por defecto; si `def.resultado` queda `null` al final, el test lo detecta.
- [ ] **Step 4: Run** el mismo comando — Expected: PASS. Luego `npm test` — Expected: `fail 0`.
- [ ] **Step 5: Commit** `git add src/features/instructor/demoEscarpado.ts src/features/instructor/demoEscarpado.test.ts package.json` → `"Add a pure steep-turn demo flight for the instructor page"`.

### Task 2: Historia: capítulos, scroll → tiempo, trayectoria

**Files:**
- Create: `src/features/instructor/historia.ts`
- Modify: `src/data/paginaInstructor.ts` (agregar `capitulos`)
- Test: `src/features/instructor/historia.test.ts` (agregar a `package.json`), `src/data/paginaInstructor.test.ts`

**Interfaces:**
- Consumes: `DemoEscarpado`, `EventoDemo` (Task 1).
- Produces:
  ```ts
  export type IdCapitulo = "zona" | "entrada" | "instructor" | "error" | "lado2" | "debriefing";
  export interface Capitulo { id: IdCapitulo; titulo: string; texto: string; tInicio: number; tFin: number }
  export function capitulos(demo: DemoEscarpado): Capitulo[];               // 6, en ese orden
  export function momento(progreso: number, caps: Capitulo[]): { t: number; indice: number; local: number };
  export function muestraEn(muestras: Muestra[], t: number): Muestra;      // la última con m.t <= t (o la primera)
  export function eventoVigente(eventos: EventoDemo[], t: number, duracion?: number): EventoDemo | null; // duracion = 6 s
  export function eventoNuevo(eventos: EventoDemo[], tAntes: number, t: number): EventoDemo | null;
  export function trayectoria(muestras: Muestra[]): { x: number; y: number }[]; // en el plano, normalizada a 0..1
  ```
  En `paginaInstructor.ts`: `PAGINA_INSTRUCTOR.capitulos: Record<IdCapitulo, { titulo: string; texto: string }>` con los títulos del spec («Llegas a la zona», «Entras a 45°», «El instructor te habla», «Te sales de tolerancia», «Lo corriges del otro lado», «Tu debriefing») y un texto de 1–2 frases cada uno, en el tono de la página actual.

- Tiempos por capítulo (de `demo.marcas`): zona `[entrada−20, entrada]`, entrada `[entrada, entrada+8]`, instructor `[entrada+8, error]`, error `[error, lado2]`, lado2 `[lado2, fin−5]`, debriefing `[fin−5, fin]`; el inicio de zona es `max(muestras[0].t, entrada−20)`.
- `momento`: el progreso 0..1 se reparte en partes iguales entre capítulos; dentro de cada uno, `t` interpola lineal de `tInicio` a `tFin`. Valores fuera de 0..1 se recortan.
- `eventoNuevo`: si `t <= tAntes` → `null`; si no, el último evento con `tAntes < e.t <= t` (uno solo, aunque se crucen varios).
- `trayectoria`: integra rumbo y velocidad (`x += v·sin(rumbo)·dt`, `y −= v·cos(rumbo)·dt`) y normaliza a la caja 0..1 conservando la proporción.

- [ ] **Step 1: Write the failing tests** `historia.test.ts` (con `const demo = demoEscarpado(); const caps = capitulos(demo);`):
  - `"seis capítulos contiguos y en orden"`: ids en el orden de arriba; `caps[i].tFin === caps[i+1].tInicio`; cada `tInicio < tFin`.
  - `"momento en los extremos y recortado"`: `momento(0, caps).t === caps[0].tInicio`, `indice 0`; `momento(1, caps).t === caps[5].tFin`, `indice 5`; `momento(-0.3, caps)` igual a `momento(0, caps)`; `momento(1.4, caps)` igual a `momento(1, caps)`.
  - `"momento no depende del camino"` (Review Focus 1): `momento(0.73, caps)` da lo mismo antes y después de llamar `momento(0.1)` y `momento(0.99)`; y `t` es no decreciente para progresos 0, 0.01, … 1.
  - `"eventoNuevo solo hacia adelante y uno a la vez"` (Review Focus 2): con eventos en t=10,12,14: `eventoNuevo(ev, 9, 15)?.t === 14`; `eventoNuevo(ev, 15, 9) === null`; `eventoNuevo(ev, 12, 12) === null`.
  - `"eventoVigente caduca"`: con un evento en t=10: vigente en 10 y 15.9, `null` en 9.9 y 16.1.
  - `"muestraEn"`: `muestraEn(demo.muestras, -1) === demo.muestras[0]`; `muestraEn(demo.muestras, demo.marcas.fin).t <= demo.marcas.fin`.
  - `"la trayectoria del viraje cierra el círculo"`: puntos entre 0 y 1; la distancia entre el punto en `marcas.entrada` y el punto en `marcas.lado2` es < 0.15 (un 360° vuelve cerca de donde entró).
  - En `paginaInstructor.test.ts`, el test de palabras prohibidas ya recorre todo `PAGINA_INSTRUCTOR`; agregar `"seis capítulos con título y texto"`: las 6 claves con `titulo` y `texto` no vacíos.
- [ ] **Step 2: Run** `node --experimental-strip-types --test src/features/instructor/historia.test.ts src/data/paginaInstructor.test.ts` — Expected: FAIL.
- [ ] **Step 3: Implement** las funciones de `historia.ts` y `capitulos` en `paginaInstructor.ts`.
- [ ] **Step 4: Run** el mismo comando — Expected: PASS. `npm test` — Expected: `fail 0`.
- [ ] **Step 5: Commit** `historia.ts`, `historia.test.ts`, `paginaInstructor.ts`, `paginaInstructor.test.ts`, `package.json` → `"Map scroll progress to the steep-turn demo story"`.

### Task 3: La escena

**Files:**
- Create: `src/features/instructor/EscenaVuelo.tsx`

**Interfaces:**
- Consumes: `DemoEscarpado` (Task 1); `muestraEn`, `eventoVigente`, `trayectoria`, `IdCapitulo` (Task 2); `Pantalla` (`DemoVuelo.tsx`); opcional `PFD` (`src/features/landing/PFD.tsx`, con `desviacion={0}`).
- Produces: `export function EscenaVuelo({ demo, t, capitulo }: { demo: DemoEscarpado; t: number; capitulo: IdCapitulo }): JSX.Element`

- [ ] **Step 1: Implement** dentro de `<Pantalla>`: etiqueta «Vuelo de demostración»; actitud con la inclinación de `muestraEn(t)` (con signo según el lado del viraje); altitud con la banda ±100 ft alrededor de `resultado.lados[i].entrada.altitud`, en rojo cuando se sale; rumbo; trayectoria SVG dibujada hasta `t` (`trayectoria` + recorte por índice de muestra); globo con `eventoVigente(demo.eventos, t)` (borde rojo si `nivel === "rojo"`). Con `capitulo === "debriefing"` la escena se transforma (opacidad/escala, CSS transition) en la tarjeta: calificación, `aprobado` y las líneas `demo.debriefing` (✔ bien / ✖ mal). Sin estado interno: todo sale de `t`.
- [ ] **Step 2: Verify** `npx tsc --noEmit -p .` — Expected: sin errores.
- [ ] **Step 3: Commit** `EscenaVuelo.tsx` → `"Add the pinned steep-turn scene for the instructor page"`.

### Task 4: Historia con scroll y voz

**Files:**
- Create: `src/features/instructor/HistoriaInstructor.tsx`

**Interfaces:**
- Consumes: `demoEscarpado` (Task 1); `capitulos`, `momento`, `eventoNuevo` (Task 2); `EscenaVuelo` (Task 3); `useVoz` (`useVoz.ts`, llamado como `useVoz("es", () => null)` y su `decir`) y `PAGINA_INSTRUCTOR.capitulos`.
- Produces: `export function HistoriaInstructor({ cta }: { cta: ReactNode }): JSX.Element`

- [ ] **Step 1: Implement**:
  - Contenedor alto (`~100svh` por capítulo); la escena en un hijo `sticky top-…`. Progreso = `(scrollY − top del contenedor) / (alto − alto de ventana)`, leído en `scroll` y `resize` con `requestAnimationFrame` (un solo rAF pendiente). Se recalcula en `resize`/`orientationchange` (Review Focus 3). El progreso va a `momento` para sacar `t` y el capítulo activo.
  - Escritorio (`lg`): texto a la izquierda (un bloque por capítulo, el activo resaltado) y escena a la derecha. Celular: escena `sticky` arriba en `~55svh` y los textos pasan debajo con fondo para leerse.
  - El botón `cta` aparece debajo del texto del capítulo «debriefing».
  - Botón «🔊 Escuchar al instructor» apagado por defecto; prendido, en cada cambio de `t` usa `eventoNuevo(eventos, tAntes, t)` y `decir` el texto. Se apaga y calla al desmontar.
  - `prefers-reduced-motion: reduce` (con `matchMedia`): sin sticky ni escucha de scroll; por capítulo, su texto y una `EscenaVuelo` congelada en `tFin` (en «instructor» y «error», en el momento de su primer evento).
- [ ] **Step 2: Verify** `npx tsc --noEmit -p .` — Expected: sin errores.
- [ ] **Step 3: Commit** `HistoriaInstructor.tsx` → `"Drive the steep-turn scene with the page scroll"`.

### Task 5: Página nueva y verificación

**Files:**
- Modify: `src/pages/InstructorLanding.tsx`, `src/data/paginaInstructor.ts` (quitar lo que ya no se usa), `src/data/paginaInstructor.test.ts` si toca

**Interfaces:**
- Consumes: `HistoriaInstructor` (Task 4), `botonInstructor`, `PAGINA_INSTRUCTOR`, `PROXIMAMENTE`.

- [ ] **Step 1: Rehacer la página**: portada (eyebrow, título, subtítulo, botón, requisitos; sin la imagen fija) → `<HistoriaInstructor cta={cta} />` → cierre «Ahora vuélalo tú» con `gratis`, lo que viene (lista corta VFR/IFR), una línea para checklist por voz y hojas imprimibles (enlace a `/instructor/hojas`), aviso de beta con el Discord, requisitos y el botón. Se van «Cómo funciona», el bloque `DemoVuelo` y `ListaLecciones` si ya nadie la usa. Quitar de `PAGINA_INSTRUCTOR` solo los campos que nadie más importe (`grep` antes; `titulo`/`subtitulo` se quedan).
- [ ] **Step 2: Run** `npm test` y `npx tsc --noEmit -p .` — Expected: `fail 0` y sin errores.
- [ ] **Step 3: Verify en el navegador** (`preview_start`, `/instructor`):
  - 1280 px y 1536 px: portada con botón visible sin bajar; al bajar, la escena se queda fija, el horizonte se inclina, la trayectoria cierra el círculo, sale el aviso rojo en «Te sales de tolerancia» y al final la tarjeta del debriefing con el botón. Tecla Fin y luego Inicio: la escena salta al estado correcto (Review Focus 1).
  - Celular 375×812 y horizontal 812×375: la escena no tapa el texto (Review Focus 4); sin scroll horizontal (`scrollWidth === innerWidth`).
  - `resize_window` de 1280 a 375 a media historia: la escena sigue en el capítulo correcto (Review Focus 3).
  - Reducir movimiento (forzar `matchMedia` o emulación): cuadros estáticos, nada fijo (Review Focus 5).
  - Consola sin errores; `/` (Home) sigue mostrando su `DemoVuelo`.
  - Captura de pantalla de escritorio y de celular para Erik.
- [ ] **Step 4: Commit** `InstructorLanding.tsx`, `paginaInstructor.ts` (y test si cambió) → `"Turn the instructor page into a scroll story of a steep turn"`.
- [ ] **Step 5:** No se sube a main sin el «sí» de Erik.
