# Clase en vivo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** El cadete comparte su vuelo con un código y Erik lo ve en vivo; el debriefing invita al diagnóstico gratis.

**Architecture:** Reglas puras en `src/features/clase/clase.ts` (código, canal, muestra compacta, frescura). Dos hooks de Supabase Realtime broadcast (enviar / escuchar). Dos páginas: `ClaseEnVivo` (cadete) y `AdminClase` (fundador). Tarjeta `TarjetaDiagnostico` en `DebriefingMapa` y en el cierre de `InstructorPrograma`.

**Tech Stack:** React 19, supabase-js 2 (Realtime broadcast), Leaflet, node:test con `--experimental-strip-types`.

**Spec:** `docs/superpowers/specs/2026-12-07-clase-en-vivo-design.md`

## Global Constraints

- Textos prohibidos: «instructor certificado», «CFI», «licencia», «certificado», «certified», «curso oficial», «examen de la AFAC», «con IA».
- Tarjeta: «¿Quieres que revise tu progreso contigo?» / «Diagnóstico 1 a 1 gratis · 30 min por Discord» / botón «Agendar mi diagnóstico» → `ROUTES.diagnostico + "?ref=debriefing"` (EN: «Want me to review your progress with you?» / «Free 1-on-1 assessment · 30 min on Discord» / «Book my assessment» → ruta EN del diagnóstico).
- Nada se guarda en la base de datos; sin migraciones.
- Nuevos `*.test.ts` se agregan a la lista del script `test` de `package.json`.

## Review Focus

- Código escrito con minúsculas, espacios o guion se acepta (`k7p-2qx` → `K7P2QX`); basura → null.
- Sin lector o sin MSFS, el botón de compartir está deshabilitado y dice por qué.
- Al dejar de compartir o salir de la página, el canal se cierra (sin fugas).
- Panel de Erik: datos viejos (>5 s) se marcan «sin datos desde hace X s»; el rastro no crece sin límite.
- Usuario que no es el fundador en `/admin/clase` → redirige a inicio.

---

### Task 1: Reglas de la clase

**Files:** Create `src/features/clase/clase.ts`, `src/features/clase/clase.test.ts`; Modify `package.json` (script test).

**Interfaces — Produces:**
- `ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"` (sin 0/O/1/I).
- `generarCodigo(azar: () => number = Math.random): string` — 6 caracteres de `ALFABETO`.
- `normalizarCodigo(texto: string): string | null` — mayúsculas, quita espacios y guiones; válido si son 6 de `ALFABETO`.
- `canalClase(codigo: string): string` → `` `clase-${codigo}` ``.
- `type MuestraClase = { nombre: string; avion: string; enviadoMs: number; lat?: number; lon?: number; alt: number; vel: number; rumbo: number; vs?: number; incl: number; bola: number; agl: number; flaps?: number; enTierra: boolean; pausa: boolean; aeropuerto: string | null; nav?: { mhz: number; obs?: number; desde?: 0|1|2; desv?: number } }`
- `muestraClase(m: Muestra, nombre: string, aeropuerto: string | null, ahoraMs: number): MuestraClase` — redondea alt/vel/rumbo/vs/agl a enteros, incl a 1 decimal, bola a 2; `nav` solo si `m.navMhz` existe.
- `segundosSinDatos(ultimaMs: number | null, ahoraMs: number): number | null`
- `agregarRastro(rastro: [number, number][], p: [number, number] | null, max = 1800): [number, number][]` — no agrega si p es null o igual al último; recorta a los últimos `max`.

- [ ] Tests (fallan primero): generarCodigo con azar fijo → 6 chars del alfabeto; normalizarCodigo("k7p-2qx")==="K7P2QX", (" K7P 2QX ")==="K7P2QX", ("K7P2Q")===null, ("K7P2QO")===null; canalClase("K7P2QX")==="clase-K7P2QX"; muestraClase redondea y omite nav sin navMhz; segundosSinDatos(null,…)===null, (1000, 4500)===3; agregarRastro recorta y no duplica.
- [ ] Implementar, `node --experimental-strip-types --test src/features/clase/clase.test.ts` verde. Commit.

### Task 2: Hooks de Realtime y páginas

**Files:** Create `src/features/clase/useClaseRealtime.ts`, `src/features/clase/MapaClase.tsx`, `src/pages/ClaseEnVivo.tsx`, `src/pages/AdminClase.tsx`; Modify `src/lib/routes.ts` (`claseEnVivo: "/clase-en-vivo"`, `adminClase: "/admin/clase"`), `src/App.tsx` (rutas lazy con `ProtectedRoute`).

- `useCompartir(codigo: string | null, obtener: () => MuestraClase | null)`: con código abre `supabase.channel(canalClase(codigo))`, y cada 1000 ms `send({ type: "broadcast", event: "muestra", payload })` si hay muestra; limpia con `supabase.removeChannel` al cambiar código o desmontar. Devuelve `estado: "apagado" | "conectando" | "compartiendo" | "error"`.
- `useVerClase(codigo: string | null)`: suscribe `on("broadcast", { event: "muestra" })`; guarda última `MuestraClase`, `recibidaMs` y rastro con `agregarRastro`; limpia igual.
- `ClaseEnVivo`: usa `useLector()`; estado del lector (sin lector → enlace a Descargas; sin simulador); botón «Compartir mi vuelo» deshabilitado si no está `conectado`; muestra el código grande y «Compartiendo con tu instructor»; «Dejar de compartir».
- `AdminClase`: solo `FOUNDER_EMAIL` (si no, `<Navigate to={ROUTES.home}>`); input del código (normalizarCodigo); cabecera nombre · avión · «hace X s» (rojo si >5 s); `MapaClase` (Leaflet, mosaico satelital como `MapaVuelo`, avión rotado por rumbo, rastro, sigue al avión); tablero de números.
- [ ] `npm test` verde, `npx tsc -b` sin errores nuevos. Commit.

### Task 3: Tarjeta del diagnóstico

**Files:** Create `src/features/instructor/TarjetaDiagnostico.tsx`; Modify `src/features/instructor/DebriefingMapa.tsx` (al final), `src/pages/InstructorPrograma.tsx` (bloque cierre), `src/pages/Diagnostico.tsx` (comentarios += `Llegó desde: <ref>` con `fuenteDeEnlace(location.search)`).

- [ ] `npm test` verde, `npx tsc -b`. Commit.

### Task 4: Verificación en el navegador

- [ ] Preview del worktree: `/clase-en-vivo` sin lector muestra el estado y el botón deshabilitado; `/admin/clase` con código; envío simulado desde la consola (`supabase.channel(...).send`) aparece en el panel si Realtime público está activo; tarjeta visible en `/instructor/vuelo/demo`.
