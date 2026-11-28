# Simulador web: elegir helicóptero o avión (C172) — diseño

Fecha: 2026-11-28 · Rama: `simulador-h135` · Antecedente: `2026-11-25-simulador-h135-design.md`

## Intención

El simulador web gratis (`/simulador`) hoy solo vuela el H135. La teoría IFR que practica el cadete es la misma en
helicóptero y en avión; lo que cambia son los mandos. Erik quiere que el cadete escoja primero **helicóptero** o
**avión** y que, según lo que escoja, tenga los mandos de esa aeronave: colectivo, cíclico y pedales en el helicóptero;
elevador, alerones, timón y acelerador en el avión, que despega desde una pista. También con el ratón.

Éxito: un cadete sin simulador abre la página, escoge «Avión», despega del aeropuerto, vuela la lección IFR con el
instructor dentro de la página y aterriza en la pista, sin instalar nada.

## Metas

- Pantalla «¿Qué vas a volar?» antes de elegir lugar: Helicóptero · H135 / Avión · C172. Recordada en el navegador
  (`localStorage`, clave nueva, con try/catch como las demás); se cambia desde «Cambiar lugar».
- Modelo de vuelo de avión de **equilibrio** (opción A, elegida por Erik), en la misma línea que el del H135
  (`modelo.ts`): los mandos piden actitud y potencia y el avión las toma suavemente. No es física de fuerzas.
- Mandos del avión en las dos asignaciones de teclado, ratón y táctil (abajo).
- Despegue desde la cabecera de una pista, pérdida con aviso, aterrizaje en la pista y frenado hasta detenerse.
- Todo lo de navegación queda igual: PFD, HSI con BRG1/BRG2, radios, mapa, piloto automático (sin IAS), instructor IFR.

## No metas (por ahora)

- C152 u otros aviones (vendrán como otra ficha; el diseño debe dejarlo fácil).
- Daños, choques o «se estrelló». Tocar el suelo fuera de la pista no rompe nada.
- Trim, mezcla, magnetos, hélice de paso variable, combustible, tren retráctil.
- Física de fuerzas y momentos (opción B) o un motor de vuelo externo (opción C).
- Checklist: en el simulador web nunca hay checklist (regla de Erik, 2026-11-28, ya en `InstructorRepaso`).

## Anti-metas (sería un fracaso aunque funcione)

- Que el avión se sienta como el helicóptero con otro nombre (sin carrera de despegue, sin pérdida, que se quede quieto
  en el aire).
- Que cambiar a avión rompa o cambie el H135 o sus lecciones.
- Que el instructor califique al avión con reglas del helicóptero o del MSFS (checklist, «avión no es C172», etc.).
- Copiar la marca o el aspecto de Cessna, Garmin o Bendix/King: el avión se llama «C172» (designación de modelo, como ya
  lo usa el sitio) y el panel sigue siendo el dibujo propio actual.
- Cualquier texto con «oficial» o «certificado»; la cabina sigue con «Solo para simulación».

## Enfoques considerados

| | Enfoque | Trade-off |
|---|---|---|
| **A (elegido)** | Modelo de equilibrio como el del H135: elevador → cabeceo pedido, alerones → inclinación, acelerador → potencia; la velocidad sale del balance potencia/cabeceo; pérdida debajo de Vs. | Se siente a avión de entrenamiento, reusa PFD/HSI/AP/instructor, se hace en días. Menos fino que B (sin trim ni guiñada adversa real). |
| B | Física completa (sustentación, resistencia, momentos). | Más realista, semanas de afinar, habría que rehacer el AP. Para IFR aporta poco más. |
| C | Motor externo (JSBSim a WASM). | El más realista; descarga pesada, licencia LGPL, integración arriesgada y choca con lo hecho. |

Erik eligió A (2026-11-28).

## Lo que decidió Erik

- Pantalla de elección antes de las opciones de lugar; según la elección, los mandos de esa aeronave.
- Avión: elevador, alerones, timón, acelerador; despega desde pista.
- **Ratón también en el avión**, igual que hoy en el helicóptero: clic en la vista 3D toma el mando, Esc lo suelta;
  mover = palanca (adelante/atrás elevador, a los lados alerones); rueda = acelerador; botón derecho + mover a los lados = timón.
- Enfoque A.

## Diseño

