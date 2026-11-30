# /instructor: el vuelo real de fondo (versión C)

**Fecha:** 2026-11-29 · **Base:** spec `2026-11-29-instructor-inmersivo-design.md` (ya en main)

## Por qué
Erik quiere la sensación del video de referencia (webloved, sitio 3D scrubbeado con el scroll): una escena fotorreal a pantalla
completa que avanza cuadro por cuadro al bajar. El objetivo no cambia: que alguien nuevo pruebe el viraje gratis.

## Qué se ve
- Detrás de toda la historia, a pantalla completa y fija, la toma de Erik en MSFS 2024: C172 sobre Bahía de Banderas al
  atardecer, cámara de persecución. Avanza con el scroll, no con el reloj.
- Encima, igual que hoy: la portada, los seis capítulos de texto y la escena del instructor (horizonte, ruta, altitud,
  mensajes, debriefing). Un degradado oscuro del lado del texto lo mantiene legible.
- Recorrido de la toma por capítulo (segundos del video):
  - zona: 1 → 15 (recto y nivelado hacia el sol; se corta el segundo 0 que trae el cursor)
  - entrada: 15 → 22 (entra a la izquierda)
  - instructor: 22 → 40
  - error: 40 → 64 (termina el 360 y nivela)
  - lado2: la misma toma **espejeada** (viraje a la derecha), 12 → 60, con fundido desde el cuadro nivelado anterior
  - debriefing: espejeada 60 → 86 (nivelado hacia el sol)

## Decisiones (de Erik)
- Enfoque C: video de fondo + escena del instructor encima.
- El viraje a la derecha es la misma toma espejeada; no se graba otra.

## Decisiones mías (corrígelas si no)
- **Secuencia de imágenes en un canvas**, no `<video>` con `currentTime`: el scrub con video se traba en iPhone y en Safari.
- Unos 300 cuadros WebP de toda la toma (1 → 86 s); el espejo se dibuja volteando el canvas, sin cuadros extra.
  Dos tamaños: 1280 px de ancho en escritorio y 720 px en celular. Meta: ≤ 20 MB escritorio, ≤ 7 MB celular (se mide al armarlos).
- Carga progresiva: primero 1 de cada 8 cuadros (la historia ya funciona), luego se rellenan. Mientras falta un cuadro se
  dibuja el más cercano ya cargado.
- Cuadros en `public/instructor/viraje/{d,m}/NNN.webp`, en git (Cloudflare Pages los sirve tal cual).
- Movimiento reducido o «ahorro de datos»: un solo cuadro fijo de fondo, sin secuencia.
- La lógica que pasa de capítulo + avance → (segundo del video, espejo, fundido) es pura y lleva pruebas, como `historia.ts`.

## Fuera
- Nada de Three.js ni modelos 3D. Sin audio del video. No cambia el texto, el demo ni la escena del instructor.

## Queda al constructor
Calidad WebP exacta, cuántos cuadros exactos dentro de la meta de peso, el degradado y la opacidad de la tarjeta del texto.

## Cambios durante la construcción
- **La toma sigue el reloj del demo, no el capítulo.** Con el recorrido por capítulo, el fondo ya viraba a la derecha mientras
  el horizonte artificial seguía saliendo del viraje izquierdo. Ahora se amarran los cruces de 20° de inclinación: demo
  79.9 / 111.8 / 119.5 / 151.4 s ↔ toma 15.5 → 64 s (izquierda) y 15.5 → 64 s espejeada (derecha). El fundido al espejo cae
  en el tramo nivelado entre los dos virajes. La tabla por capítulo de arriba queda solo como referencia.
- **Celular = recorte vertical 608×1080** del centro de la toma (el cuadro de 720 px se ampliaba ~4× en un celular de pie).
  Se elige por orientación (vertical → `m/`). Pesos: `d/` 7.6 MB, `m/` 5.6 MB.
- El componente se llama `TomaDeFondo.tsx` (en Windows `FondoViraje.tsx` chocaba con `fondoViraje.ts`).
