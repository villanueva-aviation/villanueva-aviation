# Clase en vivo + invitación al diagnóstico — diseño corto

Fecha: 2026-12-07 · Rama: `clase-en-vivo` · Aprobado por Erik en la conversación («Está bien así, adelante»).

## Por qué

Erik quiere más alumnos 1 a 1 y que los cadetes sientan el realismo de una escuela. El debriefing ya existe (hoja con tolerancias, mapa, repetición); falta que invite a una clase, y que en esa clase Erik vea el vuelo del cadete con números, no solo una pantalla compartida por Discord.

## Qué se construye

1. **Tarjeta en el debriefing** (idea 1): al final de cada debriefing, «¿Quieres que revise tu progreso contigo? Diagnóstico 1 a 1 gratis · 30 min por Discord» → `/asesorias/diagnostico?ref=debriefing`. El diagnóstico anota «Llegó desde: <ref>» en los comentarios de la reserva para que Erik lo vea en su panel.
2. **Clase en vivo** (idea 7, enfoque A):
   - Cadete, `/clase-en-vivo` (con cuenta): estado del lector, botón «Compartir mi vuelo» → código de 6 caracteres; «Compartiendo con tu instructor»; «Dejar de compartir».
   - Erik, `/admin/clase` (solo fundador): escribe el código y ve nombre del cadete, avión, mapa con el avión y su rastro, altitud, velocidad, rumbo, VS, inclinación, bola, AGL, flaps, aeropuerto cercano, NAV1 (frecuencia, OBS, TO/FROM) y «sin datos desde hace X s».
   - Transporte: canal de Supabase Realtime (broadcast) `clase-<código>`, una muestra compacta por segundo. No se guarda nada.

## Enfoques considerados

- **A. Canal en vivo con código (elegido):** sin tabla nueva ni migración, nada guardado.
- B. Igual pero guardando el vuelo: tabla nueva y escrituras cada segundo; la repetición del debriefing ya cubre algo parecido.
- C. Solo compartir pantalla en Discord: sin números ni tolerancias, depende del internet del cadete.

## Fuera de alcance

Simulador web como fuente, guardar o repetir la clase, voz (va por Discord), marcar momentos.

## Decisiones de Claude, corregibles

- Pide cuenta (para mostrar el nombre); el diagnóstico ya la pide.
- 1 muestra por segundo; el código vence al dejar de compartir.
- Sin «fase de vuelo» calculada en el panel: con 1 muestra/s y sin el contexto de lección no es confiable; se muestra En tierra / En vuelo / En pausa + aeropuerto cercano.
- Mapa con la imagen satelital del debriefing (la página es solo del fundador).

## Riesgos

- Supabase Realtime debe permitir canales públicos (Realtime → Settings). Si no, el código no conecta: Erik lo revisa.
- Quien tenga el código podría ver el vuelo; el código es aleatorio y solo vive mientras se comparte. Los datos son del avión, no personales, salvo el nombre que el cadete ya da en la clase.
