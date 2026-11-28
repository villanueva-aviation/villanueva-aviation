# Simulador web: pistas marcadas + avión C172 — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Que el cadete escoja helicóptero (H135) o avión (C172) en `/simulador`, que el avión despegue y aterrice en pistas bien marcadas de los aeropuertos cercanos, con mandos de avión por teclado, ratón y táctil, y que el instructor IFR lo califique sin checklist.

**Architecture:** Primero las pistas (geometría pura en `pistas.ts`, dibujo en `terreno.ts`, suelo plano de la física dentro de cada pista para las dos aeronaves). Luego el avión como una ficha (`fichaAvion.ts`) y un paso de física aparte (`modeloAvion.ts` → `pasoAvion`) con el mismo `Estado` del H135; `bucle.ts` elige `paso` o `pasoAvion` según `Sim.aeronave`. El AP del avión reusa los modos laterales del H135 y mueve el cabeceo en los verticales. El instructor reconoce un segundo título web.

**Tech Stack:** React 19, Vite 8, Tailwind 4, TypeScript, Three.js (ya instalados). Pruebas `node --experimental-strip-types --test` con importaciones `.ts`.

**Spec:** `docs/superpowers/specs/2026-11-28-simulador-avion-design.md`

## Global Constraints

- Todo en el worktree `.claude/worktrees/simulador-h135`, rama `simulador-h135`. Push y merge a main solo con OK de Erik.
- El H135 y sus pruebas no cambian de comportamiento (salvo el suelo plano encima de una pista, que pide el diseño).
- Sin dependencias nuevas, sin servicios de pago.
- Textos en español; nunca «oficial» ni «certificado»; la cabina sigue con «Solo para simulación».
- No copiar marca ni aspecto de Cessna, Garmin, Bendix/King, Airbus: el avión se llama «C172», el panel es el dibujo propio.
- En el simulador web nunca hay checklist (Erik, 2026-11-28).
- Cada archivo de prueba nuevo se agrega a la lista explícita de `"test"` en `package.json`.
- `localStorage` siempre con try/catch, como `CLAVE_AIRE` en `ElegirLugar.tsx`.
- Commits terminan con `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Nunca `git stash` a secas.
- Verificación de cada tarea: `node --experimental-strip-types --test <archivo>`, luego `npm test`, `npx tsc -b`, `npx oxlint` sin errores.

## Review Focus

1. **Terreno más alto que la pista** (mosaico fino arriba de `elevFt` del aeropuerto): la pista dibujada a `elevFt` queda tapada por el terreno o el avión rueda «dentro» del cerro. Se espera ver la pista y rodar sobre ella. La prueba en vivo de la Tarea 2 revisa MMGL, MMMX y un aeropuerto de montaña (MMTO).
2. **Barra espaciadora con un botón de la cabina enfocado** (después de hacer clic en AP o en una perilla): el freno no debe además «pulsar» ese botón. La Tarea 8 agrega `preventDefault` también en `keyup` de teclas del simulador y lo revisa en vivo.
3. **Despegue con viento cruzado o de cola fuerte** (viento elegido en la pantalla de lugar): la cabecera activa debe ser la de más viento de frente; nunca arrancar con viento de cola cuando hay otra cabecera. Prueba de `cabeceraActiva` en la Tarea 1.
4. **Cambiar de avión a helicóptero y volver** desde «Cambiar lugar»: el H135 debe arrancar igual que antes (motor, plataforma, mandos), sin flaps ni frenos pegados. Prueba en `bucle.test.ts` (Tarea 5) y revisión en vivo (Tarea 8).
5. **AP con potencia baja en ALT o VS**: debe desconectarse con «AP desconectado: velocidad baja» antes de la pérdida, nunca subir la nariz hasta perder. Prueba en `piloto.test.ts` (Tarea 6).

---

### Task 1: Geometría de pistas (pura)

**Files:**
- Create: `src/features/simulador/pistas.ts`
- Test: `src/features/simulador/pistas.test.ts` (agregar a `package.json` `"test"`)

**Interfaces:**
- Consumes: `AeropuertoSim`, `PistaSim` de `datos.ts`; `Viento` de `modelo.ts`; `aNm`, `rumbo` de `../home/navGeo.ts` (como en `muestraSim.ts`).
- Produces:
  - `type Marca = { x: number; y: number; largo: number; ancho: number }` — pies. `y` = distancia desde la cabecera hacia dentro donde empieza la marca; `x` = centro de la marca, + a la derecha mirando la pista desde esa cabecera.
  - `marcasPista(largoFt: number, anchoFt: number): Marca[]` — las marcas de **una** cabecera (la otra se dibuja con la misma lista girada 180°).
  - `export const NUMERO = { y: 190, alto: 60 }` — dónde va el número de la pista.
  - `anchoDe(p: PistaSim): number` — `p.anchoFt > 0 ? p.anchoFt : 75`.
  - `esPad(p: PistaSim): boolean` — `/^H/i.test(p.a) || !p.b` (helipuertos «H1» y pistas sin otra cabecera).
  - `sueloPistas(lista: AeropuertoSim[], lat: number, lon: number): number | null` — `elevFt` del aeropuerto si el punto cae dentro del rectángulo de una pista que no es pad (medio ancho + 10 ft a los lados, 100 ft más allá de cada cabecera); si no, `null`.
  - `aeropuertosCerca(lista: AeropuertoSim[], lat: number, lon: number, maxNm = 20, max = 12): AeropuertoSim[]` — por distancia, el más cercano primero.
  - `cabeceraActiva(a: AeropuertoSim, viento: Viento): { ident: string; lat: number; lon: number; rumboV: number } | null` — punto 100 ft dentro de la pista desde la cabecera elegida, rumbo verdadero de despegue; `null` si no hay pistas que no sean pad.
  - `papiBlancas(anguloGrados: number): number` — cuántas de las 4 luces se ven blancas (ajustes 2.5°, 2.83°, 3.17°, 3.5°: blanca si el ángulo es mayor).

Reglas de marcas (FAA simplificadas, valores fijos):
- Umbral: n barras de 150 × 5.75 ft desde `y = 20`; n = 16 si ancho ≥ 200, 12 si ≥ 150, 8 si ≥ 100, 6 si ≥ 75, si no 4. Simétricas, ninguna sobre la línea central, todas dentro del 90 % del ancho.
- Línea central: tramos de 120 × 3 ft con huecos de 80 ft, desde `y = 270` hasta `largo / 2` (sin pasarse).
- Bordes: dos líneas de 3 ft en `x = ±(ancho/2 − 1.5)`, de `y = 0` a `largo / 2`.
- Punto de visada (solo largo ≥ 4,000 ft): dos barras de 150 × 20 ft en `y = 1,020`, a los lados de la central.
- Zona de contacto (solo largo ≥ 5,000 ft): barras de 75 × 6 ft con 5 ft de separación, a cada lado de la central: 3 en `y = 500`, 2 en 1,500 y en 2,000, 1 en 2,500 y en 3,000; solo las que terminan antes de `largo / 2`.

- [ ] **Step 1: Write the failing tests** en `pistas.test.ts`:

```ts
test("umbral: barras según el ancho, simétricas y fuera de la central", () => {
  for (const [ancho, n] of [[60, 4], [75, 6], [100, 8], [150, 12], [200, 16]]) {
    const u = marcasPista(8000, ancho).filter((m) => m.y === 20 && m.largo === 150);
    assert.equal(u.length, n);
    assert.ok(u.every((m) => Math.abs(m.x) >= 3 && Math.abs(m.x) + m.ancho / 2 <= ancho * 0.45));
    assert.equal(Math.round(u.reduce((s, m) => s + m.x, 0)), 0);
  }
});
test("línea central: empieza en 270 ft y no pasa de media pista", () => {
  const c = marcasPista(6000, 100).filter((m) => m.x === 0 && m.ancho === 3);
  assert.equal(Math.min(...c.map((m) => m.y)), 270);
  assert.ok(c.every((m) => m.y + m.largo <= 3000 && m.largo === 120));
});
test("pista corta sin visada ni zona de contacto; larga con las dos", () => {
  const corta = marcasPista(3500, 75);
  assert.ok(!corta.some((m) => m.y === 1020 || m.y === 500));
  const larga = marcasPista(10000, 150);
  assert.equal(larga.filter((m) => m.y === 1020).length, 2);
  assert.equal(larga.filter((m) => m.largo === 75).length, 18);
});
test("sueloPistas: plano dentro de la pista, null fuera y en pads", () => { /* aeropuerto de prueba elev 5016, pista 02/20 de 10,000 x 150; centro → 5016; a 0.5 NM al lado → null; 60 ft fuera del borde → null; un helipuerto H1 → null */ });
test("aeropuertosCerca: ordenados, a 20 NM o menos, máximo 12", () => { /* 15 aeropuertos en línea cada 1 NM → 12, el primero el más cercano; uno a 25 NM no sale */ });
test("cabeceraActiva: la de más viento de frente; sin viento, la pista más larga", () => {
  // Pistas 09/27 (5,000 ft) y 02/20 (8,000 ft). Viento 270/15 → «27», rumbo ≈ 270 (±2).
  // Viento 0 kt → una cabecera de la 02/20. Solo pad H1 → null. El punto queda 100 ft dentro (±15 ft).
});
test("PAPI: 2 blancas en 3°, 0 abajo de 2.5°, 4 arriba de 3.5°", () => {
  assert.equal(papiBlancas(3.0), 2);
  assert.equal(papiBlancas(2.0), 0);
  assert.equal(papiBlancas(2.9), 2);
  assert.equal(papiBlancas(3.3), 3);
  assert.equal(papiBlancas(4.0), 4);
});
```

Los cuerpos en comentario se escriben con los datos y aserciones que dicen.

- [ ] **Step 2:** `node --experimental-strip-types --test src/features/simulador/pistas.test.ts` → FAIL (no existe `pistas.ts`).
- [ ] **Step 3:** Implementar `pistas.ts` con las firmas de arriba. Para dentro/fuera de la pista: proyectar el punto sobre el eje A→B en pies con `aNm` (como `aAeropuerto`).
- [ ] **Step 4:** Misma prueba → PASS; `npm test`, `npx tsc -b`, `npx oxlint` limpios.
- [ ] **Step 5: Commit** `git add src/features/simulador/pistas.ts src/features/simulador/pistas.test.ts package.json` y `git commit -m "Add runway marking geometry, flat runway ground and active runway for the web sim"`.

---

### Task 2: Pistas dibujadas en todos los aeropuertos cercanos + suelo plano

**Files:**
- Modify: `src/features/simulador/terreno.ts:225-255` (`pistas`) y la línea 136 (redibujo al recentrar)
- Modify: `src/features/simulador/VistaSintetica.tsx` (prop y llamada por cuadro)
- Modify: `src/features/simulador/useSimulador.ts:36` (`suelo`) y su `return`
- Modify: `src/pages/Simulador.tsx:59-80` (`sueloFt` de la muestra) y `:169` (prop de la vista)

**Interfaces:**
- Consumes: todo lo de la Tarea 1.
- Produces:
  - `Terreno.pistas(lista: AeropuertoSim[]): void` — redibuja solo si cambia el conjunto de `icao` (clave = icaos unidos); guarda la lista para redibujar al recentrar.
  - `Terreno.actualizarPapi(lat: number, lon: number, altFt: number): void` — cambia el color de cada luz PAPI.
  - `VistaSintetica` props: `{ leer; aeropuertos: AeropuertoSim[]; terrenoRef }` (en lugar de `aeropuerto`). Cada 250 ms, junto a `terreno.actualizar`, llama `terreno.pistas(aeropuertosCerca(aeropuertos, e.lat, e.lon))`; cada cuadro, `terreno.actualizarPapi(e.lat, e.lon, e.altFt)`.
  - `useSimulador` devuelve además `sueloEn(lat: number, lon: number): number | null` = `sueloPistas(cerca, lat, lon) ?? terrenoRef.current?.alturaEn(lat, lon) ?? null`, con `cerca` recalculado con `aeropuertosCerca(datos.aeropuertos, …)` una vez por segundo de reloj de pared dentro del bucle. El `suelo` que recibe `avanzar` es `sueloEn`.
  - En `Simulador.tsx`, la muestra usa `sueloEn(s.e.lat, s.e.lon) ?? arranque.respaldoFt` (la misma altura que la física, así `agl` y `fasesVuelo` ven lo mismo).

Dibujo (a `elevFt * M_POR_FT + 0.5`, con el `polygonOffset` de hoy):
- Asfalto gris oscuro `0x3a3d42`; marcas blancas `0xf0f0f0` con `polygonOffsetUnits` un poco más negativo que el asfalto para que no parpadeen.
- Número de cada cabecera con `THREE.CanvasTexture` (texto del `ident` tal cual: «09», «27L»; la letra más cerca del umbral), sans-serif negrita, en `NUMERO.y` con `NUMERO.alto`. Una textura por texto, liberada en `pistas()` al quitar el grupo (`material.map.dispose()`).
- PAPI (pistas ≥ 3,000 ft): 4 cajas de 3 × 3 × 1.5 ft a la izquierda, a 50 ft del borde y 30 ft entre ellas, a la altura de la visada (1,020 ft). La de afuera usa el ajuste más alto. Color por `papiBlancas` con el ángulo desde el avión hasta la caja; solo cuando el avión está a menos de 6 NM y delante de esa cabecera.
- Luces de aproximación (pistas ≥ 5,000 ft): barras blancas de 40 × 3 ft cada 100 ft hasta 1,400 ft antes del umbral, sobre el eje.
- Pads (`esPad`) y aeropuertos con `helipuerto`: el círculo de hoy.

- [ ] **Step 1:** Implementar los cambios de arriba (es dibujo y cableado; la lógica ya tiene prueba en la Tarea 1).
- [ ] **Step 2:** `npm test`, `npx tsc -b`, `npx oxlint` → limpios (las pruebas del H135 siguen pasando).
- [ ] **Step 3: Prueba en vivo** con `preview_start` `simulador-dev`: H135 en MMGL. En la vista 3D se ven las pistas de MMGL con umbral, números «02»/«20», central, bordes y visada; al volar 15 NM hacia MMMX aparecen sus pistas. En MMTO (montaña) la pista se ve y no la tapa el terreno (Review Focus 1). Si el terreno tapa la pista, regla: dibujar el grupo de esa pista a `max(elevFt, terreno más alto en sus esquinas y centro)` y usar esa misma altura en `sueloPistas` (ledger como Ruling). Captura de pantalla para Erik.
- [ ] **Step 4: Commit** `git add` de los cuatro archivos y `git commit -m "Draw marked runways with PAPI at nearby airports and make runway ground flat"`.

---

### Task 3: Ficha y física del C172

**Files:**
- Create: `src/features/simulador/fichaAvion.ts`
- Create: `src/features/simulador/modeloAvion.ts`
- Test: `src/features/simulador/modeloAvion.test.ts` (agregar a `package.json`)

**Interfaces:**
- Consumes: `Estado`, `Objetivos`, `Viento`, `sigma` de `modelo.ts`.
- Produces:
  - `type FichaAvion = { nombre: string; vs0: number; vs1: number; vr: number; vy: number; vno: number; vne: number; vfe10: number; vfe30: number; cabeceoMax: number; cabeceoArribaMax: number; inclinacionMax: number; pesoLb: number; /* + constantes de afinación que elija el constructor */ }`. Los tres campos `cabeceoMax`, `cabeceoArribaMax`, `inclinacionMax` con el mismo nombre que en `Ficha`, para que `aObjetivos` sirva igual.
  - `export const C172: FichaAvion` con `nombre: "C172"`, vs0 40, vs1 48, vr 55, vy 74, vno 129, vne 163, vfe10 110, vfe30 85, cabeceoMax 15, cabeceoArribaMax 20, inclinacionMax 30, pesoLb 2300.
  - `vPerdida(f: FichaAvion, flaps: number, inclinacion: number): number` = `(f.vs1 − (f.vs1 − f.vs0) · flaps / 30) / √cos(inclinación)`.
  - `avisoPerdida(f: FichaAvion, e: Estado, flaps: number): boolean` = `!e.enTierra && e.ias < vPerdida(f, flaps, e.inclinacion) + 5`.
  - `flapsSiguientes(f: FichaAvion, flaps: number, dir: 1 | -1, ias: number): number` — pasos 0-10-20-30; subir siempre; bajar a 10 solo con ias ≤ vfe10, a 20 o 30 solo con ias ≤ vfe30 (si no, se queda).
  - `ajusteNivelado(f: FichaAvion, ias: number, altFt: number): { potencia: number; cabeceo: number }` — acelerador y cabeceo que sostienen ese IAS nivelado con flaps arriba (para el arranque en el aire).
  - `pasoAvion(e: Estado, o: Objetivos, f: FichaAvion, flaps: number, frenos: boolean, viento: Viento, sueloFt: number, dt: number): Estado` — `o.colectivo` es el acelerador (0..1) y `o.pedales` el timón; devuelve `colectivo: o.colectivo`, `vLat: 0`.

Modelo (opción A, equilibrio; los números finos son del constructor mientras pasen las pruebas): actitud hacia lo pedido con constante de tiempo; ángulo de ataque que crece al bajar la velocidad (menos con flaps); trayectoria = cabeceo − ángulo de ataque; la velocidad cambia por (empuje − resistencia) − g·sen(trayectoria), con empuje × `sigma`; en pérdida (`ias < vPerdida`) el cabeceo pedido se fuerza hacia −5° y no se puede subir; viraje coordinado `1091·tan(inclinación)/TAS` °/s; en el aire el timón solo mueve la bola; en tierra el timón dirige la rueda de nariz (giro proporcional a la velocidad, tope ~20 °/s), cabeceo pedido limitado a 0 hasta `vr − 5`, despega solo con `ias ≥ vr` y cabeceo ≥ 5°; fricción de rodaje y frenos; el viento de frente suma a la IAS en tierra; al tocar suelo con `vs ≤ 0`: en tierra, `vs = 0`, sin daño.

- [ ] **Step 1: Write the failing tests** en `modeloAvion.test.ts`. Un ayudante de prueba `volar(e, seg, mando: (e) => Objetivos, flaps = 0, frenos = false)` que llama `pasoAvion` a `DT = 0.02` con viento 0 y suelo 0, y un mando de prueba que ajusta el cabeceo pedido con una P simple sobre la velocidad o la VS (solo en la prueba):

```ts
test("velocidades de pérdida: 48 limpio, 40 con flaps 30, más con inclinación", () => {
  assert.equal(vPerdida(C172, 0, 0), 48);
  assert.equal(vPerdida(C172, 30, 0), 40);
  assert.ok(Math.abs(vPerdida(C172, 0, 30) - 51.6) < 0.2);
});
test("flaps: no bajan arriba de Vfe; suben siempre", () => {
  assert.equal(flapsSiguientes(C172, 0, 1, 115), 0);
  assert.equal(flapsSiguientes(C172, 0, 1, 100), 10);
  assert.equal(flapsSiguientes(C172, 10, 1, 95), 10);
  assert.equal(flapsSiguientes(C172, 10, 1, 80), 20);
  assert.equal(flapsSiguientes(C172, 30, -1, 120), 20);
  assert.equal(flapsSiguientes(C172, 30, 1, 60), 30);
});
test("a Vy con potencia completa sube 550–850 ft/min al nivel del mar", ...);        // 120 s sosteniendo 74 kt → vs en [550, 850]
test("a 8,000 ft sube menos que al nivel del mar", ...);                              // vs(8000) < 0.75 · vs(0)
test("crucero: 75 % de potencia nivelado da 100–120 kt", ...);                       // 180 s sosteniendo vs ≈ 0 → ias en [100, 120]
test("ralentí a 65 kt baja 500–900 ft/min", ...);                                    // vs en [−900, −500]
test("ajusteNivelado a 90 kt sostiene la altitud ±100 ft por 30 s", ...);
test("pérdida: ralentí y nariz arriba → avisa antes de Vs y luego baja la nariz", ...); // aviso con ias en [vs1, vs1+5]; ya abajo de vs1, cabeceo baja ≥ 5° en 3 s y vs < 0
test("carrera: potencia completa llega a Vr en 8–30 s y no despega sin jalar", ...);
test("abajo de Vr no despega aunque jale", ...);                                       // 45 kt, cabeceo pedido +20, 5 s → enTierra
test("a Vr jalando despega y sube", ...);                                              // a 55 kt cabeceo +10: enTierra false en ≤ 8 s, vs > 300 a los 10 s
test("frenos: de 50 kt se detiene en menos de 12 s; sin frenos sigue arriba de 20 kt", ...);
test("en tierra el timón gira la nariz; en el aire solo mueve la bola", ...);
test("inclinación de 30° a 100 kt vira a unos 3.3°/s, sin vuelo lateral", ...);      // vLat siempre 0
test("al tocar el suelo queda en tierra sin rebotar", ...);                            // de 50 ft bajando 500 ft/min → enTierra, vs 0, altFt = suelo
```

- [ ] **Step 2:** `node --experimental-strip-types --test src/features/simulador/modeloAvion.test.ts` → FAIL (no existen los módulos).
- [ ] **Step 3:** Implementar `fichaAvion.ts` y `modeloAvion.ts` con las firmas de arriba; afinar constantes hasta que pasen. Dejar la ficha lista para otra (C152) sin tocar `pasoAvion`.
- [ ] **Step 4:** Misma prueba → PASS; `npm test`, `npx tsc -b`, `npx oxlint` limpios.
- [ ] **Step 5: Commit** `git commit -m "Add a C172 equilibrium flight model for the web sim"` con los tres archivos y `package.json`.

---

### Task 4: Mandos del avión (teclas nuevas)

**Files:**
- Modify: `src/features/simulador/mandos.ts:13-20`
- Test: `src/features/simulador/mandos.test.ts`

**Interfaces:**
- Produces: `traducir` deja pasar `Space`, `KeyG`, `KeyT` en las dos asignaciones (iguales a sí mismas). `avanzarTeclado`, `aplicarRaton`, `aObjetivos` sin cambios: en el avión `colectivo` = acelerador y `pedales` = timón. `aObjetivos` pasa a aceptar `Pick<Ficha, "cabeceoMax" | "cabeceoArribaMax" | "inclinacionMax">`.

- [ ] **Step 1:** Prueba `"flaps y frenos pasan en las dos asignaciones"`: `traducir("Space","flechas") === "Space"`, `traducir("KeyG","wasd") === "KeyG"`, `traducir("KeyT","flechas") === "KeyT"`, y `traducir("KeyH","wasd") === null`.
- [ ] **Step 2:** `node --experimental-strip-types --test src/features/simulador/mandos.test.ts` → FAIL.
- [ ] **Step 3:** Agregar las tres teclas a `CLASICAS` y a `WASD`; ampliar el tipo de `aObjetivos`.
- [ ] **Step 4:** PASS; `npm test`, `npx tsc -b`.
- [ ] **Step 5: Commit** `git commit -m "Let flaps and brake keys through in both keyboard layouts"`.

---

### Task 5: Bucle por aeronave y arranque en la cabecera

**Files:**
- Modify: `src/features/simulador/bucle.ts` (`Sim`, `avanzar`, `inicio`)
- Test: `src/features/simulador/bucle.test.ts`

**Interfaces:**
- Consumes: `C172`, `pasoAvion`, `flapsSiguientes`, `ajusteNivelado`, `avisoPerdida` (Tarea 3); en esta tarea el avión vuela sin AP (objetivos = mandos); la Tarea 6 agrega `pilotarAvion`.
- Produces:
  - `export type Aeronave = "h135" | "c172"`.
  - `Sim` agrega `aeronave: Aeronave`, `flaps: number` (0/10/20/30), `flapsListo: boolean` (ni G ni T apretadas: la siguiente pulsación cuenta).
  - `inicio(lugar, enElAire?, aeronave: Aeronave = "h135"): Sim` — el H135 exactamente como hoy (con `aeronave: "h135"`, `flaps: 0`, `flapsListo: true`). El C172: en tierra, cabeceo 0, motor encendido, acelerador 0, rumbo `lugar.rumboV`; en el aire, 90 kt, flaps 0, `mandos.colectivo` y `mandos.cy` de `ajusteNivelado(C172, 90, altFt)` (cy = −cabeceo / cabeceoArribaMax si cabeceo > 0), `sel.iasSel` sin uso.
  - `avanzar(...)` misma firma. Con `c172`: `KeyG` baja y `KeyT` sube un paso de flaps al apretarse (con `flapsListo`); frenos = `teclas.has("Space")`; `pasoAvion(..., C172, s.flaps, frenos, ...)` con el mismo `suelo(...) ?? sueloRespaldoFt`; sin motor el acelerador queda en 0 como el colectivo hoy.

- [ ] **Step 1: Write the failing tests** en `bucle.test.ts`:
  - `"H135 arranca igual que antes"`: `inicio(lugar)` tiene `aeronave "h135"`, `flaps 0` y el resto igual a hoy (comparar `e`, `mandos`, `motor`, `sel` con los valores de la prueba que ya existe).
  - `"C172 en tierra: motor encendido, ralentí, rumbo de la pista"`.
  - `"C172 en el aire a 90 kt sostiene altitud ±150 ft por 20 s sin tocar nada"` (avanzar con teclas vacías, suelo 0).
  - `"G baja un paso por pulsación, T sube"`: mantener `KeyG` 10 pasos → flaps 10 (no 30); soltar, apretar otra vez → 20; `KeyT` → 10.
  - `"barra espaciadora frena en tierra"`: C172 rodando a 40 kt con acelerador 0 → con `Space` gs < 1 antes que sin él.
  - `"volver al H135 no hereda flaps"`: `inicio(lugar, undefined, "h135")` después de un C172 con flaps 30 → flaps 0 y `avanzar` del H135 igual que antes.
- [ ] **Step 2:** `node --experimental-strip-types --test src/features/simulador/bucle.test.ts` → FAIL.
- [ ] **Step 3:** Implementar. El seguimiento de la palanca por el AP (líneas 54-58) queda para el H135; el del avión lo agrega la Tarea 6.
- [ ] **Step 4:** PASS; `npm test`, `npx tsc -b`, `npx oxlint`.
- [ ] **Step 5: Commit** `git commit -m "Run the C172 model from the sim loop with flaps, brakes and a runway start"`.

---

### Task 6: Piloto automático del avión

**Files:**
- Modify: `src/features/simulador/piloto.ts`
- Modify: `src/features/simulador/bucle.ts` (llamar `pilotarAvion` y que la palanca siga al AP)
- Test: `src/features/simulador/piloto.test.ts`

**Interfaces:**
- Produces:
  - `export const AVISO_VELOCIDAD_BAJA = "AP desconectado: velocidad baja"`.
  - `pilotarAvion(ap: EstadoAp, e: Estado, sel: Selecciones, guia: Guia | null, manual: Objetivos, tocado: { lat: boolean; lon: boolean }, f: FichaAvion, flaps: number, decl: number, dt: number): { ap: EstadoAp; objetivos: Objetivos }`.
  - La parte lateral de `pilotar` (desconexión por tocar, armado/captura, `inclinacionHacia`) se saca a una función interna que usan las dos; `pilotar` del H135 no cambia de comportamiento (sus pruebas siguen igual).
  - En el avión: los modos verticales (ALT, VS, ALTA con la misma regla de captura a 200 ft) dan una VS objetivo y la convierten en **cabeceo** pedido; `manual.colectivo` (acelerador) pasa sin cambio; `ap.ias` se ignora; tocar el elevador (`tocado.lon`) pasa el vertical a ATT con aviso `"<modo> desconectado"`. Si `avisoPerdida(f, e, flaps)` con el AP puesto: `{ ...AP_APAGADO, aviso: AVISO_VELOCIDAD_BAJA }` y objetivos = `manual`.
  - En `bucle.ts` con `c172`: si `ap.vert !== "ATT"`, `mandos.cy` sigue al cabeceo pedido (misma fórmula que hoy para IAS); el acelerador nunca lo mueve el AP.

- [ ] **Step 1: Write the failing tests** (volando con `pasoAvion` a 50 Hz):
  - `"ALT sostiene la altitud ±50 ft por 60 s a potencia de crucero"`.
  - `"VS 500 con potencia completa sube entre 400 y 600 ft/min"`.
  - `"ALT.A captura la altitud seleccionada ±100 ft"`.
  - `"el AP mueve el cabeceo, nunca el acelerador"`: objetivos.colectivo === manual.colectivo en cada paso.
  - `"tocar el elevador desconecta el vertical, no el lateral"`.
  - `"con ralentí en ALT se desconecta antes de la pérdida"`: AP en ALT, acelerador 0 → en algún paso `ap.ap === false` y `aviso === AVISO_VELOCIDAD_BAJA`; la IAS mínima mientras el AP estuvo puesto ≥ `vPerdida(C172, 0, 0)`.
  - `"el H135 no cambia"`: las pruebas existentes de `pilotar` pasan sin tocarlas.
- [ ] **Step 2:** `node --experimental-strip-types --test src/features/simulador/piloto.test.ts` → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** PASS; `npm test`, `npx tsc -b`, `npx oxlint`.
- [ ] **Step 5: Commit** `git commit -m "Add a pitch-based autopilot for the web C172 that drops off near the stall"`.

---

### Task 7: Instructor con el avión web

**Files:**
- Modify: `src/features/instructor/simWeb.ts`
- Modify: `src/features/instructor/fuenteMuestras.ts:10`
- Modify: `src/features/instructor/repaso.ts:197-200` (`avionDe`) y `:388` (`tocoEnPista`)
- Modify: `src/features/instructor/useIntento.ts:87`
- Modify: `src/features/simulador/muestraSim.ts` (`titulo`, `peso`)
- Modify: `src/pages/InstructorRepaso.tsx:121-122, 211-212` (textos web por aeronave)
- Modify: `src/pages/Simulador.tsx` (la fuente lleva `titulo`)
- Test: `src/features/instructor/repaso.test.ts`, `src/features/instructor/debriefingRepaso.test.ts`, `src/features/instructor/fasesVuelo.test.ts`, `src/features/simulador/muestraSim.test.ts`

**Interfaces:**
- Produces:
  - `export const TITULO_SIM_WEB_AVION = "C172 simulador web"` (18 caracteres).
  - `esSimWeb(m)` = título igual a cualquiera de los dos. `anulaPorAp` sin cambio (ya usa `esSimWeb`).
  - `tituloSimWeb(a: Aeronave): string`.
  - `FuenteMuestras = { titulo: string; suscribir(...) }`; `useIntento` guarda `fuente ? fuente.titulo : d.avion`.
  - `avionDe(TITULO_SIM_WEB_AVION)` → `{ nombre: "C172", voz: null, c172: true }` (velocidades del C172 sí, checklist no).
  - `tocoEnPista`: se califica para todo menos el H135 web (`m.titulo !== TITULO_SIM_WEB`).
  - `aMuestra`: `titulo: tituloSimWeb(s.aeronave)`, `peso`: 5500 en el H135, `C172.pesoLb` en el avión.
  - Textos web en `InstructorRepaso` por aeronave: avión → «Vuelo completo en el C172, del despegue hasta apagar el motor. Aquí no hay checklist: la lección es solo de IFR.» / «Regresa al aeropuerto de salida, aterriza en la pista y apaga el motor.» (y en inglés: «A full flight in the C172, from takeoff until engine shutdown. There is no checklist here: the lesson is IFR only.» / «Come back to the departure airport, land on the runway and shut down the engine.»). H135 sin cambio.

- [ ] **Step 1: Write the failing tests:**
  - `repaso.test.ts` `"avión web: aterrizar en la pista sí se califica"` (muestras con `TITULO_SIM_WEB_AVION` → `tomas.tocoEnPista === true`) y `"H135 web: no se califica la pista"` (→ `null`, como hoy).
  - `debriefingRepaso.test.ts` `"avión web: sin checklist pero con velocidades del C172"`: `avionDe(TITULO_SIM_WEB_AVION)` da `voz: null`, `c172: true`; el debriefing no tiene renglón de checklist y sí el de rotación.
  - `fasesVuelo.test.ts` `"avión web: terminado al apagar detenido, como el H135 web"`.
  - `muestraSim.test.ts` `"el avión manda su título y su peso"`: `aMuestra` de un Sim `c172` → `titulo === "C172 simulador web"`, `peso === 2300`; el H135 sigue con `"H135 simulador web"` y 5500.
- [ ] **Step 2:** Correr los cuatro archivos → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** PASS; `npm test`, `npx tsc -b`, `npx oxlint`.
- [ ] **Step 5: Commit** `git commit -m "Teach the IFR instructor about the web C172 (no checklist, runway graded)"`.

---

### Task 8: Pantalla de elección y cabina del avión

**Files:**
- Modify: `src/features/simulador/ElegirLugar.tsx` (paso previo, filtro, arranque en cabecera)
- Modify: `src/pages/Simulador.tsx` (aeronave en `arranqueDe`, encabezado, bocina)
- Modify: `src/features/simulador/Pfd.tsx` (arcos y aviso)
- Modify: `src/features/simulador/PanelAp.tsx` (sin IAS en avión)
- Modify: `src/features/simulador/Controles.tsx` (guía, posición de mandos, palancas táctiles por aeronave)
- Modify: `src/features/simulador/useControles.ts:46-49` (`preventDefault` en `keyup`)
- Modify: `src/features/instructor/tonos.ts` solo si hace falta un tono nuevo

**Interfaces:**
- Consumes: `Aeronave`, `inicio(..., aeronave)` (T5); `cabeceraActiva` (T1); `avisoPerdida`, `C172` (T3); `AVISO_VELOCIDAD_BAJA` (T6); `sonarTonos` de `tonos.ts`.
- Produces:
  - `CLAVE_AERONAVE = "simulador-aeronave"` en `ElegirLugar.tsx`; `Eleccion` agrega `aeronave: Aeronave`.
  - Pantalla «¿Qué vas a volar?» con dos botones grandes: «Helicóptero · H135» y «Avión · C172» (dibujo propio, estilo de la cabina actual). Aparece si no hay elección guardada; con una guardada se muestra la lista con un enlace «Cambiar a avión / helicóptero».
  - Con avión: la lista oculta aeropuertos con `helipuerto` o sin pistas que no sean pad; al elegir aeropuerto, `lugar` = `cabeceraActiva(a, viento)`; el texto de ayuda dice «un aeropuerto para despegar desde la pista».
  - Encabezado `Simulador ${aeronave === "c172" ? "C172" : "H135"} · gratis`.
  - `Pfd` prop nueva `avion?: { ficha: FichaAvion; perdida: boolean }`: la cinta de velocidad dibuja arcos blanco 40–85, verde 48–129, amarillo 129–163 y raya roja 163; con `perdida`, letrero «PÉRDIDA» rojo arriba de la actitud.
  - `PanelAp` prop `sinIas?: boolean` que quita el botón y la perilla IAS.
  - Bocina de pérdida: mientras `avisoPerdida`, un tono repetido cada ~0.5 s con `sonarTonos`; al aparecer `AVISO_VELOCIDAD_BAJA`, dos tonos. Sin sonido si la pestaña está oculta.
  - `GuiaControles({ aeronave })`: la tabla del avión (Elevador, Alerones, Timón, Acelerador, Flaps G/T, Frenos barra espaciadora, Centrar C) con las columnas de hoy (teclado según asignación, ratón, celular) y «Tu primer vuelo» del avión: «Acelerador a fondo (Re Pág o R). A 55 kt jala suave (↓ o S) hasta despegar. Sube a 75 kt. Arriba de 1,000 ft sobre el terreno, potencia de crucero y nivela.» Más una línea: «Para aterrizar: flaps abajo debajo de 85 kt, unos 65 kt en final y frena con la barra espaciadora.»
  - `PosicionMandos({ m, aeronave, flaps })`: en el avión, «Acelerador» (barra), «Palanca» (cuadro), «Timón» y «Flaps N°».
  - `PalancasTactiles`: en el avión la izquierda dice «Acelerador ↕ · Timón ↔» y la derecha «Palanca»; botones «Flaps ▼», «Flaps ▲» y «Frenos» que agregan/quitan `KeyG`, `KeyT`, `Space` de `teclas` en `pointerdown`/`pointerup`/`pointercancel`.
  - `useControles`: `ev.preventDefault()` también en `keyup` cuando `traducir` devuelve tecla (Review Focus 2).

- [ ] **Step 1:** Implementar.
- [ ] **Step 2:** `npm test`, `npx tsc -b`, `npx oxlint` limpios.
- [ ] **Step 3: Prueba en vivo** (`simulador-dev`, 1366×650 y móvil 375):
  - Elegir «Avión», MMGL con viento 200/10 → aparece en la cabecera 20, alineado, motor encendido.
  - Acelerador a fondo, rota a 55 kt, sube; arriba de Vy, potencia de crucero; AP ALT y HDG funcionan; IAS no aparece.
  - Acelerador a ralentí en ALT → «AP desconectado: velocidad baja», bocina; «PÉRDIDA» en el PFD al seguir jalando.
  - Ratón: clic en la vista, mover = palanca, rueda = acelerador, botón derecho = timón; Esc suelta.
  - Regresar a MMGL, flaps G, aterrizar en la pista, frenar con espacio hasta detenerse; con un botón de AP enfocado, la barra espaciadora no lo pulsa.
  - «Cambiar lugar» → Helicóptero → el H135 arranca y vuela como antes.
  - Móvil: botones Flaps y Frenos visibles y sin tapar las palancas.
  - Capturas para Erik.
- [ ] **Step 4: Commit** `git commit -m "Let cadets pick the H135 or the C172 in the web sim, with airplane controls"`.

---

## Después del plan

- Revisión final de toda la rama (un revisor fresco).
- Erik prueba en el preview con sesión: despegue, lección IFR y aterrizaje en el avión; el H135 sigue igual.
- Push y merge solo con su OK.
