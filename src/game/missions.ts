import type { MissionConfig, MissionId } from './types';

export const MISSIONS: Record<MissionId, MissionConfig> = {
  1: {
    id: 1,
    title: 'La Plaza del Reloj',
    shortTitle: 'Plaza del Reloj',
    sceneSubtitle: 'Plaza empedrada con torre del reloj y fuente',
    mapPin: { x: 0.34, y: 0.43 },
    mapWalkTarget: { x: 0.43, y: 0.56 },
    leoSpawn: { x: 0.24, y: 0.8 },
    speaker: 'leo',
    narrativeText:
      "Fíjate bien en la inscripción de la fuente, Samu. El Reloj de Ceniciento no marca la hora actual, sino el instante exacto en que se fundó Oakhaven: 'Un cuarto antes de que las cinco campanadas despierten al alba'.",
    puzzleTitle: 'La Hora de la Fundación',
    hint1:
      'Si faltan 15 minutos para las cinco, todavía no han dado las 5 en punto...',
    hint2:
      'A las 4 y 45 minutos falta justo un cuarto de hora para las 5:00.',
    bookPage: 28,
    fragmentName: 'Fragmento del Cuadrante',
    hotspots: [
      {
        id: 'm1-puzzle',
        label: 'Inspeccionar el Reloj de la Torre',
        shortLabel: 'Reloj de la Torre',
        kind: 'puzzle',
        x: 0.5,
        y: 0.31,
        walkTo: { x: 0.5, y: 0.78 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'thinking',
            text: 'Fíjate bien en la inscripción de la fuente, Samu. El Reloj de Ceniciento no marca la hora actual, sino el instante exacto en que se fundó Oakhaven: "Un cuarto antes de que las cinco campanadas despierten al alba".',
          },
        ],
      },
      {
        id: 'm1-fountain',
        label: 'Observar la Fuente Central',
        shortLabel: 'Fuente',
        kind: 'inspect',
        x: 0.52,
        y: 0.67,
        walkTo: { x: 0.36, y: 0.8 },
        dialogue: [
          {
            speaker: 'samu',
            mood: 'surprised',
            text: '¡Mira Leo! El agua brilla bajo la luz de la tarde y en el borde de piedra hay una placa grabada sobre la fundación de Oakhaven.',
          },
          {
            speaker: 'leo',
            mood: 'neutral',
            text: 'Exacto, Samu. Esa inscripción nos da la pista exacta para ajustar la esfera del reloj de la torre.',
          },
        ],
      },
      {
        id: 'm1-lantern',
        label: 'Examinar el Farol de Hierro',
        shortLabel: 'Farol',
        kind: 'inspect',
        x: 0.14,
        y: 0.38,
        walkTo: { x: 0.2, y: 0.81 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'neutral',
            text: 'Estos faroles de hierro forjado llevan aquí desde el siglo pasado. Fíjate en el pequeño emblema de latón en su base.',
          },
        ],
      },
    ],
    hiddenCoins: [
      { id: 'c1-a', x: 0.43, y: 0.85 },
      { id: 'c1-b', x: 0.84, y: 0.65 },
    ],
  },
  2: {
    id: 2,
    title: 'El Callejón del Cuervo',
    shortTitle: 'Callejón del Cuervo',
    sceneSubtitle: 'Callejón estrecho con faroles y portón grabado',
    mapPin: { x: 0.14, y: 0.35 },
    mapWalkTarget: { x: 0.22, y: 0.48 },
    leoSpawn: { x: 0.32, y: 0.83 },
    speaker: 'samu',
    narrativeText:
      '¡Mira esos dos grabados de la puerta secreta! Parecen idénticos, pero Leo dice que el Sello del Cuervo escondió 4 alteraciones en el grabado de abajo para marcar los puntos débiles de la cerradura.',
    puzzleTitle: 'Los Grabados del Portón',
    hint1:
      'Revisa bien el cielo nocturno y el tejado; ahí hay dos cambios claros.',
    hint2:
      'Fíjate también en el farol de la izquierda y en las piedras del suelo junto a la puerta.',
    bookPage: 52,
    fragmentName: 'Fragmento del Plumaje',
    hotspots: [
      {
        id: 'm2-puzzle',
        label: 'Examinar el Portón Grabado',
        shortLabel: 'Portón Grabado',
        kind: 'puzzle',
        x: 0.54,
        y: 0.54,
        walkTo: { x: 0.5, y: 0.78 },
        dialogue: [
          {
            speaker: 'samu',
            mood: 'surprised',
            text: '¡Mira esos dos grabados de la puerta secreta! Parecen idénticos, pero Leo dice que el Sello del Cuervo escondió 4 alteraciones en el grabado de abajo para marcar los puntos débiles de la cerradura.',
          },
        ],
      },
      {
        id: 'm2-lantern',
        label: 'Mirar el Farol Colgante',
        shortLabel: 'Farol',
        kind: 'inspect',
        x: 0.16,
        y: 0.25,
        walkTo: { x: 0.33, y: 0.77 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'thinking',
            text: 'La llama cálida de este farol proyecta sombras alargadas sobre los adoquines. Alguien pasó por este callejón hace poco.',
          },
        ],
      },
      {
        id: 'm2-barrel',
        label: 'Revisar el Barril de Roble',
        shortLabel: 'Barril',
        kind: 'inspect',
        x: 0.77,
        y: 0.74,
        walkTo: { x: 0.65, y: 0.82 },
        dialogue: [
          {
            speaker: 'samu',
            mood: 'neutral',
            text: 'Solo hay polvo de carbón y hojas secas junto al barril. ¡El verdadero secreto está en los relieves del portón!',
          },
        ],
      },
    ],
    hiddenCoins: [
      { id: 'c2-a', x: 0.44, y: 0.86 },
      { id: 'c2-b', x: 0.77, y: 0.44 },
    ],
  },
  3: {
    id: 3,
    title: 'La Biblioteca Antigua',
    shortTitle: 'Biblioteca Antigua',
    sceneSubtitle: 'Estanterías altas, escalera de madera y atril',
    mapPin: { x: 0.61, y: 0.3 },
    mapWalkTarget: { x: 0.56, y: 0.44 },
    leoSpawn: { x: 0.24, y: 0.82 },
    speaker: 'leo',
    narrativeText:
      'Hemos hallado un pergamino entre las páginas del atlas. Usa la regla de desplazamiento del Sello: cada letra del mensaje secreto ha avanzado 3 posiciones en el abecedario (por ejemplo, la D es en realidad una A).',
    puzzleTitle: 'El Pergamino Cifrado',
    hint1:
      'Retrocede 3 letras en el abecedario por cada letra: si retrocedes 3 desde la F, llegas a la C.',
    hint2:
      'Es el material gris que queda cuando se apaga el fuego... ¡y da nombre al reloj!',
    bookPage: 76,
    fragmentName: 'Fragmento de la Pluma',
    hotspots: [
      {
        id: 'm3-puzzle',
        label: 'Leer el Pergamino del Atril',
        shortLabel: 'Pergamino del Atril',
        kind: 'puzzle',
        x: 0.72,
        y: 0.53,
        walkTo: { x: 0.6, y: 0.8 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'thinking',
            text: 'Hemos hallado un pergamino entre las páginas del atlas. Usa la regla de desplazamiento del Sello: cada letra del mensaje secreto ha avanzado 3 posiciones en el abecedario (por ejemplo, la D es en realidad una A).',
          },
        ],
      },
      {
        id: 'm3-ladder',
        label: 'Inspeccionar la Escalera de Madera',
        shortLabel: 'Escalera',
        kind: 'inspect',
        x: 0.26,
        y: 0.36,
        walkTo: { x: 0.36, y: 0.79 },
        dialogue: [
          {
            speaker: 'samu',
            mood: 'happy',
            text: '¡Qué alta es esta estantería! Con la escalera corrediza los bibliotecarios alcanzan los tomos de historia más antiguos.',
          },
        ],
      },
      {
        id: 'm3-globe',
        label: 'Girar el Globo Terráqueo',
        shortLabel: 'Globo',
        kind: 'inspect',
        x: 0.86,
        y: 0.74,
        walkTo: { x: 0.74, y: 0.84 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'neutral',
            text: 'Un antiguo globo de latón y pergamino. La costa de Oakhaven aparece señalada con una discreta marca de tinta roja.',
          },
        ],
      },
    ],
    hiddenCoins: [
      { id: 'c3-a', x: 0.46, y: 0.45 },
      { id: 'c3-b', x: 0.91, y: 0.48 },
    ],
  },
  4: {
    id: 4,
    title: 'El Taller del Relojero',
    shortTitle: 'Taller del Relojero',
    sceneSubtitle: 'Mesa de engranajes, relojes de cuco y caja fuerte',
    mapPin: { x: 0.82, y: 0.27 },
    mapWalkTarget: { x: 0.73, y: 0.42 },
    leoSpawn: { x: 0.26, y: 0.82 },
    speaker: 'samu',
    narrativeText:
      "La caja fuerte del maestro relojero tiene un candado de 4 cifras y una nota pegada: 'La primera cifra es la mitad de la segunda. La segunda es el doble de cuatro. La tercera es el número más pequeño mayor que cero. La cuarta es igual a la primera'.",
    puzzleTitle: 'El Candado del Maestro',
    hint1:
      'Empieza por la segunda pista: el doble de 4 es 8. Si la primera es su mitad, ya tienes las dos primeras.',
    hint2:
      'Las dos primeras cifras son 4 y 8. El número entero más pequeño mayor que cero es el 1.',
    bookPage: 104,
    fragmentName: 'Fragmento del Engranaje',
    hotspots: [
      {
        id: 'm4-puzzle',
        label: 'Abrir la Caja Fuerte',
        shortLabel: 'Caja Fuerte',
        kind: 'puzzle',
        x: 0.82,
        y: 0.63,
        walkTo: { x: 0.68, y: 0.81 },
        dialogue: [
          {
            speaker: 'samu',
            mood: 'thinking',
            text: 'La caja fuerte del maestro relojero tiene un candado de 4 cifras y una nota pegada: "La primera cifra es la mitad de la segunda. La segunda es el doble de cuatro. La tercera es el número más pequeño mayor que cero. La cuarta es igual a la primera".',
          },
        ],
      },
      {
        id: 'm4-clocks',
        label: 'Escuchar los Relojes de Cuco',
        shortLabel: 'Relojes',
        kind: 'inspect',
        x: 0.6,
        y: 0.33,
        walkTo: { x: 0.55, y: 0.78 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'happy',
            text: '¡Tic-tac, tic-tac! Cada péndulo oscila con precisión matemática. El maestro relojero amaba los acertijos numéricos.',
          },
        ],
      },
      {
        id: 'm4-bench',
        label: 'Revisar la Mesa de Engranajes',
        shortLabel: 'Mesa',
        kind: 'inspect',
        x: 0.43,
        y: 0.5,
        walkTo: { x: 0.42, y: 0.8 },
        dialogue: [
          {
            speaker: 'samu',
            mood: 'neutral',
            text: 'Aquí hay muelles, lupas y ruedas dentadas de latón... pero la llave de la torre está dentro de esa caja fuerte.',
          },
        ],
      },
    ],
    hiddenCoins: [
      { id: 'c4-a', x: 0.47, y: 0.72 },
      { id: 'c4-b', x: 0.9, y: 0.34 },
    ],
  },
  5: {
    id: 5,
    title: 'La Fuente de los Susurros',
    shortTitle: 'Fuente de los Susurros',
    sceneSubtitle: 'Patio interior con fuente de mármol y arcos',
    mapPin: { x: 0.5, y: 0.57 },
    mapWalkTarget: { x: 0.48, y: 0.66 },
    leoSpawn: { x: 0.25, y: 0.83 },
    speaker: 'leo',
    narrativeText:
      "Para que el agua de la fuente revele el pasadizo, debemos responder a la adivinanza tallada en el mármol: 'Hablo sin tener boca y oigo sin tener oídos. No tengo cuerpo, pero cobro vida con el viento de Oakhaven. ¿Qué soy?'",
    puzzleTitle: 'La Adivinanza del Mármol',
    hint1:
      'Piensa en lo que ocurre cuando gritas dentro de una cueva o frente a una montaña...',
    hint2:
      'No se puede ver ni tocar, pero repite tus palabras cuando el aire viaja.',
    bookPage: 128,
    fragmentName: 'Fragmento del Manantial',
    hotspots: [
      {
        id: 'm5-puzzle',
        label: 'Descifrar la Inscripción de la Fuente',
        shortLabel: 'Fuente de Mármol',
        kind: 'puzzle',
        x: 0.64,
        y: 0.52,
        walkTo: { x: 0.56, y: 0.79 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'thinking',
            text: 'Para que el agua de la fuente revele el pasadizo, debemos responder a la adivinanza tallada en el mármol: "Hablo sin tener boca y oigo sin tener oídos. No tengo cuerpo, pero cobro vida con el viento de Oakhaven. ¿Qué soy?"',
          },
        ],
      },
      {
        id: 'm5-arches',
        label: 'Contemplar los Arcos con Hiedra',
        shortLabel: 'Arcos',
        kind: 'inspect',
        x: 0.14,
        y: 0.42,
        walkTo: { x: 0.26, y: 0.8 },
        dialogue: [
          {
            speaker: 'samu',
            mood: 'surprised',
            text: '¡Escucha, Leo! Cuando hablas cerca de estos arcos de piedra, tu voz rebota suavemente por todo el patio.',
          },
        ],
      },
      {
        id: 'm5-vines',
        label: 'Tocar las Enredaderas Antiguas',
        shortLabel: 'Hiedra',
        kind: 'inspect',
        x: 0.38,
        y: 0.36,
        walkTo: { x: 0.38, y: 0.78 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'neutral',
            text: 'Este claustro ha permanecido oculto tras la vegetación durante décadas. La respuesta está grabada justo en el pilón central.',
          },
        ],
      },
    ],
    hiddenCoins: [
      { id: 'c5-a', x: 0.44, y: 0.85 },
      { id: 'c5-b', x: 0.86, y: 0.78 },
    ],
  },
  6: {
    id: 6,
    title: 'La Torre de Ceniciento',
    shortTitle: 'Torre de Ceniciento',
    sceneSubtitle: 'Cámara superior con ventanal y altar del Sello',
    mapPin: { x: 0.72, y: 0.65 },
    mapWalkTarget: { x: 0.62, y: 0.7 },
    leoSpawn: { x: 0.25, y: 0.81 },
    speaker: 'leo',
    narrativeText:
      '¡Lo tenemos, Samu! El mecanismo central del Reloj de Ceniciento pide colocar los 4 emblemas de El Sello del Cuervo Plateado en el orden cronológico de nuestra investigación: primero con lo que se escribe la historia, segundo lo que abre las puertas, tercero lo que mide el destino y cuarto el guardián de Oakhaven.',
    puzzleTitle: 'El Altar del Sello Plateado',
    hint1:
      'Lee despacio las pistas de Leo: empiezas con la pluma de escribir y terminas con el animal símbolo de la sociedad secreta.',
    hint2:
      'El orden es: Pluma, luego Llave, después Reloj y por último el Cuervo.',
    bookPage: 154,
    fragmentName: 'Sello del Cuervo Plateado',
    hotspots: [
      {
        id: 'm6-puzzle',
        label: 'Activar el Altar del Sello',
        shortLabel: 'Altar del Sello',
        kind: 'puzzle',
        x: 0.56,
        y: 0.55,
        walkTo: { x: 0.45, y: 0.8 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'happy',
            text: '¡Lo tenemos, Samu! El mecanismo central del Reloj de Ceniciento pide colocar los 4 emblemas de El Sello del Cuervo Plateado en el orden cronológico de nuestra investigación: primero con lo que se escribe la historia, segundo lo que abre las puertas, tercero lo que mide el destino y cuarto el guardián de Oakhaven.',
          },
        ],
      },
      {
        id: 'm6-gears',
        label: 'Observar los Engranajes Gigantes',
        shortLabel: 'Engranajes',
        kind: 'inspect',
        x: 0.16,
        y: 0.38,
        walkTo: { x: 0.27, y: 0.79 },
        dialogue: [
          {
            speaker: 'samu',
            mood: 'surprised',
            text: '¡Guau! Ruedas de latón enormes moviendo toda la torre. Solo falta alinear el altar central para completar el mecanismo.',
          },
        ],
      },
      {
        id: 'm6-window',
        label: 'Mirar por el Ventanal Circular',
        shortLabel: 'Ventanal',
        kind: 'inspect',
        x: 0.62,
        y: 0.29,
        walkTo: { x: 0.55, y: 0.77 },
        dialogue: [
          {
            speaker: 'leo',
            mood: 'neutral',
            text: 'Desde aquí arriba se divisa todo Oakhaven. Cada enigma que resolvimos nos ha traído hasta este instante.',
          },
        ],
      },
    ],
    hiddenCoins: [
      { id: 'c6-a', x: 0.41, y: 0.54 },
      { id: 'c6-b', x: 0.85, y: 0.77 },
    ],
  },
};

export const MISSION_ORDER: MissionId[] = [1, 2, 3, 4, 5, 6];

export const MAP_HIDDEN_COINS = [
  { id: 'cmap-1', x: 0.38, y: 0.65 },
  { id: 'cmap-2', x: 0.55, y: 0.38 },
];

export const MAP_DEFAULT_LEO_POS = { x: 0.34, y: 0.74 };
