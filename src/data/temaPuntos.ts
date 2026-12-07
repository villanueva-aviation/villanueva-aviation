/**
 * Versión escaneable de cada lección: una idea clave y tres a cinco puntos.
 *
 * El párrafo completo sigue viviendo en `texto` (moduleContent.ts) y se puede
 * desplegar desde la lección. Esto NO lo sustituye: lo antepone, porque un
 * párrafo de cien palabras justificado es un muro y la mayoría de los cadetes
 * lo saltan. Un tema sin entrada aquí se muestra como siempre.
 *
 * Al escribir puntos: fieles al texto, sin dato nuevo que no esté ahí.
 * El `titulo` es una etiqueta de dos a cuatro palabras; el `texto`, una frase.
 */

export interface TemaPunto {
  titulo: string;
  texto: string;
}

export interface TemaDestacado {
  /** Lo que debe quedarse aunque olviden todo lo demás. Una frase. */
  clave: string;
  puntos: TemaPunto[];
}

export const TEMA_PUNTOS: Record<string, TemaDestacado> = {
  // ---------- Fundamentos ----------
  "fundamentos-tema1": {
    clave: "Un avión no flota: genera activamente la fuerza que lo sostiene.",
    puntos: [
      { titulo: "Más pesado que el aire", texto: "se sostiene por las fuerzas aerodinámicas que produce su propio movimiento." },
      { titulo: "No es un globo", texto: "un dirigible flota; un avión tiene que fabricar su sustentación todo el tiempo." },
      { titulo: "El ala hace la fuerza", texto: "la sustentación nace del aire moviéndose sobre el perfil del ala." },
      { titulo: "El motor da el movimiento", texto: "sin velocidad no hay sustentación: por eso las dos cosas van juntas." },
    ],
  },
  "fundamentos-tema4": {
    clave: "Cinco grupos, y cada uno cumple una función en el equilibrio del vuelo.",
    puntos: [
      { titulo: "Fuselaje", texto: "la estructura central; aloja cabina, pasajeros y carga." },
      { titulo: "Alas", texto: "generan la sustentación y suelen alojar el combustible." },
      { titulo: "Empenaje (cola)", texto: "estabilizadores horizontal y vertical, con elevador, timón y compensador: estabilidad de cabeceo y de dirección." },
      { titulo: "Tren de aterrizaje", texto: "soporta el peso en tierra y absorbe el impacto del aterrizaje." },
      { titulo: "Grupo motopropulsor", texto: "motor y hélice o turbina: es lo que genera el empuje." },
      { titulo: "Por qué los nombres", texto: "es el idioma con el que hablas con instructores, mecánicos y controladores." },
    ],
  },
  "fundamentos-tema2": {
    clave: "En vuelo recto y nivelado a velocidad constante, las cuatro se cancelan.",
    puntos: [
      { titulo: "Sustentación", texto: "la generan las alas y se opone al peso." },
      { titulo: "Peso", texto: "la gravedad actuando sobre la masa total de la aeronave." },
      { titulo: "Empuje", texto: "lo produce el motor y se opone a la resistencia." },
      { titulo: "Resistencia", texto: "se opone al avance; viene de la forma y la fricción del avión y de producir sustentación." },
      { titulo: "El equilibrio se rompe a propósito", texto: "cambiar actitud, potencia o configuración produce una reacción: subir, bajar, acelerar o frenar." },
    ],
  },
  "fundamentos-tema3": {
    clave: "Bernoulli y Newton no compiten: describen la misma sustentación desde dos ángulos.",
    puntos: [
      { titulo: "Bernoulli", texto: "a mayor velocidad, menor presión: el aire va más rápido arriba del ala y la diferencia la empuja hacia arriba." },
      { titulo: "Newton", texto: "el ala desvía aire hacia abajo y, como reacción, el aire empuja el ala hacia arriba." },
      { titulo: "Se complementan", texto: "uno lo mira desde la presión, el otro desde el momentum del aire desviado." },
      { titulo: "Lo que tú controlas", texto: "ángulo de ataque y velocidad. No necesitas resolver ecuaciones para volar." },
    ],
  },
  "fundamentos-tema5": {
    clave: "Cada superficie mueve el avión alrededor de un eje distinto.",
    puntos: [
      { titulo: "Alerones", texto: "en el borde de salida de las alas; controlan el alabeo moviéndose en direcciones opuestas." },
      { titulo: "Elevador", texto: "en el estabilizador horizontal; controla el cabeceo subiendo o bajando el morro." },
      { titulo: "Timón de dirección", texto: "en el estabilizador vertical; controla la guiñada." },
      { titulo: "Flaps y secundarias", texto: "los flaps aumentan sustentación y resistencia para despegar y aterrizar más lento; los spoilers la reducen; el compensador (trim) quita presión de los controles." },
      { titulo: "La relación que se evalúa", texto: "superficie, eje y control: es de lo primero que un instructor comprueba que domines." },
    ],
  },
  "fundamentos-tema6": {
    clave: "Tres ejes que se cruzan en el centro de gravedad, y tres movimientos.",
    puntos: [
      { titulo: "Longitudinal (nariz-cola)", texto: "alrededor de él se produce el alabeo, con los alerones." },
      { titulo: "Lateral (ala-ala)", texto: "alrededor de él se produce el cabeceo, con el elevador." },
      { titulo: "Vertical", texto: "alrededor de él se produce la guiñada, con el timón de dirección." },
      { titulo: "Son la base de todo", texto: "desde un viraje coordinado hasta una aproximación final." },
    ],
  },
  "fundamentos-tema7": {
    clave: "Esto es lo que tocas con las manos y con los pies, y qué mueve cada cosa.",
    puntos: [
      { titulo: "Yoke o stick", texto: "adelante y atrás mueve el elevador; al girarlo, los alerones." },
      { titulo: "Pedales", texto: "el timón de dirección en vuelo; en tierra, frenado diferencial y rueda de nariz." },
      { titulo: "Potencia (throttle)", texto: "regula combustible y aire hacia el motor, y con eso el empuje disponible." },
      { titulo: "Mezcla (mixture)", texto: "ajusta la proporción de combustible y aire según la altitud, para no perder potencia ni dañar el motor." },
      { titulo: "Se mueven en orden", texto: "con hélice de paso variable, para dar potencia: mezcla, hélice y luego acelerador; para reducir, al revés." },
    ],
  },
  "fundamentos-tema8": {
    clave: "Seis instrumentos que, leídos en conjunto, te dan el estado completo del avión.",
    puntos: [
      { titulo: "Fila superior", texto: "velocidad, horizonte artificial y altímetro." },
      { titulo: "Fila inferior", texto: "coordinador de viraje, rumbo y variómetro." },
      { titulo: "El scan", texto: "ninguno se lee solo: la imagen sale de recorrerlos juntos." },
      { titulo: "Para qué sirve", texto: "te dan el estado del avión incluso sin referencia visual externa." },
    ],
  },

  // ---------- Meteorología ----------
  "meteorologia-tema1": {
    clave: "El METAR describe lo que hay ahora mismo, no lo que se espera.",
    puntos: [
      { titulo: "Es una observación", texto: "condiciones actuales medidas en el aeródromo, no un pronóstico." },
      { titulo: "Cada hora", texto: "y en algunos aeropuertos cada media hora; si el tiempo cambia mucho entre reportes, sale uno especial, el SPECI." },
      { titulo: "Idioma universal", texto: "el mismo código en cualquier país, con variantes: en México y EUA, millas (SM) y pulgadas (A3005); en casi todo el mundo, metros y hectopascales (Q1013)." },
      { titulo: "Qué trae", texto: "viento, visibilidad, fenómenos, nubes, temperatura, punto de rocío y presión." },
      { titulo: "Cuándo lo usas", texto: "es la primera fuente que consultas antes de cualquier vuelo." },
    ],
  },
  "meteorologia-tema2": {
    clave: "METAR MMMX 171800Z 09008KT 8SM FEW030 SCT100 22/12 A3005, bloque por bloque.",
    puntos: [
      { titulo: "MMMX", texto: "identificador OACI del aeropuerto: Ciudad de México." },
      { titulo: "171800Z", texto: "día 17 del mes, 18:00 UTC (Zulu). Nunca hora local." },
      { titulo: "09008KT", texto: "viento desde 090 grados a 8 nudos: tres dígitos de dirección, dos de velocidad. Es respecto al norte verdadero; la torre y el ATIS te lo dan magnético." },
      { titulo: "8SM y las nubes", texto: "visibilidad de 8 millas; FEW030, pocas nubes a 3,000 pies, y SCT100, dispersas a 10,000. Las alturas son sobre el terreno." },
      { titulo: "22/12", texto: "temperatura 22 °C y punto de rocío 12 °C. Si quedan a 2 o 3 grados uno del otro, espera niebla o nubes bajas." },
      { titulo: "A3005", texto: "el QNH: 30.05 pulgadas de mercurio. Con él puesto, en tierra, el altímetro marca la elevación del aeropuerto." },
      { titulo: "Cómo se aprende", texto: "descomponiendo METAR reales en estos mismos bloques hasta que salga automático." },
    ],
  },
  "meteorologia-tema3": {
    clave: "El TAF dice lo que se espera en las próximas horas, no lo que hay.",
    puntos: [
      { titulo: "Es un pronóstico", texto: "del tiempo esperado en un aeropuerto." },
      { titulo: "Vigencia", texto: "típicamente 24 o 30 horas; sale cada 6 y, si falla, se corrige con un TAF AMD." },
      { titulo: "Qué anticipa", texto: "viento, visibilidad, nubes y fenómenos previstos." },
      { titulo: "Grupos de cambio", texto: "FM, a partir de tal hora (el más común); BECMG, cambio gradual; TEMPO, cambio temporal; PROB30 o PROB40, una probabilidad." },
      { titulo: "Para qué sirve", texto: "te dice si tu destino y tu alterno estarán VFR o IFR a tu hora estimada de llegada." },
    ],
  },
  "meteorologia-tema4": {
    clave: "Mismo código, distinto tiempo verbal: el METAR es el presente, el TAF el futuro.",
    puntos: [
      { titulo: "METAR", texto: "una fotografía: observación válida para esa hora específica." },
      { titulo: "TAF", texto: "una predicción válida por 24 a 30 horas." },
      { titulo: "Qué decides con cada uno", texto: "con el METAR, si puedes despegar ahora; con el TAF, si tiene sentido planear el vuelo." },
      { titulo: "El alterno sale del TAF", texto: "es lo que te dice si vas a necesitar uno." },
      { titulo: "La buena noticia", texto: "si ya sabes leer un METAR, el TAF es el mismo ejercicio con períodos y tendencias." },
    ],
  },
  "meteorologia-tema5": {
    clave: "El techo y la visibilidad, juntos, deciden si tu vuelo es VFR o IFR.",
    puntos: [
      { titulo: "SKC y CLR", texto: "SKC es cielo despejado; CLR, que una estación automática no vio nubes por debajo de 12,000 pies." },
      { titulo: "FEW y SCT", texto: "pocas, 1 a 2 octavos; dispersas, 3 a 4. No son techo." },
      { titulo: "BKN y OVC", texto: "fragmentadas, 5 a 7 octavos; cubierto, 8. La más baja de estas capas es el techo." },
      { titulo: "Cómo se lee la altura", texto: "en cientos de pies sobre el terreno: BKN008 es fragmentado a 800 pies." },
      { titulo: "VFR o IFR", texto: "VFR con techo de más de 3,000 pies y más de 5 millas; IFR con techo de menos de 1,000 o menos de 3 millas; en medio, VFR marginal (MVFR)." },
      { titulo: "Los tipos que importan", texto: "cúmulos: aire inestable, turbulencia debajo; estratos: aire suave, pero techos bajos; cirros: anuncian un cambio." },
      { titulo: "CB, el que se evita", texto: "cumulonimbo: tormenta eléctrica, turbulencia severa y granizo." },
    ],
  },
  "meteorologia-tema6": {
    clave: "El frente frío es violento y corto; el cálido, suave y largo.",
    puntos: [
      { titulo: "Qué es un frente", texto: "la frontera entre dos masas de aire con temperaturas distintas." },
      { titulo: "Frente frío", texto: "el aire frío empuja al cálido hacia arriba de golpe: cumulonimbos, tormentas y turbulencia, y detrás cielo despejado." },
      { titulo: "Frente cálido", texto: "el aire cálido sube gradualmente: nubosidad extensa, lluvia ligera y techos bajos durante horas." },
      { titulo: "En la carta", texto: "triángulos azules el frío, semicírculos rojos el cálido, apuntando hacia donde va el frente." },
    ],
  },
  "meteorologia-tema7": {
    clave: "Cuatro orígenes distintos, y cada uno se evita de una manera distinta.",
    puntos: [
      { titulo: "Mecánica", texto: "el aire chocando con montañas o edificios." },
      { titulo: "Térmica", texto: "corrientes ascendentes por calentamiento desigual del suelo; típica de tardes calurosas." },
      { titulo: "Aire claro (CAT)", texto: "asociada a corrientes de chorro en altura, sin nubes que la anuncien." },
      { titulo: "De estela", texto: "los vórtices que deja todo avión que produce sustentación; más fuertes detrás de los pesados, lentos y limpios, como al despegar y aterrizar." },
      { titulo: "Por intensidad", texto: "ligera, moderada, severa y extrema." },
      { titulo: "La mejor fuente", texto: "los reportes PIREP de otros pilotos en tu ruta." },
    ],
  },
  "meteorologia-tema8": {
    clave: "Duele cerca del suelo, en despegue y aterrizaje, y ocurre en segundos.",
    puntos: [
      { titulo: "Qué es", texto: "un cambio brusco de dirección o velocidad del viento en poca distancia." },
      { titulo: "Dónde es peligroso", texto: "cerca del suelo: es el Low-Level Wind Shear, LLWS. Sale de tormentas, frentes y de una inversión térmica con viento fuerte arriba." },
      { titulo: "Microburst", texto: "al entrar, el viento de frente te sube la velocidad y te deja alto; luego la descendente y el viento de cola te la quitan y te hunden." },
      { titulo: "Qué tan fuerte", texto: "dura pocos minutos, mide alrededor de una milla y la descendente puede llegar a 6,000 pies por minuto." },
      { titulo: "La virga avisa", texto: "lluvia que se evapora antes de tocar el suelo; debajo de una tormenta, puede anunciar un microburst." },
      { titulo: "LLWAS", texto: "sistema de detección en aeropuertos grandes que alerta a los controladores." },
      { titulo: "Tu defensa", texto: "no operar cerca de tormentas activas y escuchar los reportes del ATIS y de otros pilotos." },
    ],
  },
  "meteorologia-tema9": {
    clave: "El de carburador es el que sorprende: ocurre con temperatura exterior positiva.",
    puntos: [
      { titulo: "De dónde sale", texto: "agua líquida a temperatura bajo cero que se congela al tocar el avión." },
      { titulo: "Opaco o claro", texto: "las gotas chicas se congelan al instante (rime, opaco); las grandes se extienden antes (clear, claro), que pesa más y cuesta más quitar." },
      { titulo: "Hielo estructural", texto: "se acumula en alas y empenaje: cambia el perfil, suma peso y resistencia, y quita sustentación." },
      { titulo: "Condiciones favorables", texto: "nubes entre 0 y −20 °C con gotas de agua líquida presentes." },
      { titulo: "Qué revisas antes", texto: "el pronóstico del nivel de congelamiento (freezing level)." },
      { titulo: "Hielo de carburador", texto: "por la evaporación del combustible y la caída de presión en el venturi; pasa sobre todo debajo de 21 °C con humedad alta, y hasta con 38 °C." },
      { titulo: "Cómo se nota y se corrige", texto: "como una pérdida de RPM; se corrige con la calefacción al carburador." },
    ],
  },
  "meteorologia-tema10": {
    clave: "Es la altitud que el avión siente, no la que dice el altímetro.",
    puntos: [
      { titulo: "Qué la sube", texto: "más calor, menos presión o más humedad: el aire se vuelve menos denso." },
      { titulo: "Qué te quita", texto: "rendimiento del motor, sustentación del ala y eficiencia de la hélice." },
      { titulo: "Toluca (MMTO)", texto: "8,466 pies de elevación real: el aeropuerto internacional más alto de México." },
      { titulo: "En un día caluroso", texto: "su altitud de densidad puede superar los 11,000 o 12,000 pies." },
      { titulo: "Lo que eso significa", texto: "carreras de despegue mucho más largas, menos ascenso y menor margen de seguridad." },
      { titulo: "La regla", texto: "ahí se calcula antes de cada despegue; no se asume que la pista se comporta como una a nivel del mar." },
    ],
  },

  // ---------- Aerodinámica ----------
  "aerodinamica-tema1": {
    clave: "La sustentación no es un valor fijo: la ajustas en tiempo real.",
    puntos: [
      { titulo: "Ángulo de ataque", texto: "a mayor ángulo, más sustentación, hasta llegar al punto crítico." },
      { titulo: "Velocidad", texto: "crece con el cuadrado: al doble de rápido, cuatro veces más sustentación con el mismo ángulo." },
      { titulo: "Densidad del aire", texto: "menos densidad por altitud o calor significa menos sustentación con los mismos parámetros." },
      { titulo: "Área y forma del ala", texto: "el perfil aerodinámico y la superficie alar, que vienen dados por el avión." },
      { titulo: "Tus dos palancas", texto: "ángulo de ataque con el yoke, y velocidad con potencia y actitud." },
    ],
  },
  "aerodinamica-tema2": {
    clave: "La pérdida es un problema de ángulo de ataque, no de velocidad baja.",
    puntos: [
      { titulo: "Qué es el ángulo de ataque", texto: "el ángulo entre la cuerda del ala y el viento relativo, no la actitud respecto al horizonte." },
      { titulo: "El ángulo crítico", texto: "típicamente entre 16 y 20 grados: ahí el flujo se separa y la sustentación colapsa." },
      { titulo: "Siempre el mismo ángulo", texto: "sin importar velocidad, actitud ni peso, con la misma configuración: los flaps, el hielo o la escarcha lo cambian." },
      { titulo: "Lo que sorprende", texto: "se puede entrar en pérdida con el morro abajo y a cualquier velocidad, en un tirón brusco; por encima de la velocidad de maniobra, ese tirón puede dañar la estructura antes." },
    ],
  },
  "aerodinamica-tema3": {
    clave: "Dos resistencias con comportamiento opuesto, y una curva en U entre las dos.",
    puntos: [
      { titulo: "Inducida", texto: "subproducto de generar sustentación; mayor a baja velocidad y ángulos de ataque altos." },
      { titulo: "Cerca de la pérdida", texto: "domina la inducida y necesitas más potencia para sostener la altitud; además los controles se sienten blandos." },
      { titulo: "Parásita", texto: "la que produce el avión al moverse por el aire: su forma, la interferencia entre sus piezas y la fricción; crece con el cuadrado de la velocidad." },
      { titulo: "La curva en U", texto: "la suma de ambas tiene un mínimo: la velocidad de L/D máximo." },
      { titulo: "Para qué la usas", texto: "es la del mejor planeo si se te para el motor." },
    ],
  },
  "aerodinamica-tema4": {
    clave: "Al inclinarte, el ala trabaja más y la velocidad de pérdida sube con ella.",
    puntos: [
      { titulo: "Qué es el factor de carga", texto: "la relación entre la sustentación generada y el peso del avión, medida en G." },
      { titulo: "Recto y nivelado", texto: "1G: la sustentación iguala al peso." },
      { titulo: "En viraje", texto: "parte de la sustentación se va en girar, así que el ala debe generar más para mantener la altitud." },
      { titulo: "A 60 grados", texto: "el factor de carga es 2G." },
      { titulo: "La consecuencia", texto: "sube la velocidad de pérdida; por eso un viraje brusco y lento en el patrón es de lo más peligroso." },
    ],
  },
  "aerodinamica-tema5": {
    clave: "El morro tiende a irse al lado contrario del viraje, y el pedal lo corrige.",
    puntos: [
      { titulo: "Cómo trabajan los alerones", texto: "uno sube y el otro baja, y esa diferencia de sustentación produce el alabeo." },
      { titulo: "De dónde sale la guiñada adversa", texto: "el ala del alerón bajado genera más resistencia inducida que la otra." },
      { titulo: "Qué se siente", texto: "el morro se mueve momentáneamente hacia el lado contrario al viraje que inicias." },
      { titulo: "La corrección", texto: "pedal de timón en la misma dirección del viraje, al iniciar el alabeo." },
      { titulo: "Cómo lo compruebas", texto: "la bola del coordinador de viraje se mantiene centrada." },
    ],
  },
  "aerodinamica-tema6": {
    clave: "El elevador vuela el avión; el trim solo te quita la presión de encima.",
    puntos: [
      { titulo: "Qué hace el elevador", texto: "cambia el ángulo de ataque: al tirar del yoke sube, empuja la cola hacia abajo y el morro sube." },
      { titulo: "Qué es el trim", texto: "una superficie secundaria y más pequeña, parte del elevador." },
      { titulo: "Para qué sirve", texto: "fija el punto de equilibrio para mantener una actitud sin sostener presión en el yoke." },
      { titulo: "No es control primario", texto: "es un ajuste que se hace después de cada cambio de potencia, actitud o flaps: así no sostienes presión y vuelas más preciso." },
    ],
  },
  "aerodinamica-tema7": {
    clave: "Los flaps te dejan volar más lento sin entrar en pérdida.",
    puntos: [
      { titulo: "Qué son", texto: "superficies del borde de salida que aumentan la curvatura, y a veces el área, del perfil alar." },
      { titulo: "Flap simple", texto: "el más básico: solo pivota hacia abajo." },
      { titulo: "Flap ranurado", texto: "una ranura dirige aire de alta energía sobre la superficie superior; más eficiente." },
      { titulo: "Flap Fowler", texto: "además de bajar se desliza hacia atrás, aumentando el área alar." },
      { titulo: "El efecto común", texto: "más sustentación y más resistencia a la misma velocidad." },
      { titulo: "Por eso", texto: "parcial en despegue, donde priorizas sustentación; completo en aterrizaje, donde también quieres la resistencia." },
    ],
  },
  "aerodinamica-tema8": {
    clave: "Cerca del suelo el avión flota, y eso explica la flotación larga y el despegue que no asciende.",
    puntos: [
      { titulo: "Cuándo ocurre", texto: "a una altura menor que la envergadura del ala." },
      { titulo: "Qué pasa", texto: "el suelo interfiere con los vórtices de punta de ala y reduce la resistencia inducida." },
      { titulo: "Qué se siente", texto: "el avión flota y se resiste a tocar, o puede despegar antes de la velocidad recomendada." },
      { titulo: "La flotación larga", texto: "llegar con velocidad de más, o reducir potencia tarde, te deja flotando sobre la pista (float)." },
      { titulo: "El riesgo al despegar", texto: "puede parecer exitoso a baja altura y no seguir ascendiendo al salir del efecto suelo sin velocidad suficiente." },
    ],
  },
  "aerodinamica-tema9": {
    clave: "Con mucha potencia y poca velocidad, el morro se va a la izquierda; con vuelo coordinado y debajo de Va, vuelas con margen.",
    puntos: [
      { titulo: "Las cuatro tendencias", texto: "torque, flujo espiral, precesión giroscópica y P-factor. Si la hélice gira a la derecha vista desde la cabina, como en el C172, todas llevan el morro a la izquierda." },
      { titulo: "El P-factor", texto: "con ángulo de ataque alto, la pala que baja, del lado derecho, muerde más aire que la que sube: el empuje se carga a la derecha y el morro se va a la izquierda." },
      { titulo: "Cuándo se nota y cómo se corrige", texto: "con potencia alta, velocidad baja y ángulo de ataque alto, como al despegar y ascender: pedal derecho para mantener la línea." },
      { titulo: "Con viento cruzado", texto: "en tierra, el viento empuja la cola y el avión tiende a girar hacia el viento, como una veleta; también lo corriges con los pedales." },
      { titulo: "La barrena", texto: "si el ala está en pérdida y además el avión guiña, un ala queda más en pérdida que la otra y el avión entra en una rotación que se sostiene sola. Se evita volando coordinado cerca de la pérdida." },
      { titulo: "Cómo se recupera", texto: "en la mayoría de los aviones ligeros: potencia a ralentí, alerones neutrales, pedal contrario a la rotación y yoke adelante hasta romper la pérdida; al parar la rotación, pedales al centro y sales de la picada con suavidad. Lo que manda es el POH de tu avión." },
      { titulo: "La velocidad de maniobra (Va)", texto: "la máxima a la que puedes usar todo el recorrido de un control de golpe: debajo de ella, el ala entra en pérdida antes de pasar su límite de carga. Baja cuando el avión pesa menos: en el C172S, unos 105 nudos al peso máximo y unos 90 con poco peso." },
    ],
  },

  // ---------- Cartografía ----------
  "cartografia-tema1": {
    clave: "Cada carta existe para un propósito distinto; usa la que corresponde al vuelo.",
    puntos: [
      { titulo: "Carta VFR (Sectional)", texto: "la más usada para vuelo visual, a escala 1:500,000, con terreno, obstáculos, espacio aéreo y aeródromos." },
      { titulo: "Carta de Área Terminal (TAC)", texto: "más detalle aún, para el espacio denso alrededor de grandes ciudades." },
      { titulo: "Cartas de ruta IFR", texto: "de baja altitud bajo FL180 y de alta altitud arriba; priorizan aerovías, fixes y frecuencias sobre el terreno." },
      { titulo: "Cartas de aproximación", texto: "el procedimiento detallado para aterrizar en un aeropuerto específico bajo IFR." },
    ],
  },
  "cartografia-tema2": {
    clave: "La leyenda impresa en los márgenes es la fuente oficial de todo símbolo.",
    puntos: [
      { titulo: "El color del aeropuerto", texto: "azul si tiene torre de control; magenta si no." },
      { titulo: "La forma", texto: "círculo abierto con la pista adentro si es pista dura; círculo relleno si no lo es." },
      { titulo: "Las marquitas", texto: "alrededor del círculo indican combustible y servicio en horario normal." },
      { titulo: "Obstáculos", texto: "un punto y una torre pequeña, acompañados de su altura." },
      { titulo: "Terreno", texto: "capas de color del verde en lo bajo al café en lo alto." },
      { titulo: "Aerovías e isogónicas", texto: "las aerovías Víctor en azul entre los VOR; las isogónicas, discontinuas en magenta, marcan la declinación magnética." },
    ],
  },
  "cartografia-tema3": {
    clave: "Reconocer estos límites en la carta antes de volar es obligatorio, no opcional.",
    puntos: [
      { titulo: "Clase A", texto: "solo IFR; dónde empieza lo publica el AIP." },
      { titulo: "Clase B", texto: "los aeropuertos más grandes; autorización explícita para entrar." },
      { titulo: "Clase C", texto: "aeropuertos medianos; con reglas OACI también pide autorización." },
      { titulo: "Clase D", texto: "aeropuertos con torre; autorización de la torre para entrar." },
      { titulo: "Clase E", texto: "espacio controlado general: discontinua magenta desde la superficie; franja magenta desde 700 ft o azul desde 1,200 ft." },
      { titulo: "Clase G", texto: "no controlado, sin marcado especial, a baja altura en zonas rurales." },
      { titulo: "MOA", texto: "zona de operaciones militares con borde rayado magenta: no prohibida, se cruza con precaución." },
    ],
  },
  "cartografia-tema4": {
    clave: "Los dos números de un obstáculo dicen cosas distintas: MSL y AGL.",
    puntos: [
      { titulo: "Qué son", texto: "torres de radio, antenas, edificios altos y grúas permanentes." },
      { titulo: "Cómo se dibujan", texto: "un símbolo de torre y un punto en su base exacta." },
      { titulo: "Los dos números", texto: "la altura sobre el nivel del mar y, entre paréntesis, la altura sobre el terreno." },
      { titulo: "El ejemplo", texto: "1500 (450) es punta a 1,500 pies MSL, de los cuales 450 son la estructura sobre el terreno." },
      { titulo: "Los que resaltan", texto: "los de más de 1,000 pies AGL llevan símbolo más grande por su peso en la planificación." },
    ],
  },
  "cartografia-tema5": {
    clave: "El MEF es lo más alto del cuadrante; tu altitud segura va por encima, con margen.",
    puntos: [
      { titulo: "Cómo se ve el terreno", texto: "capas de color del verde al café, y curvas de nivel que unen puntos de igual elevación." },
      { titulo: "Qué es el MEF", texto: "Maximum Elevation Figure: el número grande impreso en cada cuadrante de la carta." },
      { titulo: "Qué incluye", texto: "lo más alto del cuadrante, terreno u obstáculo, con un pequeño margen, redondeado al siguiente centenar." },
      { titulo: "Cómo se lee", texto: "miles en grande y cientos en chico: 12 y 4 son 12,400 pies." },
      { titulo: "Lo que no es", texto: "una altitud segura: tu altitud va por encima del MEF, con margen." },
    ],
  },
  "cartografia-tema6": {
    clave: "Antes de acercarte, ya debes saber qué frecuencia usar y en qué punto.",
    puntos: [
      { titulo: "Dónde están", texto: "impresas junto a cada aeropuerto y límite de espacio aéreo, en pequeñas cajas de texto." },
      { titulo: "Cuáles aparecen", texto: "CTAF en aeropuertos no controlados, Torre, Aproximación y Salida, y ATIS." },
      { titulo: "El color", texto: "el del aeropuerto: azul con torre, magenta sin torre; las de aproximación de B y C, en recuadros junto a su límite." },
      { titulo: "El punto de contacto", texto: "normalmente lo marca el límite dibujado del espacio aéreo correspondiente." },
    ],
  },
  "cartografia-tema7": {
    clave: "Un punto VFR reemplaza toda una descripción de dónde estás.",
    puntos: [
      { titulo: "Qué son", texto: "ubicaciones visuales reconocibles: cerros, cruces de carreteras, presas, poblados." },
      { titulo: "Cómo se marcan", texto: "banderita o estrella magenta en las cartas de EUA; triángulo en las OACI, relleno si el reporte es obligatorio." },
      { titulo: "Dónde se usan", texto: "cerca de aeropuertos con tráfico denso o espacio Clase B, C y D." },
      { titulo: "Cómo suena", texto: "reportas estar sobre el punto por su nombre y el controlador sabe exactamente dónde estás." },
      { titulo: "El hábito", texto: "memorizar los de tus aeropuertos frecuentes agiliza mucho la radio." },
    ],
  },
  "cartografia-tema8": {
    clave: "Traza la ruta en la carta antes del vuelo; en el aire solo confirmas.",
    puntos: [
      { titulo: "Primero la ruta", texto: "identifica el trazo general y qué espacios aéreos vas a cruzar." },
      { titulo: "Después la altitud", texto: "revisa el MEF de cada cuadrante que atravesarás y vuela por encima, con margen." },
      { titulo: "Luego los riesgos", texto: "ubica los obstáculos relevantes en tu trayectoria." },
      { titulo: "Tus referencias", texto: "localiza los VOR y puntos VFR que usarás como checkpoints." },
      { titulo: "Las frecuencias", texto: "anota cuáles necesitarás contactar en cada etapa." },
      { titulo: "Por qué antes y no durante", texto: "interpretar la carta en tiempo real y bajo presión es donde se cometen los errores." },
    ],
  },

  // ---------- Peso y Rendimiento ----------
  "rendimiento-tema1": {
    clave: "La carga útil es lo que queda para personas, equipaje y combustible.",
    puntos: [
      { titulo: "Peso máximo de despegue", texto: "está certificado y no se excede bajo ninguna circunstancia." },
      { titulo: "Qué compromete excederlo", texto: "la estructura, el despegue, la tasa de ascenso y la velocidad de pérdida real." },
      { titulo: "Peso vacío", texto: "el avión y sus fluidos operativos: el punto de partida del cálculo." },
      { titulo: "Peso bruto", texto: "el vacío más tripulación, pasajeros, equipaje y combustible." },
      { titulo: "Carga útil", texto: "la diferencia entre el máximo certificado y el peso vacío." },
    ],
  },
  "rendimiento-tema2": {
    clave: "No basta con cuánto pesa: importa dónde va ese peso.",
    puntos: [
      { titulo: "Qué es el CG", texto: "el punto donde teóricamente se concentra todo el peso del avión." },
      { titulo: "El sobre de CG", texto: "debe caer dentro del rango certificado para que el avión sea controlable y estable." },
      { titulo: "Cómo se calcula", texto: "momento es peso por brazo; sumas los momentos y divides entre el peso total." },
      { titulo: "CG adelantado", texto: "más estable, pero pesado en cabeceo, sobre todo en el flare, y con mayor velocidad de pérdida." },
      { titulo: "CG atrasado", texto: "menos estable, y la recuperación de una pérdida o barrena puede volverse difícil o imposible." },
    ],
  },
  "rendimiento-tema3": {
    clave: "Cada combinación de peso, densidad y viento es distinta: se calcula, no se recuerda.",
    puntos: [
      { titulo: "Peso", texto: "a mayor peso, mayor distancia necesaria." },
      { titulo: "Altitud de densidad", texto: "cuanto más alta, menos rinden el motor y el ala, y más pista necesitas." },
      { titulo: "Viento", texto: "de frente acorta la distancia; de cola la alarga de forma significativa." },
      { titulo: "La pista", texto: "pasto, lodo, nieve, agua acumulada o pendiente ascendente suman distancia." },
      { titulo: "El error clásico", texto: "asumir que siempre ha alcanzado; con obstáculos al final de la pista, ese cálculo se paga caro." },
    ],
  },
  "rendimiento-tema4": {
    clave: "Con 10 nudos de cola, un Cessna 172 necesita 50% más pista para aterrizar.",
    puntos: [
      { titulo: "Peso", texto: "más peso es más velocidad de aproximación, y eso es más distancia de frenado." },
      { titulo: "Altitud de densidad", texto: "afecta la velocidad real de toma, aunque la indicada sea la misma." },
      { titulo: "Viento", texto: "de frente acorta; de cola alarga mucho: en un C172, 10% más por cada 2 nudos." },
      { titulo: "Superficie", texto: "mojada o con contaminantes reduce la efectividad del frenado." },
      { titulo: "Cuándo consultar el POH", texto: "en pista corta o con condiciones fuera de lo habitual, sin confiar solo en la experiencia." },
    ],
  },
  "rendimiento-tema5": {
    clave: "Saber interpolar y saber agregar margen: eso es leer una gráfica de rendimiento.",
    puntos: [
      { titulo: "Qué te dan", texto: "entras con peso, temperatura, altitud de presión y viento, y sales con distancias, ascenso, consumo o alcance." },
      { titulo: "Interpolar", texto: "cuando tus condiciones caen entre dos líneas, estimas el valor proporcional; no redondeas al más cercano." },
      { titulo: "El margen", texto: "una regla común es sumar 50% a la distancia calculada." },
      { titulo: "Por qué el margen", texto: "las gráficas se hicieron con aviones nuevos y pilotos de prueba en condiciones ideales." },
    ],
  },
  "rendimiento-tema6": {
    clave: "Con el concepto no basta: hay que memorizar las de TU avión.",
    puntos: [
      { titulo: "Vs1 y Vs0", texto: "pérdida en configuración limpia y en configuración de aterrizaje." },
      { titulo: "Vx y Vy", texto: "mejor ángulo de ascenso para librar obstáculos; mejor tasa para ganar altura en tiempo." },
      { titulo: "Va", texto: "hasta ella puedes llevar un solo control a fondo, una vez, sin dañar la estructura; baja cuando el avión pesa menos." },
      { titulo: "Vfe, Vno y Vne", texto: "máxima con flaps extendidos, máxima de crucero estructural (por encima, solo en aire calmo) y la que nunca se excede." },
      { titulo: "Vr", texto: "rotación: la velocidad a la que levantas la nariz en el despegue." },
      { titulo: "Por qué importan", texto: "son materia de examen, y antes que eso son lo que evita dañar la estructura o entrar en pérdida a destiempo." },
    ],
  },
  "rendimiento-tema7": {
    clave: "El máximo demostrado no es un límite legal, pero salirte de él es salirte de lo probado.",
    puntos: [
      { titulo: "Qué es", texto: "la parte del viento que sopla perpendicular a la pista." },
      { titulo: "Cómo se calcula", texto: "por el ángulo entre el viento reportado y el rumbo de pista: cerca de 90 grados es máximo, cerca de 0 es mínimo." },
      { titulo: "Máximo demostrado", texto: "viene en el manual; es lo que el fabricante probó y documentó." },
      { titulo: "Técnica de crab", texto: "apuntas la nariz contra el viento en la aproximación y alineas justo antes de tocar." },
      { titulo: "Técnica de sideslip", texto: "bajas el ala hacia el viento con alerón y mantienes la nariz alineada con timón opuesto durante todo el aterrizaje." },
    ],
  },

  // ---------- Instrumentos de Vuelo ----------
  "instrumentos-tema1": {
    clave: "De alta a baja presión, cuidado abajo: el altímetro marca más altura de la que tienes.",
    puntos: [
      { titulo: "Cómo mide", texto: "usa la presión estática exterior contra la referencia que ajustas en la ventana Kollsman: inHg en México y EUA, hectopascales en muchos otros países." },
      { titulo: "Indicada y verdadera", texto: "la que lees directo, y la altura real sobre el nivel del mar corregida por temperatura." },
      { titulo: "De presión y de densidad", texto: "contra la referencia estándar 29.92, y la de presión corregida por temperatura." },
      { titulo: "El error peligroso", texto: "si vuelas hacia baja presión o hacia aire más frío sin reajustar, el altímetro marca más altura de la que tienes." }
    ],
  },
  "instrumentos-tema2": {
    clave: "Los arcos de color no son decoración: cada uno marca un rango de operación.",
    puntos: [
      { titulo: "Cómo mide", texto: "compara la presión total del tubo pitot con la presión estática: la diferencia es la presión dinámica." },
      { titulo: "Arco blanco y verde", texto: "rango de operación de flaps, y rango normal de operación." },
      { titulo: "Arco amarillo y línea roja", texto: "precaución, solo en aire calmo; y Vne, la que nunca se excede." },
      { titulo: "IAS, CAS y TAS", texto: "la indicada, la corregida por errores de instalación y del instrumento, y la verdadera, ajustada por densidad." },
      { titulo: "En altura", texto: "tu TAS real es mayor que la IAS que estás leyendo." }
    ],
  },
  "instrumentos-tema3": {
    clave: "En IMC es el único que te muestra la actitud directamente; los demás lo confirman.",
    puntos: [
      { titulo: "Qué muestra", texto: "inclinación y cabeceo respecto al horizonte real." },
      { titulo: "Cómo funciona", texto: "un giroscopio que mantiene su orientación en el espacio sin importar cómo se mueva el avión." },
      { titulo: "De qué se alimenta", texto: "de vacío por bomba, o eléctricamente en aviones más modernos." },
      { titulo: "Su punto débil", texto: "como todo giróscopo mecánico puede sufrir precesión, un error que se acumula poco a poco." },
      { titulo: "El hábito", texto: "contrastarlo periódicamente con otros instrumentos para confirmar que sigue siendo confiable." }
    ],
  },
  "instrumentos-tema4": {
    clave: "Muestra la tasa de giro, no el ángulo de inclinación.",
    puntos: [
      { titulo: "Qué mide", texto: "qué tan rápido estás virando, en grados por segundo." },
      { titulo: "Viraje estándar", texto: "3 grados por segundo: un giro completo de 360 en exactamente 2 minutos." },
      { titulo: "La bola", texto: "el inclinómetro te dice si el viraje está coordinado, centrada." },
      { titulo: "Derrape y resbale", texto: "bola hacia el exterior es skidding; hacia el interior, slipping." },
      { titulo: "Para qué sirve", texto: "te dice qué pedal pisar para corregir." },
    ],
  },
  "instrumentos-tema5": {
    clave: "Te da la información antes que el indicador de giro tradicional.",
    puntos: [
      { titulo: "Qué cambia", texto: "en vez de una aguja simple usa un avión miniatura inclinado." },
      { titulo: "Qué muestra", texto: "velocidad de alabeo y tasa de giro combinadas en un solo movimiento." },
      { titulo: "La bola sigue ahí", texto: "en la base, para verificar la coordinación igual que siempre." },
      { titulo: "Por qué se prefiere", texto: "responde más rápido al inicio del viraje, así que te avisa antes en la maniobra." },
    ],
  },
  "instrumentos-tema6": {
    clave: "La tasa exacta tarda entre 6 y 9 segundos en estabilizarse: no es para maniobras rápidas.",
    puntos: [
      { titulo: "Qué muestra", texto: "la tasa de ascenso o descenso en pies por minuto." },
      { titulo: "Cómo lo mide", texto: "por el cambio de presión estática a través de una fuga calibrada." },
      { titulo: "El retraso", texto: "la tendencia aparece casi de inmediato, pero la tasa exacta tarda 6 a 9 segundos en estabilizarse." },
      { titulo: "Qué usar en su lugar", texto: "para cabeceo rápido, el horizonte artificial es inmediato." },
      { titulo: "Donde sí brilla", texto: "manteniendo tasas constantes en tramos largos, como una aproximación estabilizada." }
    ],
  },
  "instrumentos-tema7": {
    clave: "Es el único indicador de rumbo que funciona sin electricidad ni vacío, y el que más miente en maniobra.",
    puntos: [
      { titulo: "Variación", texto: "la diferencia entre norte magnético y verdadero; cambia según dónde estés." },
      { titulo: "Desviación", texto: "la interferencia de los componentes eléctricos y metálicos del propio avión." },
      { titulo: "ANDS", texto: "en el hemisferio norte, al acelerar en rumbo este u oeste marca un viraje hacia el norte que no existe; al desacelerar, hacia el sur." },
      { titulo: "En virajes", texto: "oscila y se retrasa, así que no sirve como referencia durante la maniobra." },
      { titulo: "Cómo se usa bien", texto: "vuelas por el indicador de rumbo giroscópico y lo recalibras contra el compás en vuelo recto y nivelado." }
    ],
  },
  "instrumentos-tema8": {
    clave: "Junta el rumbo y la desviación de curso en una sola carátula.",
    puntos: [
      { titulo: "Qué combina", texto: "un giro direccional con la información de desviación de curso VOR o ILS." },
      { titulo: "Su ventaja", texto: "al ser giroscópico no sufre la oscilación ni el error ANDS del compás magnético." },
      { titulo: "Lo que sí necesita", texto: "si no está esclavizado a un compás remoto, sincronizarlo cada tanto con el compás para corregir la precesión." },
      { titulo: "A quién reemplaza", texto: "al indicador de rumbo y al CDI tradicional, en cabinas más equipadas." }
    ],
  },
  "instrumentos-tema9": {
    clave: "Sus agujas dan el rumbo magnético hacia la estación, no un rumbo relativo a tu nariz.",
    puntos: [
      { titulo: "Qué combina", texto: "una carátula de compás giroscópico con una o dos agujas hacia estaciones ADF o VOR." },
      { titulo: "Por qué es distinto del ADF simple", texto: "la rosa gira con tu rumbo, así que la punta de la aguja ya te da el rumbo magnético hacia la estación." },
      { titulo: "Su gran ventaja", texto: "orientación instantánea respecto a dos estaciones al mismo tiempo." },
      { titulo: "Para qué sirve eso", texto: "para fijaciones cruzadas sin cálculos mentales adicionales." }
    ],
  },
  "instrumentos-tema10": {
    clave: "Te da tres datos a la vez: distancia, velocidad de acercamiento y tiempo.",
    puntos: [
      { titulo: "Cómo mide", texto: "envía un pulso a la estación y cronometra la respuesta, usando la velocidad conocida de la señal." },
      { titulo: "Distancia", texto: "en millas náuticas, en línea recta hasta la antena: sobre la estación a 6,000 pies marca cerca de 1 milla." },
      { titulo: "Groundspeed", texto: "calculada por el cambio de distancia; exacta solo volando directo hacia la estación o desde ella." },
      { titulo: "Tiempo estimado", texto: "a la estación, derivado de los dos anteriores." },
      { titulo: "Dónde vive", texto: "suele venir integrado con el receptor de NAV o VOR, porque comparten frecuencia de estación." }
    ],
  },
  "instrumentos-tema11": {
    clave: "Tres códigos de emergencia que nunca se usan fuera de su situación.",
    puntos: [
      { titulo: "Qué hace", texto: "responde automáticamente al radar de control y te identifica en la pantalla del controlador." },
      { titulo: "Modo C y Modo S", texto: "añaden tu altitud, y el S además transmite datos adicionales." },
      { titulo: "7500", texto: "secuestro o interferencia ilícita." },
      { titulo: "7600", texto: "falla de comunicaciones." },
      { titulo: "7700", texto: "emergencia general." },
      { titulo: "El botón IDENT", texto: "resalta tu posición un momento en la pantalla cuando te lo piden, útil entre tráfico denso." },
    ],
  },

  // ---------- VFR ----------
  "vfr-tema1": {
    clave: "No son capricho: son la distancia física que necesitas para ver y reaccionar.",
    puntos: [
      { titulo: "Qué definen", texto: "la visibilidad mínima y la distancia mínima a las nubes para volar por referencias visuales." },
      { titulo: "De dónde salen", texto: "del principio de ver y evitar, la base de todo el sistema VFR." },
      { titulo: "Quién es responsable", texto: "el piloto, siempre, de detectar y separarse de otro tráfico y de obstáculos, aunque el ATC le dé separación o avisos de tráfico." },
      { titulo: "Qué pasa sin ellos", texto: "sin visibilidad o pegado a las nubes no tienes tiempo de ver a otra aeronave y maniobrar." },
    ],
  },
  "vfr-tema2": {
    clave: "A más tránsito y más velocidad de cierre, más margen visual te exigen.",
    puntos: [
      { titulo: "De qué dependen", texto: "de la clase de espacio aéreo y de la altitud." },
      { titulo: "Clase B", texto: "3 millas de visibilidad y libre de nubes." },
      { titulo: "Clases C, D y E", texto: "3 millas, y 500 ft por debajo, 1,000 por encima y 2,000 horizontal de las nubes." },
      { titulo: "Clase G de día, bajo 1,200 ft AGL", texto: "1 milla y libre de nubes." },
      { titulo: "De dónde son", texto: "son las cifras de la FAA (EUA); en México consulta el AIP (ENR 1.2) para las vigentes." },
    ],
  },
  "vfr-tema3": {
    clave: "De noche ves menos afuera, pero con la FAA los mínimos solo suben en la Clase G.",
    puntos: [
      { titulo: "El reto", texto: "la referencia visual del horizonte y del terreno se reduce drásticamente." },
      { titulo: "El riesgo", texto: "es mucho más fácil perder la orientación espacial o no detectar tráfico a tiempo." },
      { titulo: "En espacio controlado", texto: "los mínimos son los mismos de día y de noche." },
      { titulo: "En Clase G", texto: "de noche suben de 1 milla y libre de nubes a 3 millas y 500, 1,000 y 2,000 ft de las nubes." },
      { titulo: "Qué se vuelve crítico", texto: "identificar bien las luces de otras aeronaves y del aeródromo, con un escaneo instrumental más frecuente." },
    ],
  },
  "vfr-tema4": {
    clave: "No es un derecho: se pide, y el controlador puede negarlo.",
    puntos: [
      { titulo: "Qué es", texto: "una autorización del ATC para operar dentro de la zona de superficie de un aeropuerto controlado, por debajo de los mínimos VFR normales." },
      { titulo: "Las condiciones", texto: "libre de nubes y al menos 1 milla de visibilidad; de noche, solo con habilitación de instrumentos y avión IFR." },
      { titulo: "Cuándo lo niegan", texto: "si hay tránsito IFR que lo haga inseguro; se autoriza aeronave por aeronave." },
      { titulo: "Para qué sirve", texto: "casos límite, como entrar a un aeropuerto controlado justo cuando baja el techo." },
      { titulo: "La condición real", texto: "que el piloto ejerza un juicio conservador antes de siquiera solicitarlo." },
    ],
  },
  "vfr-tema5": {
    clave: "Entrar directo a base o a final es de las causas más comunes de conflicto.",
    puntos: [
      { titulo: "La entrada recomendada", texto: "a 45 grados hacia el viento en cola, a la altitud del patrón." },
      { titulo: "Qué te da", texto: "vista clara de todo el patrón antes de integrarte: quién va en cola, en base y en final." },
      { titulo: "Por qué es segura", texto: "es predecible: el resto del tráfico espera ver llegar aeronaves justo por ahí." },
      { titulo: "El riesgo de saltársela", texto: "nadie te está buscando donde apareces, y ahí vienen las sorpresas." },
    ],
  },
  "vfr-tema6": {
    clave: "El patrón es una secuencia de decisiones, no una figura geométrica que volar.",
    puntos: [
      { titulo: "Viento en cola", texto: "te da tiempo para el checklist y para espaciarte; a la altura del punto de toque reduces potencia y empiezas a descender." },
      { titulo: "Base", texto: "sigues descendiendo y es tu última oportunidad de verificar la pista despejada y la final libre." },
      { titulo: "Final", texto: "te alinea con la pista, con la configuración completa ya establecida." },
      { titulo: "Qué distingue a un buen piloto", texto: "gestionar la carga de trabajo en cada tramo, en vez de solo seguir las líneas del circuito." },
    ],
  },
  "vfr-tema7": {
    clave: "En la CTAF nadie autoriza nada: es información, no instrucción.",
    puntos: [
      { titulo: "Cómo se coordina", texto: "los pilotos se anuncian entre sí en una frecuencia común, sin que nadie autorice movimientos." },
      { titulo: "El formato", texto: "nombre del aeródromo, matrícula, posición en el patrón, pista y otra vez el nombre del aeródromo." },
      { titulo: "Un ejemplo", texto: "Tráfico [aeródromo], XB-VLA, entrando viento en cola pista 20, [aeródromo]." },
      { titulo: "Dónde reportar", texto: "a unas 10 millas, al entrar, en viento en cola, base, final y al librar la pista." },
      { titulo: "Para qué", texto: "para que el resto pueda autosepararse cuando no todos se ven entre sí." },
    ],
  },
  "vfr-tema8": {
    clave: "La prioridad no exime a nadie de ver y evitar.",
    puntos: [
      { titulo: "La regla general", texto: "la aeronave con menor altura o más cerca de aterrizar tiene preferencia, pero eso no te permite meterte delante de quien ya va en final." },
      { titulo: "El caso típico", texto: "quien ya está en final normalmente tiene prioridad sobre quien apenas entra al patrón." },
      { titulo: "Lo que la prioridad no hace", texto: "no te libera de detectar el conflicto y resolverlo." },
      { titulo: "Qué hacer si lo ves", texto: "comunicarlo por radio y ajustar tu propia trayectoria, por ejemplo extendiendo el viento en cola." },
      { titulo: "Lo que de verdad evita incidentes", texto: "la cortesía y la comunicación clara, más que cualquier regla escrita." },
    ],
  },
  "vfr-tema9": {
    clave: "Roja y verde de frente significa que viene directo hacia ti.",
    puntos: [
      { titulo: "Las de posición", texto: "roja en el ala izquierda, verde en la derecha y blanca en la cola, igual que los barcos; obligatorias para volar de noche." },
      { titulo: "Cómo se leen", texto: "las dos de frente: viene hacia ti. Solo su roja: va de tu derecha a tu izquierda y tiene el paso; solo su verde: el paso es tuyo; solo la blanca: se aleja." },
      { titulo: "La baliza (beacon)", texto: "roja rotativa: se enciende antes de arrancar y se queda encendida con el motor en marcha; nunca te acerques a una hélice con la baliza prendida." },
      { titulo: "Los estrobos", texto: "destellos blancos de alta intensidad, de día y de noche; conviene apagarlos dentro de nubes porque el reflejo desorienta." },
      { titulo: "Aterrizaje y rodaje", texto: "mejoran tu visibilidad ante otros y tu propia visión de la pista o plataforma." },
      { titulo: "Cuándo van encendidas", texto: "las de posición, de la puesta a la salida del sol; la anticolisión, siempre que el avión opere, salvo que la apagues por seguridad." },
    ],
  },

  // ---------- Reglamentación ----------
  "reglamentacion-tema1": {
    clave: "Quien tiene menos capacidad de esquivar, tiene el derecho de paso.",
    puntos: [
      { titulo: "La base", texto: "vuelo en condiciones visuales (VMC), con los mínimos de cada espacio, viendo y evitando el tránsito y el terreno." },
      { titulo: "De frente", texto: "ambas aeronaves viran a su derecha." },
      { titulo: "Convergentes", texto: "cede el que tiene al otro a su derecha." },
      { titulo: "Alcance", texto: "el alcanzado tiene prioridad; quien lo alcanza lo pasa por la derecha." },
      { titulo: "Aterrizaje", texto: "el avión que aterriza o está en final tiene prioridad." },
      { titulo: "Menos maniobrables, primero", texto: "globos, planeadores y dirigibles tienen prioridad sobre los aviones con motor." },
      { titulo: "Lo demás que exige", texto: "llevar a bordo la documentación del avión y del piloto; y el piloto al mando es el responsable final del vuelo." },
    ],
  },
  "reglamentacion-tema2": {
    clave: "En espacio controlado, ruta y altitud exactas: cualquier desviación necesita una nueva autorización.",
    puntos: [
      { titulo: "Qué permite", texto: "volar sin referencia visual externa, navegando por instrumentos." },
      { titulo: "Antes de salir", texto: "presentar el plan de vuelo." },
      { titulo: "En espacio controlado", texto: "recibir la autorización del control y seguir la ruta y la altitud autorizadas." },
      { titulo: "Fuera de él", texto: "nadie te da instrucciones: vuelas con tu plan de vuelo y el servicio de información de vuelo." },
      { titulo: "El equipo", texto: "instrumentos de vuelo y radios de navegación aprobados para IFR." },
      { titulo: "El piloto", texto: "la capacidad de instrumentos en su licencia y experiencia reciente, según su autoridad." },
    ],
  },
  "reglamentacion-tema3": {
    clave: "Formación, privado, comercial y TPI; las capacidades se suman, no reemplazan.",
    puntos: [
      { titulo: "Permiso para formación", texto: "volar con instructor y practicar solo; sin vuelo internacional ni pasajeros." },
      { titulo: "Privado (PPL)", texto: "servicio privado no comercial, en aviones de hasta 5,700 kg." },
      { titulo: "Comercial (CPL)", texto: "para terceros y transporte público hasta 5,700 kg; se examina con instrumentos y multimotor." },
      { titulo: "TPI (ATPL)", texto: "obligatorio para ser piloto al mando de transporte público de más de 5,700 kg." },
      { titulo: "Las capacidades", texto: "instrumentos, multimotor e instructor de vuelo, sobre la licencia que ya tengas." },
      { titulo: "En México", texto: "expide la AFAC con su Reglamento de licencias; el RAC 61 es de Colombia." },
    ],
  },
  "reglamentacion-tema4": {
    clave: "En México: 40 horas para privado, 180 de instrucción para comercial y 1,500 para TPI.",
    puntos: [
      { titulo: "Privado, 40 horas (art. 50)", texto: "20 con instructor, 5 solo, 5 de travesía (una ruta de al menos 150 NM con dos aterrizajes) y 5 en los últimos dos meses." },
      { titulo: "Comercial, 180 horas (art. 54)", texto: "de instrucción: 100 como piloto al mando, 20 solo, 5 de noche, 10 en multimotor y 15 reales IFR." },
      { titulo: "TPI, 1,500 horas (art. 56)", texto: "en aviones de ala fija, con travesía, IFR, noche e instrucción en el tipo." },
      { titulo: "La OACI, como comparación", texto: "40, 200 y 1,500 horas; cada país fija las suyas." },
      { titulo: "Antes de un trámite", texto: "confirma la versión vigente con la AFAC: la última reforma es de agosto de 2023." },
    ],
  },
  "reglamentacion-tema5": {
    clave: "Las horas son solo una parte: faltan la aptitud psicofísica, la edad y los exámenes.",
    puntos: [
      { titulo: "Aptitud psicofísica", texto: "el certificado médico vigente, de la clase que pide tu licencia (OACI: clase 2 privado, clase 1 comercial)." },
      { titulo: "Edad mínima", texto: "18 años para comercial y 21 años para TPI; para privado, mayor de edad al terminar el permiso de formación." },
      { titulo: "Los exámenes", texto: "teóricos y el práctico de vuelo (checkride), con un examinador designado." },
      { titulo: "La bitácora", texto: "tus horas, certificadas por la AFAC." },
      { titulo: "Vigencia", texto: "la licencia dura tres años y se revalida con horas recientes y la aptitud psicofísica vigente." },
      { titulo: "Inglés OACI", texto: "el nivel 4 dura tres años, el 5 seis años y el nivel 6 ya no se vuelve a evaluar." },
    ],
  },
  "reglamentacion-tema6": {
    clave: "Sin pronóstico arriba de mínimos en el destino o en el alterno, no sales.",
    puntos: [
      { titulo: "Por clase y por altitud", texto: "cada clase de espacio tiene sus mínimos de visibilidad y de distancia de las nubes." },
      { titulo: "Bajo 10,000 pies", texto: "5 km de visibilidad, y 1,500 m horizontales y 1,000 pies verticales de las nubes." },
      { titulo: "Arriba de 10,000 pies", texto: "la visibilidad sube a 8 km." },
      { titulo: "Cerca del suelo, en F y G", texto: "basta con 5 km, libre de nubes y con la superficie a la vista; la tabla completa está en Espacios aéreos." },
      { titulo: "En IFR", texto: "cada aeropuerto publica techo y visibilidad mínimos en sus cartas de aproximación." },
      { titulo: "El alterno", texto: "el plan lo lleva salvo que el destino esté claramente bien; sin pronóstico arriba de mínimos en ninguno, no sales." },
    ],
  },
  "reglamentacion-tema7": {
    clave: "Es de cumplimiento obligatorio, nunca opcional.",
    puntos: [
      { titulo: "Qué es", texto: "combustible adicional al del vuelo planeado, por si surge desvío, espera o imprevisto." },
      { titulo: "VFR de día", texto: "hasta el destino y 30 minutos más a crucero normal (OACI, Anexo 6, Parte II)." },
      { titulo: "VFR de noche", texto: "hasta el destino y 45 minutos más." },
      { titulo: "IFR", texto: "hasta el destino, luego hasta el alterno, y 45 minutos más." },
      { titulo: "Antes de aplicarlo", texto: "confirma el valor vigente con la AFAC; con viento en contra o de noche, carga más que el mínimo." },
    ],
  },

  // ---------- Operación de Aeronave ----------
  "operacion-tema1": {
    clave: "Siempre, con el mismo patrón, aunque hayas volado ese avión ayer.",
    puntos: [
      { titulo: "Por qué existe", texto: "es tu primera línea de defensa contra fallas mecánicas en el aire." },
      { titulo: "Mismo orden cada vez", texto: "el del POH de tu avión; en el C172: cabina, cola, ala derecha, nariz y ala izquierda." },
      { titulo: "Qué revisas", texto: "superficies de control libres, aceite y combustible, llantas, estructura, luces y antenas." },
      { titulo: "El drenado", texto: "sacar el agua del sistema de combustible antes de que la encuentre el motor." },
      { titulo: "La excusa que no vale", texto: "ya la volé ayer: las condiciones cambian de un vuelo a otro, incluso de una hora a otra." },
    ],
  },
  "operacion-tema2": {
    clave: "La checklist no reemplaza tu conocimiento: verifica que lo aplicaste bien.",
    puntos: [
      { titulo: "Flujo y verificación", texto: "ejecutas la secuencia de memoria en un flujo lógico por la cabina y después lees la lista para confirmar." },
      { titulo: "Leer y ejecutar", texto: "para lo poco frecuente, lo anormal y la emergencia, después de los pasos de memoria." },
      { titulo: "Normales", texto: "para la operación de rutina." },
      { titulo: "Anormales", texto: "situaciones fuera de lo común que no son emergencia inmediata." },
      { titulo: "De emergencia", texto: "los primeros pasos críticos se memorizan; el resto se consulta." },
      { titulo: "Qué marca la diferencia", texto: "usarla en cada vuelo sin importar tu experiencia." },
    ],
  },
  "operacion-tema3": {
    clave: "Si la presión de aceite no sube en el tiempo que marca el POH, apagas de inmediato.",
    puntos: [
      { titulo: "La secuencia", texto: "sigue la del fabricante: frenos puestos, baliza encendida, mezcla y potencia en posición, cebado si el motor lo pide en frío, bomba de combustible si aplica." },
      { titulo: "DESPEJADO", texto: "en voz alta antes de girar la llave, para alertar a quien esté cerca de la hélice." },
      { titulo: "Lo primero que miras", texto: "la presión de aceite: en el C172S debe llegar al arco verde en 30 a 60 segundos." },
      { titulo: "Por qué tan rápido", texto: "operar sin lubricación adecuada daña el motor severamente en muy poco tiempo." },
    ],
  },
  "operacion-tema4": {
    clave: "El rodaje exige la misma atención que el vuelo mismo.",
    puntos: [
      { titulo: "La dirección", texto: "con los pedales de timón, que mueven la rueda de nariz en la mayoría de los entrenadores; con viento, los mandos se colocan para que no te levante un ala." },
      { titulo: "La potencia", texto: "la mínima necesaria para mantener movimiento, sin velocidades excesivas." },
      { titulo: "Prueba de frenos", texto: "un leve toque al iniciar el movimiento para confirmar respuesta antes de continuar." },
      { titulo: "En un aeropuerto controlado", texto: "ruedas con autorización y nunca cruzas la línea de espera de una pista sin que te lo autoricen." },
      { titulo: "Por qué importa tanto", texto: "es donde más incursiones de pista y colisiones en tierra ocurren por distracción." },
    ],
  },
  "operacion-tema5": {
    clave: "Aquí decides, en tierra, qué harás si el motor falla justo después de despegar.",
    puntos: [
      { titulo: "Dónde", texto: "en el punto designado cerca de la cabecera, contra el viento y con frenos firmes." },
      { titulo: "Magnetos", texto: "uno por uno: la caída de RPM debe estar en el rango del manual y ninguno debe apagar el motor." },
      { titulo: "Calentador de carburador", texto: "se prueba si el avión lo lleva." },
      { titulo: "Instrumentos del motor", texto: "temperaturas y presiones dentro de rango normal." },
      { titulo: "Antes de despegue", texto: "configuración final de flaps y trim, y el repaso mental de la falla en despegue." },
    ],
  },
  "operacion-tema6": {
    clave: "Decide antes en qué punto de la pista abortarías; si algo va mal antes, cierras potencia y frenas.",
    puntos: [
      { titulo: "Potencia y dirección", texto: "potencia completa suave pero sin demora, y pies activos para mantener la línea." },
      { titulo: "Los instrumentos", texto: "monitoreas los del motor en los primeros segundos para confirmar parámetros normales." },
      { titulo: "Vr", texto: "a la velocidad de rotación de tu avión, presión suave atrás para levantar la nariz." },
      { titulo: "La limpieza", texto: "retraer flaps a la altura y velocidad del POH, y el tren si el avión es retráctil." },
    ],
  },
  "operacion-tema7": {
    clave: "Vx es ángulo para librar obstáculos; Vy es tasa para ganar altura en tiempo.",
    puntos: [
      { titulo: "Vx", texto: "mejor ángulo: altura por distancia recorrida, para obstáculos cercanos." },
      { titulo: "Vy", texto: "mejor tasa: altura por tiempo, una vez pasados los obstáculos inmediatos." },
      { titulo: "Las temperaturas", texto: "las vigilas más que en crucero: potencia alta y velocidad baja dan menos flujo de enfriamiento." },
      { titulo: "La mezcla", texto: "muchos POH piden empobrecer ligeramente por encima de cierta altitud; en ascensos cortos y bajos suele mantenerse rica." },
    ],
  },
  "operacion-tema8": {
    clave: "Es el momento de menor carga de trabajo: aprovéchalo para navegar.",
    puntos: [
      { titulo: "Al nivelar", texto: "dejas que acelere a la velocidad de crucero y después reduces potencia al ajuste del POH." },
      { titulo: "La mezcla", texto: "ajustas para optimizar consumo y rendimiento a esa altitud." },
      { titulo: "Por qué empobrecer", texto: "volar rico de más desperdicia combustible y puede ensuciar bujías." },
      { titulo: "Qué hacer con el tiempo libre", texto: "confirmar posición contra el plan, corregir deriva y hacer tus reportes." },
      { titulo: "Lo que no se descuida", texto: "el escaneo visual constante de tráfico." },
    ],
  },
  "operacion-tema9": {
    clave: "Multiplica por 3 la altitud a perder en miles de pies: esas son las millas de anticipación.",
    puntos: [
      { titulo: "Por qué planearlo", texto: "evita tener que descender abruptamente cerca del destino." },
      { titulo: "La regla del 3", texto: "altitud a perder en miles por 3; la tasa es unas 5 veces tu velocidad sobre el terreno: a 100 nudos, unos 500 pies por minuto." },
      { titulo: "Antes de bajar", texto: "reduces potencia gradualmente." },
      { titulo: "Qué más se aprovecha", texto: "reajustar la mezcla hacia más rica, escuchar el ATIS del destino y ajustar el altímetro." },
      { titulo: "El repaso mental", texto: "la configuración esperada de aproximación y aterrizaje." },
    ],
  },
  "operacion-tema10": {
    clave: "Una aproximación inestable es la señal más clara para irte al aire.",
    puntos: [
      { titulo: "La configuración", texto: "reduces potencia y extiendes flaps en las etapas y velocidades del POH." },
      { titulo: "Qué es estar estabilizado", texto: "velocidad correcta, tasa de descenso adecuada, alineado y configurado a más tardar a 500 pies sobre la pista; si no, te vas al aire." },
      { titulo: "Qué es estar inestable", texto: "muy rápido, muy alto, mal alineado o con la configuración incompleta." },
      { titulo: "La decisión", texto: "go-around, sin dudar y sin sentir vergüenza." },
    ],
  },
  "operacion-tema11": {
    clave: "El go-around sigue siendo la decisión correcta incluso a pocos pies del suelo.",
    puntos: [
      { titulo: "El flare", texto: "reduces la tasa de descenso y elevas la nariz para que toquen primero las llantas principales." },
      { titulo: "A qué velocidad", texto: "cerca de Vs0, la pérdida en configuración de aterrizaje." },
      { titulo: "Después de tocar", texto: "controles activos durante todo el rodaje, sobre todo en viento cruzado." },
      { titulo: "Hasta cuándo", texto: "hasta detenerte del todo o bajar a velocidad de rodaje segura." },
      { titulo: "Las señales de abortar", texto: "velocidad excesiva, deriva lateral sin corregir o un bote." },
    ],
  },
  "operacion-tema12": {
    clave: "El vuelo no termina al tocar: termina con el avión asegurado y la bitácora al día.",
    puntos: [
      { titulo: "Primero, fuera de la pista", texto: "cruzando completamente la línea de espera antes de tocar nada." },
      { titulo: "Checklist después de aterrizaje", texto: "retraer flaps, apagar luces de aterrizaje y ajustar la mezcla para el rodaje." },
      { titulo: "El apagado", texto: "mezcla a corte, magnetos apagados y todo en posición segura." },
      { titulo: "La inspección post-vuelo", texto: "anotar cualquier anomalía observada durante el vuelo." },
      { titulo: "Dejarlo listo", texto: "asegurar el avión con calzos y amarres, y la bitácora actualizada para el siguiente piloto o para mantenimiento." },
    ],
  },

  // ---------- Espacios Aéreos ----------
  "espacios-aereos-tema1": {
    clave: "Solo IFR. Dónde empieza lo decide el AIP de cada país, no la FAA.",
    puntos: [
      { titulo: "Quién vuela", texto: "solo IFR; el VFR no está permitido." },
      { titulo: "Servicio", texto: "todos los vuelos con autorización y separados entre sí." },
      { titulo: "Dónde empieza", texto: "lo publica el AIP; en México, sección ENR 1.4." },
      { titulo: "Ojo con FL180", texto: "es el número de la FAA, no aplica en México." },
      { titulo: "Techo VFR", texto: "la OACI no permite VFR por encima de FL200 salvo autorización." },
    ],
  },
  "espacios-aereos-tema2": {
    clave: "Hacer la llamada no basta: tienes que escuchar la autorización.",
    puntos: [
      { titulo: "Quién vuela", texto: "IFR y VFR." },
      { titulo: "Servicio", texto: "el control separa a todos, incluidos los VFR entre sí." },
      { titulo: "Autorización explícita", texto: "debes oír que te autorizan a ingresar." },
      { titulo: "Su forma", texto: "escalonada, angosta abajo y más ancha con la altura." },
      { titulo: "Equipo", texto: "radio en ambos sentidos y el transpondedor que pida el AIP." },
    ],
  },
  "espacios-aereos-tema3": {
    clave: "Con reglas OACI, la C también pide autorización para entrar.",
    puntos: [
      { titulo: "Quién vuela", texto: "IFR y VFR." },
      { titulo: "Servicio al VFR", texto: "separación de los IFR e información de otros VFR." },
      { titulo: "Para entrar", texto: "autorización del control, igual que en la B." },
      { titulo: "La trampa", texto: "en Estados Unidos basta con contacto por radio; en México no." },
      { titulo: "Velocidad", texto: "250 nudos máximo para VFR por debajo de 10,000 pies." },
    ],
  },
  "espacios-aereos-tema4": {
    clave: "En la D el control te autoriza, pero no te separa de otros VFR.",
    puntos: [
      { titulo: "Dónde se usa", texto: "en las CTR de aeropuertos con torre." },
      { titulo: "Servicio", texto: "separa IFR de IFR; al VFR solo le da información de tránsito." },
      { titulo: "Para entrar", texto: "autorización de la torre." },
      { titulo: "Tamaño", texto: "la OACI recomienda al menos 5 NM desde el aeródromo; el AIP da las medidas reales." },
      { titulo: "Cuando cierra la torre", texto: "cambia a lo que publique el AIP, a menudo no controlado." },
    ],
  },
  "espacios-aereos-tema5": {
    clave: "Controlado para el IFR; el VFR entra sin permiso pero con mínimos.",
    puntos: [
      { titulo: "Para el IFR", texto: "autorización y separación entre IFR." },
      { titulo: "Para el VFR", texto: "sin autorización ni radio; 250 nudos máximo bajo 10,000 ft." },
      { titulo: "Mínimos", texto: "5 km de visibilidad bajo 10,000 ft; 1,500 m y 1,000 ft de las nubes." },
      { titulo: "Dónde empieza", texto: "lo publica el AIP." },
      { titulo: "700 y 1,200 ft", texto: "son alturas de las cartas de Estados Unidos." },
    ],
  },
  "espacios-aereos-tema6": {
    clave: "No controlado no significa sin reglas: ver y evitar es la única separación.",
    puntos: [
      { titulo: "Qué es", texto: "espacio no controlado; solo hay información de vuelo." },
      { titulo: "Qué no se requiere", texto: "autorización ni radio para el VFR." },
      { titulo: "Mínimos a baja altura", texto: "hasta 3,000 ft sobre el mar o 1,000 ft sobre el terreno, lo que quede más alto: 5 km, libre de nubes y viendo la superficie." },
      { titulo: "Tu responsabilidad", texto: "mantener separación visual con el otro tráfico." },
      { titulo: "Clase F", texto: "existe en la OACI, con asesoramiento para IFR, pero es poco común." },
    ],
  },
  "espacios-aereos-tema7": {
    clave: "Cruzar una restringida activa no es solo una infracción: es riesgo físico real.",
    puntos: [
      { titulo: "Cómo se designan", texto: "prefijo del país, R y número; en México, MM R." },
      { titulo: "Qué contienen", texto: "entrenamiento militar, tiro y actividades parecidas." },
      { titulo: "No están prohibidas", texto: "se cruzan con autorización de quien las controla." },
      { titulo: "Horarios", texto: "muchas solo están activas en horarios publicados." },
      { titulo: "Antes de asumirlo", texto: "revisar los NOTAM, siempre." },
    ],
  },
  "espacios-aereos-tema8": {
    clave: "Aquí no hay horario activo: la prohibición es permanente.",
    puntos: [
      { titulo: "Cómo se designan", texto: "prefijo del país, P y número; en México, MM P." },
      { titulo: "Qué significan", texto: "el vuelo está prohibido." },
      { titulo: "Qué protegen", texto: "instalaciones estratégicas, de seguridad nacional o de gobierno." },
      { titulo: "Las consecuencias", texto: "legales graves y posible interceptación." },
    ],
  },
  "espacios-aereos-tema9": {
    clave: "Puedes cruzarlas legalmente; si están activas, mejor rodéalas.",
    puntos: [
      { titulo: "Cómo se designan", texto: "prefijo del país, D y número; en México, MM D." },
      { titulo: "Qué señalan", texto: "ejercicios militares, disparos o paracaidismo; muchas, sobre aguas internacionales." },
      { titulo: "La diferencia clave", texto: "no necesitas autorización para entrar." },
      { titulo: "El costo", texto: "lo haces bajo tu propio riesgo." },
      { titulo: "La recomendación", texto: "evitarlas cuando estén activas, revisando los NOTAM." },
    ],
  },
  "espacios-aereos-tema10": {
    clave: "Por cada tramo: ¿necesito autorización?, ¿qué equipo?, ¿qué mínimos?",
    puntos: [
      { titulo: "Comunicaciones", texto: "B, C y D piden autorización antes de entrar; E y G no, para el VFR." },
      { titulo: "Equipo", texto: "radio donde necesites autorización y el transpondedor que pida el AIP." },
      { titulo: "Mínimos", texto: "5 km bajo 10,000 ft y 8 km arriba; 1,500 m y 1,000 ft de las nubes; 250 nudos bajo 10,000 ft." },
      { titulo: "No controlado a baja altura", texto: "5 km, libre de nubes y con la superficie a la vista." },
      { titulo: "Además", texto: "el techo de cada espacio, las rutas VFR del AIP, los NOTAM y la ADIZ si cruzas una." },
      { titulo: "El peor caso", texto: "una situación de tránsito peligrosa por falta de coordinación." },
    ],
  },

  // ---------- Vuelo IFR ----------
  "ifr-tema1": {
    clave: "En espacio controlado te separa el control; fuera de él, nadie: sigues vigilando afuera.",
    puntos: [
      { titulo: "Qué permite", texto: "volar por instrumentos, sin depender de referencia visual externa." },
      { titulo: "No solo por mal clima", texto: "también con buen tiempo, por la ruta estructurada y el servicio de control." },
      { titulo: "En espacio controlado", texto: "el control te autoriza la ruta y la altitud y te separa de los otros IFR." },
      { titulo: "En D y E", texto: "el control no te separa de los VFR; en condiciones visuales, sigues viendo y evitando." },
      { titulo: "Fuera de él", texto: "nadie te controla ni te separa: vuelas con tu plan y el servicio de información de vuelo." },
      { titulo: "Sin prioridad", texto: "el IFR no tiene prioridad sobre el VFR; lo que recibe es el servicio de control." },
    ],
  },
  "ifr-tema2": {
    clave: "CRAFT: Clearance limit, Route, Altitude, Frequency, Transponder.",
    puntos: [
      { titulo: "Qué lleva el plan", texto: "tipo de aeronave y equipo, ruta, nivel de crucero, combustible y aeropuerto alterno." },
      { titulo: "CRAFT, un truco", texto: "un mnemotécnico de Estados Unidos; la OACI pide los mismos elementos." },
      { titulo: "Clearance limit", texto: "hasta dónde llega la autorización." },
      { titulo: "Route y Altitude", texto: "la ruta autorizada, que puede diferir de la solicitada, y los niveles inicial y final." },
      { titulo: "Frequency y Transponder", texto: "la frecuencia de salida a contactar y el código asignado." },
      { titulo: "Antes de proceder", texto: "colacionas la autorización completa." },
    ],
  },
  "ifr-tema3": {
    clave: "Te protege de los obstáculos si cumples su gradiente de ascenso.",
    puntos: [
      { titulo: "Qué conecta", texto: "el aeropuerto de salida con la estructura de rutas." },
      { titulo: "Su propósito de diseño", texto: "un margen sobre obstáculos y terreno mientras asciendes." },
      { titulo: "El gradiente", texto: "el estándar es 3.3 %, unos 200 pies por milla náutica; si no lo alcanzas, no te protege." },
      { titulo: "El beneficio adicional", texto: "ordena el flujo de salidas en aeropuertos de tráfico denso." },
      { titulo: "Las restricciones", texto: "de altitud y a veces de velocidad en puntos determinados; se cumplen salvo instrucción contraria." },
      { titulo: "Menos radio", texto: "la ruta y sus restricciones ya vienen en el procedimiento publicado." },
    ],
  },
  "ifr-tema4": {
    clave: "Letra y número según la OACI; cuáles hay y dónde cambian, en el AIP.",
    puntos: [
      { titulo: "Qué son", texto: "corredores publicados que unen puntos y forman la estructura principal de rutas IFR." },
      { titulo: "Los puntos", texto: "radioayudas como el VOR, o puntos definidos por coordenadas." },
      { titulo: "Cómo se nombran", texto: "una letra y un número; U delante en las superiores, y letras propias en las RNAV." },
      { titulo: "Inferiores y superiores", texto: "cuáles hay y en qué nivel cambian lo publica el AIP; en México, ENR 3." },
      { titulo: "Victor, Jet y FL180", texto: "son de Estados Unidos: no las copies a México." },
      { titulo: "Qué implica volarlas", texto: "seguir la línea publicada al nivel asignado; en espacio controlado, el control te separa de los otros IFR." },
    ],
  },
  "ifr-tema5": {
    clave: "Es la SID al revés: te ordena la llegada en la fase más ocupada del vuelo.",
    puntos: [
      { titulo: "Qué conecta", texto: "la estructura de aerovías en ruta con el área terminal de tu destino." },
      { titulo: "Qué organiza", texto: "el descenso y la entrada al espacio denso alrededor del aeropuerto." },
      { titulo: "Las restricciones", texto: "de altitud y velocidad en puntos específicos, igual que la SID." },
      { titulo: "Para qué", texto: "secuenciar el tráfico entrante y reducir la carga de comunicación." },
      { titulo: "Dónde termina", texto: "generalmente enlazando con el segmento inicial de una aproximación instrumental." },
    ],
  },
  "ifr-tema6": {
    clave: "La DA es un punto de decisión, no una zona de negociación.",
    puntos: [
      { titulo: "Es de precisión", texto: "da guía lateral con el Localizer y vertical con el Glideslope." },
      { titulo: "La senda", texto: "típicamente 3 grados hacia el umbral de la pista." },
      { titulo: "Las categorías", texto: "CAT I, II y III, según qué tan bajos son los mínimos; las altas piden más equipo y entrenamiento." },
      { titulo: "Al llegar a la DA", texto: "o tienes referencia visual suficiente para aterrizar, o ejecutas la frustrada de inmediato." },
    ],
  },
  "ifr-tema7": {
    clave: "LPV llega a mínimos parecidos a un ILS categoría I, sin antena en tierra.",
    puntos: [
      { titulo: "La base", texto: "volar directo entre puntos por coordenadas, con GNSS, DME/DME u otros sensores." },
      { titulo: "LNAV", texto: "solo guía lateral, como una aproximación de no precisión." },
      { titulo: "LNAV/VNAV", texto: "suma guía vertical calculada, con mínimos más bajos." },
      { titulo: "LPV", texto: "la más precisa; necesita SBAS (WAAS en Estados Unidos)." },
      { titulo: "En México", texto: "la cobertura de SBAS puede ser limitada: confirma en la carta si hay mínimos LPV." },
      { titulo: "Lo que cambió", texto: "llevó aproximaciones con guía vertical a aeropuertos que nunca tuvieron un ILS." },
    ],
  },
  "ifr-tema8": {
    clave: "Con MDA puedes volar nivelado; con DA decides en ese punto.",
    puntos: [
      { titulo: "Es de no precisión", texto: "usa un radial VOR como guía lateral; no hay guía vertical electrónica." },
      { titulo: "Dónde está el VOR", texto: "a menudo en el propio aeródromo o cerca de él." },
      { titulo: "MDA", texto: "una altitud mínima que no puedes cruzar sin referencia visual." },
      { titulo: "La diferencia práctica", texto: "la mantienes nivelado hasta el punto de aproximación frustrada si no ves la pista." },
      { titulo: "Step-down fixes", texto: "descensos escalonados conforme confirmas tu posición sobre puntos publicados." },
      { titulo: "Descenso continuo (CDFA)", texto: "la OACI recomienda bajar con senda constante y decidir al llegar a la MDA." },
    ],
  },
  "ifr-tema9": {
    clave: "Tres entradas, y cuál te toca depende de por dónde llegas al fix.",
    puntos: [
      { titulo: "Qué es", texto: "un patrón de espera en forma de hipódromo, para retrasar tu llegada de forma ordenada." },
      { titulo: "Cuándo", texto: "por instrucción del control cuando hay congestión, o como parte de un procedimiento publicado." },
      { titulo: "Cómo se define", texto: "por un fix, un rumbo de acercamiento y un lado de virajes, normalmente a la derecha." },
      { titulo: "El tiempo", texto: "1 minuto de alejamiento hasta 14,000 pies; 1 minuto y medio por encima." },
      { titulo: "Directa", texto: "en los 180° restantes: entras derecho al patrón." },
      { titulo: "Paralela", texto: "tu rumbo de llegada se separa hasta 110° del de alejamiento, hacia el otro lado: vuelas paralelo, por el lado contrario, y giras hacia el lado de la espera." },
      { titulo: "Gota (desplazada)", texto: "tu rumbo de llegada se separa hasta 70° del de alejamiento, hacia el lado de la espera: te alejas 30° y giras al acercamiento." },
    ],
  },
  "ifr-tema10": {
    clave: "Practicar el flujo completo en simulador es la mejor preparación antes de volarlo en IMC.",
    puntos: [
      { titulo: "Antes de salir", texto: "presentas el plan con ruta, nivel y alterno, y recibes y colacionas la autorización." },
      { titulo: "Despegue", texto: "vuelas la SID publicada con sus restricciones." },
      { titulo: "En ruta", texto: "la ruta asignada, con el control en espacio controlado, cambiando de frecuencia por sector." },
      { titulo: "Descenso", texto: "la STAR hacia tu destino." },
      { titulo: "Aproximación", texto: "ILS, RNAV o VOR según lo que haya y los mínimos." },
      { titulo: "Si no ves la pista", texto: "frustrada, y espera si el tráfico o el clima lo piden." },
    ],
  },

  // ---------- Comunicaciones ----------
  "comunicaciones-tema1": {
    clave: "La fraseología existe para eliminar ambigüedad, no para sonar profesional.",
    puntos: [
      { titulo: "Alfabeto fonético", texto: "Alfa, Bravo, Charlie, Delta: así se deletrean matrículas y letras sin confusión." },
      { titulo: "Números", texto: "dígito por dígito en rumbos, pistas, frecuencias y códigos (tres cinco cero); las altitudes en miles y cientos (seis mil quinientos)." },
      { titulo: "Afirmativo y negativo", texto: "sí y no, sin lugar a interpretación." },
      { titulo: "Roger", texto: "recibido y entendido; no promete que vayas a cumplir nada." },
      { titulo: "Wilco", texto: "recibido y voy a cumplir la instrucción." },
      { titulo: "Por qué importa", texto: "reduce errores y acelera la comunicación en frecuencias congestionadas." },
    ],
  },
  "comunicaciones-tema2": {
    clave: "A quién llamas, quién eres y qué necesitas, en ese orden.",
    puntos: [
      { titulo: "La estructura", texto: "es fija para cualquier estación y cualquier llamada." },
      { titulo: "Un ejemplo", texto: "Guadalajara Torre, Cessna XB-VLA, en plataforma, solicito rodaje para salida local con información Bravo." },
      { titulo: "A quién pides el rodaje", texto: "a la torre, o a la frecuencia de rodaje si el aeropuerto tiene una: la carta del aeropuerto dice cuál." },
      { titulo: "Matrícula completa", texto: "siempre en el primer contacto; la abreviada (X-LA) solo después de que la estación la use." },
      { titulo: "La letra del ATIS", texto: "confirma que ya escuchaste los datos meteorológicos y evita que te los repitan." },
    ],
  },
  "comunicaciones-tema3": {
    clave: "Todo mantenga corto de pista se lee de vuelta, sin excepción.",
    puntos: [
      { titulo: "Qué te dan", texto: "la ruta exacta y los puntos donde debes detenerte y esperar." },
      { titulo: "Un ejemplo", texto: "XB-VLA, ruede a punto de espera pista 20 por calle Alfa, mantenga corto de pista 20." },
      { titulo: "El readback obligatorio", texto: "mantenga corto y cualquier instrucción para entrar, cruzar, despegar o aterrizar en una pista." },
      { titulo: "Por qué", texto: "un error ahí puede causar una incursión de pista." },
      { titulo: "Si dudas", texto: "pides que repitan la ruta antes de moverte." },
    ],
  },
  "comunicaciones-tema4": {
    clave: "Nunca cruzas el punto de espera sin autorización explícita, aunque la pista se vea despejada.",
    puntos: [
      { titulo: "Primero las listas", texto: "run-up y checklist previa, en el punto de espera o la zona designada." },
      { titulo: "La llamada", texto: "Torre, XB-VLA, listo para salida, pista 20." },
      { titulo: "Salida o despegue", texto: "la OACI reserva despegue para la autorización; también se oye listo para despegue." },
      { titulo: "Mantenga posición", texto: "te quedas donde estás, sin entrar a la pista." },
      { titulo: "Line up and wait", texto: "entras a la pista, te alineas y esperas ahí la autorización de despegue." },
    ],
  },
  "comunicaciones-tema5": {
    clave: "Copiado o roger no son readback de una autorización.",
    puntos: [
      { titulo: "Cómo suena", texto: "XB-VLA, autorizado a despegar pista 20, viento 200 a 8 nudos." },
      { titulo: "Tu readback", texto: "tu matrícula y la confirmación de autorizado a despegar pista 20." },
      { titulo: "Si algo no cuadra", texto: "si menciona otra pista o no coincide con tu plan, pides confirmación antes de iniciar." },
      { titulo: "Lo que no se hace", texto: "asumir que fue un error de la torre sin confirmarlo." },
    ],
  },
  "comunicaciones-tema6": {
    clave: "Viento en cola, base y final: el orden en que realmente vuelas el circuito.",
    puntos: [
      { titulo: "El orden", texto: "los reportes siguen la secuencia del propio circuito." },
      { titulo: "Cómo suenan", texto: "Torre, XB-VLA, viento en cola pista 20; luego base; luego final." },
      { titulo: "Para qué sirven", texto: "la torre te secuencia y los demás pilotos saben dónde estás." },
      { titulo: "Sin torre", texto: "reportas igual en la frecuencia CTAF, aunque nadie te conteste: es para informar a otros pilotos." },
    ],
  },
  "comunicaciones-tema7": {
    clave: "Quién eres, dónde estás, a qué altitud y qué piensas hacer.",
    puntos: [
      { titulo: "Dónde estás", texto: "normalmente sobre un punto VFR o un radial de VOR." },
      { titulo: "Un ejemplo", texto: "XB-VLA, sobre la presa, siete mil quinientos pies, en tránsito hacia Guadalajara." },
      { titulo: "Cuándo importan más", texto: "cerca de espacio aéreo controlado o en zonas de tráfico denso." },
      { titulo: "Quién los usa", texto: "control, y también otros pilotos que monitorean la frecuencia para mantener separación." },
    ],
  },
  "comunicaciones-tema8": {
    clave: "Si te lo niegan, rodeas el espacio aéreo; no lo cruzas de todas formas.",
    puntos: [
      { titulo: "Cuándo se pide", texto: "para cruzar espacio Clase B, C o D sin aterrizar." },
      { titulo: "Antes de entrar", texto: "solicitas y recibes la autorización de tránsito VFR." },
      { titulo: "Cómo suena", texto: "Aproximación Guadalajara, Cessna XB-VLA, solicito tránsito VFR de norte a sur, ocho mil quinientos pies, sobre la ciudad." },
      { titulo: "Qué puede responder control", texto: "autorizarlo tal cual, darte otra ruta o altitud, o negarlo si hay demasiado tráfico." },
    ],
  },
  "comunicaciones-tema9": {
    clave: "Aproximación te secuencia antes de pasarte a Torre.",
    puntos: [
      { titulo: "A quién contactas primero", texto: "a Aproximación, antes de que te transfieran a Torre." },
      { titulo: "Qué te da", texto: "vectores, altitudes y secuenciación respecto a otro tráfico." },
      { titulo: "Cómo suena", texto: "XB-VLA, vire rumbo 180, descienda y mantenga nueve mil pies, espere vectores para secuencia visual." },
      { titulo: "El aviso de tráfico", texto: "tráfico a las 10, dos millas, mismo nivel." },
      { titulo: "Qué debes hacer", texto: "reportar en cuanto lo tengas a la vista." },
    ],
  },
  "comunicaciones-tema10": {
    clave: "El silencio no es autorización.",
    puntos: [
      { titulo: "Cuándo llega", texto: "típicamente cuando ya estás en tramo final." },
      { titulo: "Cómo suena", texto: "XB-VLA, autorizado a aterrizar pista 20, viento 190 a 6 nudos." },
      { titulo: "Tu readback", texto: "tu matrícula y autorizado a aterrizar pista 20." },
      { titulo: "Toque y despegue", texto: "se solicita explícitamente y la autorización lo refleja." },
      { titulo: "Lo que nunca se asume", texto: "que estás autorizado solo porque no escuchaste instrucción contraria." },
    ],
  },
  "comunicaciones-tema11": {
    clave: "Colacionas la autorización completa; si algo está mal, control te corrige.",
    puntos: [
      { titulo: "Qué recibes antes de salir", texto: "límite, ruta, altitud inicial, frecuencia de salida y código: el orden CRAFT." },
      { titulo: "Cómo se colaciona", texto: "completa, con todos sus elementos; sobre todo el código y las altitudes." },
      { titulo: "Si te equivocas", texto: "el controlador te corrige y repites la versión correcta antes de continuar." },
      { titulo: "Lo que te autoriza", texto: "la autorización misma; la colación solo confirma que la entendiste." },
      { titulo: "Por qué es más crítico en IFR", texto: "hay menos referencias visuales para detectar un error a tiempo." },
    ],
  },
  "comunicaciones-tema12": {
    clave: "Es preferible declarar de más que de menos.",
    puntos: [
      { titulo: "PAN-PAN", texto: "repetido tres veces, para una urgencia sin peligro inmediato de vida, como un pasajero enfermo." },
      { titulo: "MAYDAY", texto: "repetido tres veces, para peligro grave e inminente: falla de motor, incendio a bordo." },
      { titulo: "El formato", texto: "la estación si hay tiempo, matrícula, emergencia, posición, altitud, almas a bordo, combustible e intenciones." },
      { titulo: "La prioridad", texto: "MAYDAY va antes que cualquier otra comunicación; PAN-PAN, antes que todas menos MAYDAY." },
      { titulo: "Lo que hará control", texto: "todo lo posible por asistirte." },
    ],
  },
  "comunicaciones-tema14": {
    clave: "Si pierdes la radio, la torre te sigue hablando: con una pistola de luces.",
    puntos: [
      { titulo: "Verde fijo", texto: "en el aire, autorizado a aterrizar; en tierra, autorizado a despegar." },
      { titulo: "Rojo fijo", texto: "en el aire, cede el paso a otro avión y sigue en el circuito; en tierra, alto." },
      { titulo: "Destellos verdes", texto: "en el aire, regresa para aterrizar; en tierra, autorizado a rodar." },
      { titulo: "Destellos rojos", texto: "en el aire, el aeródromo no es seguro: no aterrices; en tierra, apártate del área de aterrizaje en uso." },
      { titulo: "Destellos blancos", texto: "en el aire, aterriza aquí y dirígete a la plataforma; en tierra, regresa a tu punto de partida." },
      { titulo: "Acusar recibo", texto: "en vuelo, de día alabea y de noche enciende y apaga dos veces las luces; en tierra, mueve alerones o timón de día, o las luces de noche." },
    ],
  },
  "comunicaciones-tema13": {
    clave: "Cada elemento de la fraseología existe porque previene un error que ya causó incidentes.",
    puntos: [
      { titulo: "Omitir readback", texto: "sobre todo en mantenga corto y en autorizaciones de despegue o aterrizaje." },
      { titulo: "Abreviar antes de tiempo", texto: "usar matrícula incompleta antes de que torre te autorice a hacerlo." },
      { titulo: "Bloquear la frecuencia", texto: "transmitir encima de otra estación." },
      { titulo: "Asumir autorizaciones", texto: "dar por dada una que nunca se dijo explícitamente." },
      { titulo: "Lenguaje coloquial", texto: "usarlo en momentos críticos, en vez de fraseología estándar." },
      { titulo: "El fondo del asunto", texto: "la disciplina de radio no es sonar profesional: es una herramienta de seguridad." },
    ],
  },

  // ---------- Navegación ----------
  "navegacion-tema1": {
    clave: "Es la columna vertebral de la navegación tradicional, VFR e IFR.",
    puntos: [
      { titulo: "Qué es", texto: "una radioayuda terrestre que transmite información de rumbo en VHF, de 108.00 a 117.95 MHz." },
      { titulo: "Qué te dice", texto: "tu posición angular, el radial, respecto a la estación." },
      { titulo: "Cuántos cursos", texto: "360 posibles, uno por cada grado." },
      { titulo: "Cuánto alcanza", texto: "la señal viaja en línea de vista: a más altura, más alcance." },
      { titulo: "Antes de usarlo", texto: "sintonízalo e identifícalo por su código Morse." },
    ],
  },
  "navegacion-tema2": {
    clave: "El VOR te dice en qué línea estás, no a cuántas millas.",
    puntos: [
      { titulo: "Dos señales", texto: "una de fase de referencia, igual en todas direcciones, y una variable que rota 30 veces por segundo." },
      { titulo: "Cómo se traduce", texto: "el receptor mide la diferencia de fase, y esa diferencia en grados es tu radial." },
      { titulo: "Lo que no te da", texto: "la distancia en millas a la estación." },
      { titulo: "Cómo conseguir la distancia", texto: "con un DME, o cruzando con otro VOR." },
    ],
  },
  "navegacion-tema3": {
    clave: "El radial siempre se mide DESDE el VOR hacia afuera, nunca hacia la estación.",
    puntos: [
      { titulo: "Qué son", texto: "las 360 líneas rectas imaginarias que salen del VOR en todas direcciones." },
      { titulo: "Cómo se numeran", texto: "según su rumbo magnético medido desde la estación." },
      { titulo: "Dos ejemplos", texto: "el radial 090 sale hacia el este; el 270, hacia el oeste." },
      { titulo: "El error de cadete", texto: "creer que el radial se mide hacia el VOR." },
      { titulo: "Lo que implica", texto: "si estás en el radial 090 estás al este de la estación, apunte donde apunte tu nariz." },
    ],
  },
  "navegacion-tema4": {
    clave: "El radial y el curso TO la estación difieren 180 grados.",
    puntos: [
      { titulo: "Qué te dice la bandera", texto: "si volando el curso seleccionado te acercas (TO) o te alejas (FROM) de la estación." },
      { titulo: "Con TO", texto: "volar ese rumbo con la aguja centrada te lleva hacia el VOR." },
      { titulo: "Con FROM", texto: "te lleva alejándote de él." },
      { titulo: "El ejemplo que aclara", texto: "para volar TO un VOR estando en el radial 090, tu curso es 270, no 090." },
      { titulo: "El hábito", texto: "verificar la bandera antes de asumir hacia dónde te lleva el curso." },
    ],
  },
  "navegacion-tema5": {
    clave: "Vuelas HACIA la aguja para interceptar, nunca te alejas de ella.",
    puntos: [
      { titulo: "Qué muestra", texto: "qué tan lejos estás del curso seleccionado en el OBS." },
      { titulo: "Cada punto", texto: "unos 2 grados de error; con 5 puntos a cada lado, la escala completa es de 10 grados." },
      { titulo: "Cómo se lee", texto: "con un rumbo parecido al curso seleccionado, aguja a la izquierda significa que el curso está a tu izquierda." },
      { titulo: "Con el curso recíproco", texto: "si seleccionas el recíproco de tu rumbo, la aguja indica al revés." },
      { titulo: "Aguja centrada", texto: "estás exactamente sobre el curso seleccionado." },
      { titulo: "Cerca de la estación", texto: "la misma desviación es menos distancia lateral: la aguja se vuelve más sensible." },
    ],
  },
  "navegacion-tema6": {
    clave: "Girar el OBS no cambia tu posición ni tu rumbo: cambia la referencia del instrumento.",
    puntos: [
      { titulo: "Qué es", texto: "la perilla con la que seleccionas el curso o radial que quieres volar." },
      { titulo: "Qué mueve", texto: "la referencia interna del instrumento." },
      { titulo: "Qué cambia en pantalla", texto: "la posición de la aguja del CDI y la bandera FROM/TO." },
      { titulo: "Qué no cambia", texto: "nada de tu vuelo real: solo le dices al instrumento contra qué curso comparar." },
    ],
  },
  "navegacion-tema7": {
    clave: "Cuatro pasos: selecciona, observa, gira e intercepta.",
    puntos: [
      { titulo: "1. Selecciona", texto: "el radial deseado en el OBS." },
      { titulo: "2. Observa", texto: "con un rumbo parecido al curso, hacia qué lado apunta la aguja del CDI: eso te dice hacia qué lado queda el radial." },
      { titulo: "3. Gira", texto: "a un rumbo que combine tu curso deseado con un ángulo extra hacia el lado de la aguja." },
      { titulo: "4. Mantén y alinea", texto: "ese rumbo hasta que la aguja se acerque al centro, y entonces giras al curso final." },
    ],
  },
  "navegacion-tema8": {
    clave: "Treinta grados es un buen punto de partida: rápido sin pasarte.",
    puntos: [
      { titulo: "Con menos de 30", texto: "tardas mucho en cerrar la distancia al radial: intercepción lenta y gradual." },
      { titulo: "Con ángulos grandes", texto: "y más cerca de la estación, la aguja se centra de golpe y es fácil pasarte." },
      { titulo: "Lo que te dan 30 grados", texto: "tiempo suficiente para anticipar el giro al curso final sin overshoot." },
      { titulo: "Lejos de la estación", texto: "puedes usar 45 grados; nunca más de 90." },
    ],
  },
  "navegacion-tema9": {
    clave: "Vuela hacia donde apunta la aguja, con un rumbo parecido al curso seleccionado.",
    puntos: [
      { titulo: "La fórmula", texto: "rumbo de intercepción es el curso deseado más o menos el ángulo de intercepción." },
      { titulo: "Aguja a la derecha", texto: "estás al oeste del curso: sumas. Con curso 360, interceptas con 030." },
      { titulo: "Aguja a la izquierda", texto: "estás al este del curso: restas. Con curso 360, interceptas con 330." },
      { titulo: "La regla práctica", texto: "aguja a la derecha, rumbo mayor que el curso; aguja a la izquierda, menor. Con el recíproco seleccionado, la aguja indica al revés." },
    ],
  },
  "navegacion-tema10": {
    clave: "Tu rumbo real de tracking no es tu curso deseado: lleva la corrección por viento.",
    puntos: [
      { titulo: "Qué es", texto: "mantener el avión sobre el radial todo el trayecto, corrigiendo por el viento; no es solo apuntar la nariz a la estación." },
      { titulo: "El WCA", texto: "un pequeño desvío del rumbo respecto al curso, hacia el lado de donde viene el viento." },
      { titulo: "Cómo se aplica", texto: "si el viento te empuja a la derecha, vuelas unos grados a la izquierda del curso." },
      { titulo: "Cómo sabes que funciona", texto: "la aguja se mantiene centrada." },
      { titulo: "Al pasar sobre la estación", texto: "entras al cono de confusión: la aguja oscila y la bandera cambia de TO a FROM; mantén el rumbo hasta que se estabilice." },
    ],
  },
  "navegacion-tema11": {
    clave: "Homing traza una curva; tracking traza una línea recta sobre el suelo.",
    puntos: [
      { titulo: "Homing", texto: "apuntar la nariz hacia la aguja o la estación, sin calcular corrección de viento." },
      { titulo: "Qué resulta", texto: "una trayectoria curva e ineficiente: corriges de forma reactiva en vez de anticipar." },
      { titulo: "Tracking", texto: "una línea recta real, con un ángulo de corrección calculado de antemano." },
      { titulo: "Qué ganas", texto: "una ruta más corta, predecible y profesional." },
      { titulo: "La regla", texto: "todo piloto instrumental domina tracking; homing solo sirve como aproximación inicial burda." },
    ],
  },
  "navegacion-tema12": {
    clave: "Donde se cruzan dos radiales está tu posición exacta, sin GPS.",
    puntos: [
      { titulo: "Qué necesitas", texto: "sintonizar dos VOR distintos y determinar en qué radial de cada uno estás." },
      { titulo: "Cómo se llama", texto: "fijación cruzada, o cross-fix." },
      { titulo: "Cómo se hace", texto: "trazas cada radial desde su VOR en la carta; donde se cruzan está tu ubicación en ese momento." },
      { titulo: "Qué tan precisa", texto: "más cuando los radiales se cruzan cerca de 90 grados; en ángulo cerrado, un error chico mueve mucho el punto." },
      { titulo: "Por qué importa", texto: "es de las formas más confiables de confirmar posición, y se espera que la ejecutes a mano." },
    ],
  },
  "navegacion-tema13": {
    clave: "Alto y cerca de la estación, la distancia que marca no es tu distancia horizontal.",
    puntos: [
      { titulo: "Qué mide", texto: "la distancia real en línea recta, el slant range, en millas náuticas." },
      { titulo: "Cómo la mide", texto: "por el tiempo que tarda una señal en ir y regresar." },
      { titulo: "Dónde vive", texto: "muchas veces integrado con el VOR, o con el ILS." },
      { titulo: "Qué más te da", texto: "groundspeed y tiempo estimado a la estación, exactos solo si vuelas directo hacia ella o alejándote." },
      { titulo: "El detalle a cuidar", texto: "cuanto más alto y más cerca estés, más se separa el slant range de tu distancia horizontal." },
      { titulo: "Cuándo no importa", texto: "a 1 NM o más de la estación por cada 1,000 ft de altura sobre ella, la diferencia es despreciable." },
    ],
  },
  "navegacion-tema14": {
    clave: "Integra en una imagen lo que antes había que leer en dos instrumentos.",
    puntos: [
      { titulo: "Qué combina", texto: "el indicador de rumbo giroscópico con la desviación de curso del VOR o ILS." },
      { titulo: "Y a veces", texto: "también la pendiente de planeo, el glideslope." },
      { titulo: "Cómo se ve", texto: "la rosa de compás gira mostrando tu rumbo real, y encima se superpone la barra del curso." },
      { titulo: "Qué ganas", texto: "una imagen mucho más intuitiva de tu situación respecto al curso." },
    ],
  },
  "navegacion-tema15": {
    clave: "Al ver rumbo y desviación juntos, es mucho más difícil equivocarte de lado.",
    puntos: [
      { titulo: "Cómo se opera", texto: "seleccionas el curso con el selector, similar al OBS." },
      { titulo: "Qué hace el instrumento", texto: "gira una barra sobre la rosa mostrando ese curso en relación a tu rumbo actual." },
      { titulo: "La desviación", texto: "funciona igual que en un CDI normal." },
      { titulo: "La ventaja", texto: "ves tu rumbo real al mismo tiempo, así que sabes de inmediato hacia dónde girar." },
      { titulo: "Los extras", texto: "muchos muestran el bug de rumbo para el piloto automático y la aguja de glideslope en ILS." },
    ],
  },
  "navegacion-tema16": {
    clave: "El HSI elimina la sensibilidad inversa que confunde a tantos estudiantes.",
    puntos: [
      { titulo: "Qué muestra el CDI", texto: "solo la desviación del curso, sin contexto de tu rumbo real." },
      { titulo: "El trabajo extra", texto: "mirar el indicador de rumbo aparte y combinar ambas lecturas mentalmente." },
      { titulo: "La sensibilidad inversa", texto: "aparece cuando vuelas en la dirección equivocada del curso seleccionado." },
      { titulo: "Cómo lo resuelve el HSI", texto: "la barra de curso siempre se muestra en su orientación real respecto a tu rumbo." },
      { titulo: "Por eso", texto: "es el estándar en cabinas más modernas y de instrumentos avanzados." },
    ],
  },
  "navegacion-tema17": {
    clave: "El ADF no da radiales: su aguja apunta a la estación y ya.",
    puntos: [
      { titulo: "Qué usa", texto: "estaciones NDB en tierra; es un sistema más antiguo que el VOR." },
      { titulo: "Qué muestra", texto: "el rumbo relativo medido desde la nariz de tu avión, apuntando siempre a la estación." },
      { titulo: "Su ventaja", texto: "es más simple." },
      { titulo: "Sus desventajas", texto: "menos preciso y más susceptible a tormentas eléctricas, terreno y hora del día." },
      { titulo: "Dónde sigue vivo", texto: "en regiones donde la infraestructura VOR es limitada." },
      { titulo: "La cuenta", texto: "rumbo magnético + rumbo relativo = rumbo magnético a la estación; si pasa de 360, réstale 360." },
    ],
  },
  "navegacion-tema18": {
    clave: "Solo te da la dirección hacia la estación, no tu posición.",
    puntos: [
      { titulo: "Qué transmite", texto: "una señal en frecuencia baja o media, igual en todas direcciones." },
      { titulo: "Lo que no codifica", texto: "ninguna información de radial, a diferencia del VOR." },
      { titulo: "Qué hace el receptor", texto: "detecta de qué dirección llega la señal y apunta la aguja hacia allá." },
      { titulo: "Para saber dónde estás", texto: "hay que combinarlo con tu rumbo y, de preferencia, otra referencia cruzada." },
    ],
  },
  "navegacion-tema19": {
    clave: "Te da el rumbo magnético real a la estación, sin cálculos mentales.",
    puntos: [
      { titulo: "Qué combina", texto: "una rosa de compás giratoria con una o dos agujas hacia estaciones ADF o VOR." },
      { titulo: "La diferencia con el ADF simple", texto: "la rosa gira con tu avión, así que la aguja da el rumbo magnético real, no el relativo." },
      { titulo: "Qué te ahorra", texto: "sumar rumbo relativo más rumbo magnético de cabeza." },
      { titulo: "Qué permite", texto: "interpretar tu posición respecto a la estación de un vistazo." },
      { titulo: "La cola de la aguja", texto: "con un VOR, la punta marca el rumbo a la estación y la cola el radial en el que estás." },
    ],
  },
  "navegacion-tema20": {
    clave: "Traen la rosa de compás impresa para trazar radiales directo sobre la carta.",
    puntos: [
      { titulo: "Espacio aéreo", texto: "ubicación y clasificación: Clase B, C, D, E y G." },
      { titulo: "Aeropuertos", texto: "con sus frecuencias." },
      { titulo: "Terreno y obstáculos", texto: "elevaciones, y la altura de cada obstáculo." },
      { titulo: "Estaciones VOR", texto: "su ubicación exacta, con rosa de compás para trazar radiales." },
      { titulo: "Por qué es la base", texto: "leerla con fluidez es indispensable antes de planear cualquier ruta." },
    ],
  },
  "navegacion-tema21": {
    clave: "Un minuto de latitud es una milla náutica: la carta es su propia regla.",
    puntos: [
      { titulo: "Lo estándar", texto: "la escala gráfica impresa en el margen, o un plotter de navegación." },
      { titulo: "El truco confiable", texto: "un minuto de latitud equivale a una milla náutica." },
      { titulo: "Dónde se mide", texto: "verticalmente, sobre un meridiano o en los bordes izquierdo y derecho de la carta." },
      { titulo: "Dónde nunca", texto: "en los bordes horizontales de longitud." },
    ],
  },
  "navegacion-tema22": {
    clave: "Debes poder calcularla a mano, sin depender de la electrónica.",
    puntos: [
      { titulo: "Con DME", texto: "te da la distancia a la estación; si está en el aeropuerto, es casi tu distancia al aeropuerto." },
      { titulo: "Sin DME", texto: "te ubicas con dos VOR o por estima: rumbo, velocidad y tiempo desde el último punto conocido." },
      { titulo: "Lo que falta", texto: "lo mides en la carta y lo divides entre tu groundspeed para saber el tiempo." },
      { titulo: "Con GPS", texto: "distancia y tiempo estimado aparecen directamente en pantalla." },
      { titulo: "Por qué a mano", texto: "como piloto en entrenamiento tienes que poder hacerlo sin ayuda del equipo." },
    ],
  },
  "navegacion-tema23": {
    clave: "Un plan bien hecho es la diferencia entre un vuelo tranquilo y estrés innecesario en el aire.",
    puntos: [
      { titulo: "Checkpoints", texto: "puntos de referencia visuales claramente identificables desde el aire." },
      { titulo: "Rumbo y distancia", texto: "en la carta mides el curso verdadero y la distancia; con el viento sacas el rumbo y con la variación lo pasas a magnético." },
      { titulo: "Tiempo y combustible", texto: "por tramo, considerando el viento pronosticado." },
      { titulo: "Espacio aéreo", texto: "cuál cruzarás y si necesitas autorización o comunicación con algún control." },
      { titulo: "La meteorología", texto: "NOTAMs y METAR/TAF de salida, ruta y destino." },
      { titulo: "El alterno", texto: "siempre definido, con reservas de combustible adecuadas." },
    ],
  },
  "navegacion-tema24": {
    clave: "Junta todo el módulo en una ruta real: radiales, distancias, tiempo y alterno.",
    puntos: [
      { titulo: "La ruta", texto: "Guadalajara (MMGL) a Manzanillo (MMZO), como ejercicio integrador." },
      { titulo: "Los VOR", texto: "identificas los disponibles para usarlos como checkpoints o para tracking directo." },
      { titulo: "Las distancias", texto: "totales y por tramos, medidas en la carta VFR." },
      { titulo: "Los rumbos", texto: "el magnético inicial y cómo cambia si sigues radiales de un VOR intermedio." },
      { titulo: "El tiempo", texto: "estimado según tu velocidad de crucero y el viento pronosticado." },
      { titulo: "El alterno", texto: "por ejemplo Colima, por si las condiciones en Manzanillo no son favorables." },
    ],
  },
  "navegacion-tema25": {
    clave: "Es de las pocas maniobras de radionavegación donde no vuelas en línea recta.",
    puntos: [
      { titulo: "Qué es", texto: "una trayectoria curva a distancia constante de la estación; por ejemplo, el arco de 12 millas náuticas de un VOR/DME." },
      { titulo: "Para qué sirve", texto: "conectar una aerovía o un radial con el tramo inicial de una aproximación sin sobrevolar la estación." },
      { titulo: "La posición base", texto: "vuelas perpendicular a la estación: 90 grados respecto al radial en el que estás." },
      { titulo: "Las correcciones", texto: "cuando el radial avanza unos 10 grados, giras unos 10 hacia la estación y adelantas el OBS otros 10; si te acercas de más, giras hacia afuera." },
      { titulo: "La entrada al arco", texto: "se anticipa un poco antes de alcanzar la distancia objetivo." },
      { titulo: "Cuánto anticipar", texto: "como referencia, alrededor de media milla náutica a velocidades de aviación general; ajústalo según tu groundspeed." },
    ],
  },
  "navegacion-tema26": {
    clave: "Cuatro datos lo definen: fix, curso de entrada, lado de virajes y duración del tramo.",
    puntos: [
      { titulo: "Qué es", texto: "un circuito en forma de hipódromo alrededor de un fix, para retrasar tu llegada de forma ordenada." },
      { titulo: "Cuándo lo vuelas", texto: "porque control te lo asigna por congestión, o porque viene publicado en un procedimiento." },
      { titulo: "El lado de virajes", texto: "a la derecha por convención estándar, salvo que se publique lo contrario." },
      { titulo: "Los tramos", texto: "el de acercamiento dura un minuto a 14,000 pies MSL o menos y minuto y medio por encima, con virajes de tasa estándar de 3 grados por segundo." },
      { titulo: "Las tres entradas", texto: "directa, paralela y en gota; cuál te toca lo decide el ángulo entre tu rumbo de llegada y el curso de entrada." },
      { titulo: "La corrección por viento", texto: "en el tramo de alejamiento se aplica cerca del triple del ángulo usado al acercarte, y se ajusta el tiempo para que el acercamiento dure lo previsto." },
    ],
  },
};
