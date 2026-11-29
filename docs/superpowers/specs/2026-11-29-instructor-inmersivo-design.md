# /instructor inmersivo: el scroll es el vuelo

## Intención

Erik quiere que la página pública `/instructor` deje de ser una pila de bloques y se sienta como una experiencia: al bajar, la página explica y van apareciendo imágenes y animaciones que fluyen una a la otra, sin cortes.

**Para quién y para qué:** una persona nueva, que nunca ha oído del instructor, llega (casi siempre desde un Reel o del menú) y la meta es una sola: **que cree su cuenta y pruebe gratis el viraje escarpado.** Todo el recorrido existe para eso.

## Metas

- Quien baja "vive" un viraje escarpado con el instructor antes de probarlo: ve el avión inclinarse, oye o lee lo que le dice el instructor, ve un error y cómo se califica.
- Una sola escena continua: la pantalla del instructor se queda fija y cambia con el scroll; no hay saltos de sección con bordes.
- El botón «Crea tu cuenta y prueba el viraje escarpado gratis» (ya existe, `botonInstructor`) aparece arriba, a media historia (después del debriefing) y al final.

## No metas

- No es un video ni requiere que Erik grabe nada.
- No cambia el instructor ni el lector; solo la página pública.
- No hay versión en inglés en esta entrega.

## Anti-metas (si pasa esto, fracasó aunque funcione)

- Secuestrar el scroll (que la rueda no baje a velocidad normal o que la página "se trabe").
- Que el botón quede escondido detrás de un recorrido largo: debe verse sin bajar en la portada.
- Que en celular se vea mal o vaya a tirones.
- Datos o mensajes inventados. Todo lo que dice el instructor en la escena sale de la lógica real del instructor.
- Presentar como abierto lo que es «solo fundador», o usar «certificado», «licencia», «CFI», «curso oficial», «con IA».
- Imágenes hechas con IA.

## Restricciones

- Stack actual: React + Vite + Tailwind. **Sin dependencias nuevas** (nada de GSAP ni librerías de scroll); `position: sticky` y el progreso del scroll con un hook propio.
- `prefers-reduced-motion`: sin escena fija; cada capítulo se muestra como un cuadro estático (la escena congelada en su momento clave) seguido de su texto.
- Funciona sin sesión; el botón ya decide a dónde lleva con o sin sesión.
- Pruebas con `node --test` como el resto (`src/data/paginaInstructor.test.ts` ya existe).

## Hallazgo que cambia la idea original

El «vuelo demo» que hoy usa la página (`grabacionDemo` en `recorridoDemo.ts`) **no es una grabación real ni es el viraje escarpado**: es un vuelo simulado por nuestro código con **virajes a rumbos**. Para esta página hace falta un demo del **viraje escarpado**, armado igual: muestras simuladas con `simularManiobra` (ya existe, con opción `caidaAltitud`) pasadas por el evaluador real del viraje escarpado, de donde salen la calificación y los mensajes. En la página se rotula «vuelo de demostración».

De dónde sale cada cosa (revisado en el código): `MANIOBRAS["viraje-escarpado"]` en `maniobras.ts` tiene `armar`/`avanzar`/`resultado` (la calificación), `paso`/`orden` (lo que el instructor dice en cada momento), `aviso` (cuando te sales de tolerancia) y `explicar` (el texto del debriefing). Esos son los únicos textos del instructor que muestra la escena.

## Enfoques considerados

- **A. El scroll es el vuelo (elegido por Erik).** Escena fija con el vuelo demo que avanza con el scroll y capítulos de texto. Usa datos que ya produce nuestro código, no requiere grabar, y el visitante vive el viraje antes de probarlo.
- **B. Video de MSFS que avanza con el scroll.** Lo más vistoso, pero depende de que Erik grabe, pesa mucho y en celular se ve a saltos.
- **C. Pulir la página actual con animaciones por bloque.** Barato, pero no se siente continuo.

## Diseño

### La escena (fija mientras dura la historia)

Una "pantalla del instructor" (reusa el marco `Pantalla` y su brillo) con:

- **Actitud:** horizonte que se inclina con el alabeo real del demo (puede reusar el PFD de `src/features/landing/PFD.tsx` o una versión reducida).
- **Altitud y rumbo:** cinta o número de altitud con la banda de ±100 ft del checkride; rumbo que gira.
- **Trayectoria:** vista desde arriba que dibuja el círculo conforme avanza el tiempo.
- **Globo del instructor:** el mensaje que toca en ese segundo.
- **Debriefing:** al final la escena se transforma en la tarjeta de resultado (calificación y el error marcado).

### Capítulos (el texto que pasa junto a la escena)

| # | Título del capítulo | La escena muestra |
|---|---|---|
| 0 | Portada: título, subtítulo, botón y requisitos (texto de `PAGINA_INSTRUCTOR`) | La escena quieta, avión nivelado en la zona |
| 1 | «Llegas a la zona» | Avión recto y nivelado a 3,500 ft |
| 2 | «Entras a 45°» | El horizonte se inclina, la trayectoria empieza el círculo |
| 3 | «El instructor te habla» | Aparecen sus mensajes en su momento |
| 4 | «Te sales de tolerancia» | Caída de altitud fuera de la banda, marca roja |
| 5 | «Lo corriges del otro lado» | Segundo viraje limpio |
| 6 | «Tu debriefing» | La escena se vuelve la tarjeta de resultado; botón |
| 7 | Cierre: «Ahora vuélalo tú», qué es gratis, lo que viene, aviso de beta, requisitos | Sin escena fija; botón final |

El texto exacto de cada capítulo es tarea del constructor, con el tono de la página actual. Los tiempos de cada capítulo salen del demo (inicio del viraje, momento del error, etc.), no se escriben a mano.

### Cómo avanza

- La historia (capítulos 1–6) vive en un contenedor alto; la escena es `sticky`. El progreso del scroll dentro de ese contenedor se convierte en el tiempo `t` del demo.
- Entre capítulos el tiempo avanza continuo (no salta), así el horizonte y la trayectoria se mueven suaves al bajar.
- Escritorio: escena a la derecha y texto a la izquierda. Celular: escena fija arriba (unos 55 % del alto) y el texto pasa por debajo.

### Lo que sale de la página actual

- Se quedan: portada, botón, requisitos, «gratis hoy», «lo que viene» (versión corta), aviso de beta y el enlace al Discord.
- Se van o se funden en la historia: «Cómo funciona» (los 3 pasos se vuelven capítulos), el bloque del reproductor `DemoVuelo` con su botón de play y la imagen fija del debriefing en la portada.
- «Checklist por voz» y «Hojas para imprimir» quedan como una línea en el cierre.

## Decisiones mías (Erik puede cambiarlas)

- El demo tiene dos lados: el primero con una caída de altitud fuera de tolerancia y el segundo limpio. Así se ve un error y que el instructor lo detecta.
- Botón opcional «🔊 Escuchar al instructor», apagado por defecto, que dice los mensajes con la misma voz del navegador que usa el instructor real. Nunca suena solo.
- Sin botón flotante pegado en celular; el botón aparece en la portada, tras el debriefing y al final.

## Lo que queda al constructor

- Componentes y nombres de archivos; si se reusa el PFD o se hace una escena nueva.
- Las curvas de transición y el texto exacto de cada capítulo.
- Funciones puras con su prueba: el demo del viraje escarpado (un error en el lado 1, lado 2 limpio) y el paso de progreso del scroll a tiempo `t` y capítulo activo.