### Elección de aeronave
- Tipo nuevo `Aeronave = "h135" | "c172"`. Pantalla previa en `ElegirLugar` (o un paso antes de él) con dos botones grandes.
- El encabezado dice «Simulador H135 · gratis» o «Simulador C172 · gratis».
- Con avión, la lista de lugares oculta los aeropuertos sin pistas (helipuertos) y las pistas de helipuerto («H1»…).
  El arranque en el aire en un VOR (radial, distancia, altitud) funciona igual, a 90 kt y con flaps arriba.

### Ficha y modelo del avión (C172, aproximado, para práctica de instrumentos)
Valores de referencia del manual público del C172S, redondeados (el constructor los afina probando):
- Vs0 40 kt (flaps 30), Vs1 48 kt (limpio); Vr 55 kt; Vy 74 kt; crucero ~110 kt a 75 % de potencia; Vno 129; Vne 163.
- Vfe: 10° hasta 110 kt, 20–30° hasta 85 kt (arriba de eso los flaps no bajan, sin daño).
- Inclinación máxima pedida 30°; cabeceo pedido de −15° a +20°.
- Ascenso ~700 ft/min a Vy con potencia completa al nivel del mar; disminuye con la altitud (`sigma`, como el H135).

Comportamiento (función `pasoAvion`, aparte de `paso` del H135, mismo `Estado`):
- **Actitud:** el elevador pide cabeceo y los alerones inclinación, con su constante de tiempo (como el H135).
  Al soltar los alerones (teclado) regresa a nivelado; el elevador se queda donde lo dejas (hace de compensador, igual que
  el cíclico adelante/atrás hoy).
- **Velocidad:** tiende a la de equilibrio de potencia y cabeceo (más potencia o nariz abajo = más rápido).
- **Vertical:** el exceso de potencia sobre la requerida da ascenso; con nariz arriba y poca potencia, la velocidad cae.
- **Viraje:** la razón de viraje sale de la inclinación y la TAS (coordinado); el timón mueve la bola y, en tierra, dirige
  la rueda de nariz. No hay vuelo lateral (`vLat` = 0).
- **Pérdida:** debajo de Vs (según flaps; + un poco con inclinación) suena el aviso de pérdida (unos 5 kt antes) y, ya en
  pérdida, la nariz baja sola y se pierde altura hasta recuperar velocidad. Sin barrena.
- **Suelo:** rueda en la pista con el acelerador; debajo de Vr no despega aunque jale; a Vr con elevador atrás rota y
  sube. Fricción de rodaje; **frenos** (barra espaciadora) para detenerse. Toca el suelo cuando la altura sobre el terreno
  llega a 0; un toque fuerte no tiene consecuencias (sin daños) pero el instructor puede señalar la razón de descenso.
- **Viento:** el mismo `Viento` que ya usa el H135 (deriva en vuelo, componente de frente en la carrera).

### Suelo de la pista (decisión de Claude, 2026-11-28)
- Dentro del rectángulo de cada pista dibujada, el suelo de la física es **plano a la elevación del aeropuerto**, la misma
  altura a la que se dibuja la pista; fuera de las pistas, el terreno de los mosaicos como hoy. Así la carrera de despegue
  no brinca cuando carga un mosaico más fino y no aparecen despegues o toques falsos en `fasesVuelo`.
- Vale para las dos aeronaves: al H135 solo le cambia la altura del suelo encima de una pista (más realista, no cambia
  cómo vuela). Las pruebas del H135 deben seguir pasando.

### Dónde aterriza (decisión de Claude, 2026-11-28)
- Las lecciones regresan al aeropuerto de salida, y el instructor califica `tocoEnPista` contra ese aeropuerto, como hoy
  en MSFS. Aterrizar en otro aeropuerto se puede (sin daños), pero no se califica la pista.
- El trabajo de pistas bien marcadas (aparte) va **antes** que el avión y dibuja las pistas de los aeropuertos cercanos;
  el suelo plano de arriba aplica a toda pista dibujada.

### Arranque en aeropuerto
- El avión aparece **alineado en la cabecera de la pista activa** (la más de frente al viento; sin viento, la más larga),
  motor encendido, flaps arriba, frenos sueltos, acelerador en ralentí.
- El H135 sigue apareciendo donde aparece hoy.

### Mandos del avión

