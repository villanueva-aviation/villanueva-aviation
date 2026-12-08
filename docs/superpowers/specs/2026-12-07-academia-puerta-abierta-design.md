# Academia con la puerta abierta — diseño corto

Fecha: 2026-12-07 · Rama: `academia-abierta`

## Por qué

Erik quiere tres cosas: más uso de la Academia, más suscriptores de Contenido Exclusivo y al menos un alumno nuevo de clases 1 a 1. Las redes tienen alcance (Reels de decenas de miles de vistas), pero toda la Academia está detrás del inicio de sesión: quien llega desde un Reel ve «crea tu cuenta» antes de ver una sola lección. Desde el lanzamiento del 17-nov: 0 usuarios nuevos.

## Qué se construye (decidido por Erik: opción 2)

- **Sin cuenta se puede leer el capítulo 1 de cada uno de los 14 módulos**, completo: animaciones, ejercicios y preguntas entre la lectura. También la etapa Introducción del módulo y la lista de la Academia.
- **Del capítulo 2 en adelante, y la práctica, la evaluación y el proyecto final, piden cuenta gratis.** En lugar de mandar a la pantalla de ingreso, se queda en la página y muestra una tarjeta de candado:
  - título del capítulo y los temas que trae (para que se vea qué hay detrás);
  - botón «Crea tu cuenta gratis y sigue» → `/ingresar?from=<ruta + ?capitulo=N>`, para volver justo ahí;
  - una línea secundaria: «¿Prefieres que te guíe en persona? Clases 1 a 1» → `/asesorias`.
- **El avance sin cuenta se guarda en el navegador** (clave `cadet-progress`, la misma que el sitio ya migra a Supabase la primera vez que alguien entra sin fila remota). Quien lee el capítulo 1 y se registra conserva su avance sin código nuevo de migración.

## Lo que no cambia

- Exámenes por avión, la guía PDF, Mi Formación, Tracker, Evaluaciones y demás siguen protegidos.
- Contenido Exclusivo y su banner al completar módulo, igual.
- No se toca el texto de las lecciones.

## Enfoques considerados

1. Todas las lecciones abiertas, cuenta solo para evaluar y guardar — más tráfico desde Reels de temas avanzados, candado más débil.
2. **Solo el capítulo 1 abierto (elegido)** — obliga a crear la cuenta antes; los Reels de temas que no están en el capítulo 1 llegan a la tarjeta de candado de ese capítulo (ve el título y los temas, no la lectura).
3. Páginas públicas aparte por tema — más contenido duplicado; descartado.

## Decisiones mías (Claude), corregibles

- Candado en la página (tarjeta) y no redirección: así el visitante ve qué hay detrás y el `?ref` del Reel no se pierde.
- Enlace a clases 1 a 1 en la tarjeta de candado, como segunda opción discreta (sirve a la meta del alumno).
- Medición: visitas a `/academia/*` en Cloudflare + registros nuevos por semana con el `embudo.sql` existente; comparar contra el 0 desde el 17-nov.

## Riesgos

- El correo mágico vuelve a `from` con `?capitulo=N`: confirmar que la lista de redirecciones de Supabase acepta la ruta con query (si no, vuelve al módulo sin el capítulo; no rompe).
- Quien ya tenía cuenta y lee sin sesión en otro navegador no fusiona ese avance (la migración solo corre sin fila remota). Aceptable.
