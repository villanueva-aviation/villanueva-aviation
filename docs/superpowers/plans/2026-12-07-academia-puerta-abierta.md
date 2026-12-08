# Academia con la puerta abierta Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sin cuenta se lee el capítulo 1 de cada módulo; lo demás muestra una tarjeta de candado que lleva a crear la cuenta y regresa al mismo lugar.

**Architecture:** Dos reglas puras en `rise/reglas.ts` deciden qué está libre. `/academia` y `/academia/:slug` dejan de usar `ProtectedRoute`; `AcademiaModulo` y `LeccionRise` pintan `CandadoCuenta` donde la regla dice que no. `ProgressContext` guarda el avance sin sesión en la clave legada `cadet-progress`, que ya se migra a Supabase en el primer ingreso.

**Tech Stack:** React + react-router, node:test con `--experimental-strip-types`.

**Spec:** `docs/superpowers/specs/2026-12-07-academia-puerta-abierta-design.md`

## Global Constraints

- Prohibido en textos: «instructor certificado», «CFI», «licencia», «certificado», «certified», «curso oficial», «examen de la AFAC», «con IA».
- Textos exactos: botón «Crea tu cuenta gratis y sigue»; línea «¿Prefieres que te guíe en persona? Clases 1 a 1» → `/asesorias`.
- Exámenes por avión, guía PDF, Mi Formación, Tracker, Evaluaciones siguen con `ProtectedRoute`.

## Review Focus

- Con sesión todo se comporta igual que hoy (ningún candado visible).
- `?capitulo=3` sin sesión muestra la tarjeta del capítulo 3, no el capítulo 1.
- El enlace de la tarjeta lleva `from` con `etapa` y `capitulo`, codificado.
- Avance sin sesión sobrevive a recargar la página y pasa a la cuenta al registrarse (cuenta nueva sin fila remota); después de migrar, la clave local se borra.
- Mientras `useAuth().loading`, no parpadea la tarjeta de candado.

---

### Task 1: Reglas de qué está libre

**Files:** Modify `src/features/academia/rise/reglas.ts`; Test `src/features/academia/rise/reglas.test.ts`

**Interfaces — Produces:**
- `capituloLibre(i: number, conSesion: boolean): boolean` — `i` 0-based; libre si hay sesión o `i === 0`.
- `etapaLibre(etapa: string, conSesion: boolean): boolean` — libre si hay sesión o `etapa` es `"introduccion"` o `"leccion"`.
- `enlaceIngreso(slug: string, etapa: string, capitulo?: number): string` — `/ingresar?from=` + `encodeURIComponent("/academia/<slug>?etapa=<etapa>[&capitulo=<n>]")` (capítulo 1-based).

- [ ] Tests: `capituloLibre(0,false)` true, `(1,false)` false, `(5,true)` true; `etapaLibre("leccion",false)` true, `("introduccion",false)` true, `("practica",false)` false, `("evaluacion",true)` true; `enlaceIngreso("comunicaciones","leccion",4)` === `"/ingresar?from=%2Facademia%2Fcomunicaciones%3Fetapa%3Dleccion%26capitulo%3D4"`, `enlaceIngreso("vfr","practica")` === `"/ingresar?from=%2Facademia%2Fvfr%3Fetapa%3Dpractica"`.
- [ ] Run `node --experimental-strip-types --test src/features/academia/rise/reglas.test.ts` → FAIL (no exportadas).
- [ ] Implementar (usar `ROUTES.ingresar` si existe como string; si no, literal).
- [ ] Mismo comando → PASS. Commit.

### Task 2: Avance sin sesión en el navegador

**Files:** Modify `src/features/progress/ProgressContext.tsx`

- Sin `user`: estado inicial = `readStorage(LEGACY_STORAGE_KEY, ESTADO_VACIO)` (reindexado con `reindexarLecciones`), `persist` escribe con `writeStorage(LEGACY_STORAGE_KEY, next)`.
- Tras migrar el legado a la fila remota (`if (legado) await guardarProgresoRemoto(...)`), borrar la clave local (`localStorage.removeItem` con el prefijo de `lib/storage`, o un `removeStorage` nuevo de una línea en `lib/storage.ts`).
- Sin test unitario (pegamento de I/O); se verifica en el navegador en Task 4.
- [ ] `npx tsc -b` sin errores nuevos en estos archivos. Commit.

### Task 3: Tarjeta de candado y rutas abiertas

**Files:** Create `src/features/academia/rise/CandadoCuenta.tsx`; Modify `src/features/academia/rise/LeccionRise.tsx`, `src/pages/AcademiaModulo.tsx`, `src/App.tsx`

**Interfaces:**
- Consumes: Task 1.
- Produces: `CandadoCuenta({ titulo: string; temas: string[]; href: string })` — icono de candado, «Necesitas una cuenta gratis» como subtítulo, el título, la lista de temas (si hay), botón «Crea tu cuenta gratis y sigue» → `href`, línea «¿Prefieres que te guíe en persona? Clases 1 a 1» → `ROUTES.asesorias` (o `/asesorias`). Estilo de las tarjetas existentes (borde `gold-500/30`, `bg-gold-500/[0.06]`, `rounded-2xl`).
- `LeccionRise` recibe `conSesion: boolean`. Si `!capituloLibre(activo, conSesion)`: pinta `CandadoCuenta` con `cap.titulo`, títulos de los temas de los bloques `lectura`, `href = enlaceIngreso(slug,"leccion",activo+1)`, en lugar de `CapituloRise`. En la tira de capítulos, los bloqueados llevan icono `Lock` (lucide) en vez del check.
- `AcademiaModulo`: `conSesion = useAuth().isAuthenticated`; si `useAuth().loading` → `return null`. Etapas práctica/evaluación/proyecto con `!etapaLibre(...)` pintan `CandadoCuenta` (título = etiqueta de la etapa, temas `[]`, `href = enlaceIngreso(slug, etapa)`).
- `App.tsx`: quitar `ProtectedRoute` solo de `ROUTES.academia` y `/academia/:slug`.
- [ ] `npm test` todo verde; `npx tsc -b` sin errores nuevos (los de `three` del simulador ya existían). Commit.

### Task 4: Verificación en el navegador

- [ ] Servidor de desarrollo del worktree (preview). Sin sesión:
  - `/academia` carga sin redirigir.
  - `/academia/fundamentos?etapa=leccion&capitulo=1` muestra la lectura.
  - `?capitulo=2` muestra la tarjeta con su título y temas; el botón apunta al `from` correcto.
  - `?etapa=practica` muestra la tarjeta.
  - Completar un tema y recargar: sigue completado (`localStorage` `villanueva-aviation:cadet-progress`).
- [ ] Captura de pantalla de la tarjeta para Erik.