| Mando | Flechas | WASD | Ratón | Táctil |
|---|---|---|---|---|
| Elevador | ↑ ↓ | W S | mover adelante/atrás | palanca derecha |
| Alerones | ← → | A D | mover a los lados | palanca derecha |
| Timón | Z X | Q E | botón derecho + mover | barra de pedales |
| Acelerador | Re Pág / Av Pág | R F | rueda | palanca izquierda |
| Flaps (0-10-20-30) | tecla nueva (propuesta: G baja / T sube) | igual | — | botón |
| Frenos | barra espaciadora | igual | — | botón |
| Centrar palanca | C | C | — | — |

- La guía «Cómo controlar» muestra la tabla de la aeronave elegida y su «Tu primer vuelo» (avión: acelerador a fondo,
  a 55 kt jala suave, sube a 75 kt…).
- El indicador de posición de mandos muestra acelerador, palanca, timón y flaps en el avión.
- Por dentro, `Mandos` puede seguir con los mismos ejes (cx, cy, colectivo→potencia, pedales) más `flaps` y `frenos`;
  cómo nombrarlos se lo dejo al constructor, mientras el H135 no cambie.

### PFD, HSI y piloto automático
- Cinta de velocidad con los arcos del C172 (blanco 40–85, verde 48–129, amarillo 129–163, raya roja 163) en lugar de los del H135.
- Aviso de pérdida visible en el PFD además del sonido.
- Piloto automático: HDG, NAV, APR, ALT, VS y ALT.A (ALT SEL). **Sin IAS** (el botón no aparece con avión).
  En el avión los modos verticales mueven el **cabeceo**, no la potencia (como el AP de un C172); el acelerador queda
  en manos del cadete. Tocar el elevador desconecta el modo vertical; tocar los alerones, el lateral.
- **Protección de pérdida (Erik, 2026-11-28: «que se desconecte»):** cuando suena el aviso de pérdida con el AP puesto,
  el AP se desconecta completo y avisa «AP desconectado: velocidad baja» (en pantalla y por sonido). Así un cadete que deja
  el acelerador bajo en ALT o VS no termina en pérdida con el AP subiendo la nariz.
- HSI, radios, BRG1/BRG2, mapa, «Directo a» sin cambios.

### Instructor
- Las mismas lecciones IFR dentro de la página. Título de la muestra: el del avión web (p. ej. «C172 simulador web»,
  ≤ 20 caracteres) además del actual del H135.
- `esSimWeb` debe reconocer los dos títulos (hoy compara contra uno solo).
- El avión web **no** tiene checklist (ni en la página, ni en el debriefing, ni reprueba por él), aunque su título
  contenga «C172»: hoy `avionDe` lo detectaría como C172 con checklist por voz. Las velocidades del C172 sí se califican
  en el debriefing.
- El avión sí se califica si tocó en la pista (`tocoEnPista`), a diferencia del helicóptero web.
- Regla de terminar con motor apagado y detenido: igual que el H135 web.
- Checkride: el piloto automático que mueve el avión anula, igual que en el H135 web.

## Lo que queda al constructor
- Números finos del modelo (constantes de tiempo, curva de potencia, efecto de flaps) mientras se cumplan las cifras de
  arriba en una prueba de vuelo.
- Dónde vive el código del avión (`modeloAvion.ts`, `fichaAvion.ts`…) y cómo se elige `paso`/`pasoAvion` en `bucle.ts`.
- Teclas exactas de flaps si G/T chocan con algo.
- El dibujo del botón de elección y del indicador de mandos del avión, en el estilo actual de la cabina.
- Dejar listo agregar otra ficha (C152) sin tocar el modelo.

## Restricciones
- React 19, Vite, Tailwind, Three.js ya instalados; nada de servicios de pago; sin dependencias nuevas para el modelo.
- Pruebas `node --experimental-strip-types --test` con la lista explícita en `package.json`.
- El H135 y sus pruebas no cambian de comportamiento.
- Va en la rama `simulador-h135`; push y merge a main solo con OK de Erik.

## Trabajo relacionado, aparte
- Pistas bien marcadas (números, umbral, línea central, bordes, zona de contacto, luces de aproximación/PAPI) en todos los
  aeropuertos cercanos, no solo el de salida. Es un cambio chico e independiente; el avión lo aprovecha. Se diseña por separado.
