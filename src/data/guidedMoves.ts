import type { TimedMove, UserProfile } from '../types/fitness';

export type GuidedDemoPattern =
  | 'march'
  | 'shoulder_circles'
  | 'scapula_circles'
  | 'thoracic_open'
  | 'wrist_circles'
  | 'hip_hinge'
  | 'core_breath'
  | 'leg_swing'
  | 'bw_squat'
  | 'glute_bridge_soft'
  | 'hip_circles'
  | 'ankle_raise'
  | 'chest_wall_stretch'
  | 'triceps_stretch'
  | 'cross_shoulder_stretch'
  | 'forearm_stretch'
  | 'side_bend_stretch'
  | 'breathing_rest'
  | 'glute_lying_stretch'
  | 'hamstring_lying_stretch'
  | 'quad_stretch'
  | 'hip_flexor_stretch'
  | 'calf_wall_stretch'
  | 'child_pose'
  | 'cat_cow'
  | 'biceps_stretch'
  | 'supine_twist'
  | 'neck_stretch'
  | 'sphinx_stretch'
  | 'wall_full_stretch';

export interface GuidedMoveTemplate {
  demoId: string;
  pattern: GuidedDemoPattern;
  name: string;
  cue: string;
  steps: string[];
  breathingCue: string;
  tip: string;
  isPerSide?: boolean;
}

export const GUIDED_MOVE_LIBRARY: Record<string, GuidedMoveTemplate> = {
  // ---- CALENTAMIENTO ----
  march: {
    demoId: 'march',
    pattern: 'march',
    name: 'Marcha suave en el sitio',
    cue: 'Eleva rodillas y mueve los brazos con ritmo cómodo para subir temperatura.',
    steps: [
      'Párate erguido con abdomen ligeramente firme y hombros relajados.',
      'Alterna rodillas hacia arriba al ritmo de los brazos sin saltar.',
      'Aumenta la amplitud poco a poco durante el minuto.',
    ],
    breathingCue: 'Inhala por la nariz y exhala por la boca con ritmo constante.',
    tip: 'Sin impacto: ideal para despertar articulaciones sin forzar rodillas.',
  },
  shoulder_circles: {
    demoId: 'shoulder_circles',
    pattern: 'shoulder_circles',
    name: 'Círculos amplios de hombros',
    cue: 'Movimientos lentos atrás y adelante lubricando la articulación.',
    steps: [
      'Brazos sueltos a los lados del cuerpo con el cuello relajado.',
      'Haz círculos grandes hacia atrás los primeros 30 s.',
      'Cambia hacia adelante los últimos 30 s sin encoger el cuello.',
    ],
    breathingCue: 'Respiración fluida y profunda sin aguantar el aire.',
    tip: 'Si sientes chasquido o tirón, haz círculos más pequeños.',
  },
  scapula_circles: {
    demoId: 'scapula_circles',
    pattern: 'scapula_circles',
    name: 'Círculos suaves de escápulas',
    cue: 'Desliza homóplatos arriba, atrás y abajo cuidando tus hombros.',
    steps: [
      'Mantén los brazos pegados y relajados junto a las costillas.',
      'Eleva suavemente los hombros, llévalos atrás y bájalos despacio.',
      'Mantén la cabeza neutra sin adelantar la barbilla.',
    ],
    breathingCue: 'Inhala al abrir el pecho, exhala al bajar los hombros.',
    tip: 'Alternativa segura para preparar espalda y pecho sin cargar el hombro.',
  },
  thoracic_open: {
    demoId: 'thoracic_open',
    pattern: 'thoracic_open',
    name: 'Movilidad torácica de pie',
    cue: 'Abre brazos y pecho, luego redondea suave la espalda alta.',
    steps: [
      'Coloca los brazos al frente a la altura del pecho.',
      'Abre ambos brazos hacia los lados juntando ligeramente escápulas.',
      'Regresa al frente redondeando suave la parte alta de la espalda.',
    ],
    breathingCue: 'Inhala al abrir el pecho; exhala al redondear al frente.',
    tip: 'Mueve solo la parte alta del torso sin arquear la espalda baja.',
  },
  wrist_circles: {
    demoId: 'wrist_circles',
    pattern: 'wrist_circles',
    name: 'Activación de muñecas y antebrazos',
    cue: 'Giros lentos y apertura/cierre de dedos sin dolor.',
    steps: [
      'Entrelaza los dedos o extiende ambos brazos al frente.',
      'Realiza círculos suaves en ambos sentidos durante 30 s.',
      'Termina abriendo y cerrando las manos con firmeza los últimos 30 s.',
    ],
    breathingCue: 'Respiración tranquila y constante.',
    tip: 'Prepara las muñecas para sujetar mancuernas y la rueda abdominal.',
  },
  hip_hinge: {
    demoId: 'hip_hinge',
    pattern: 'hip_hinge',
    name: 'Bisagra de cadera sin peso',
    cue: 'Empuja la cadera hacia atrás con la espalda neutra.',
    steps: [
      'Pies al ancho de cadera con rodillas ligeramente flexionadas.',
      'Lleva glúteos hacia atrás inclinando el pecho sin encorvar.',
      'Aprieta glúteos al volver a quedar erguido.',
    ],
    breathingCue: 'Inhala al bajar; exhala al subir y extender cadera.',
    tip: 'Mantén la mirada al suelo a 2 metros para no forzar el cuello.',
  },
  core_breath: {
    demoId: 'core_breath',
    pattern: 'core_breath',
    name: 'Respiración y activación de core',
    cue: 'Activa la faja abdominal antes de cargar peso.',
    steps: [
      'Pon una mano en costillas y otra en el abdomen.',
      'Inhala expandiendo costillas hacia los lados (3 s).',
      'Exhala lento (5 s) hundiendo suavemente el ombligo y tensando glúteos.',
    ],
    breathingCue: 'Inhala 3 s por nariz, exhala 5 s apretando abdomen.',
    tip: 'No encorves la espalda al exhalar; crece hacia el techo.',
  },
  leg_swing: {
    demoId: 'leg_swing',
    pattern: 'leg_swing',
    name: 'Balanceos de pierna controlados',
    cue: 'Apóyate en una pared y balancea al frente y atrás sin rebotes.',
    steps: [
      'Apoya una mano en la pared para estabilizar la pelvis.',
      'Balancea la pierna libre adelante y atrás con control (30 s).',
      'Cambia de lado y repite los últimos 30 s.',
    ],
    breathingCue: 'Respira suave y continuo sin bloquear el abdomen.',
    tip: 'Mantén el torso firme; evita inclinar la espalda baja al ir atrás.',
    isPerSide: true,
  },
  bw_squat: {
    demoId: 'bw_squat',
    pattern: 'bw_squat',
    name: 'Sentadilla lenta sin peso',
    cue: 'Desciende controlado activando cuádriceps y glúteos.',
    steps: [
      'Pies al ancho de hombros con puntas ligeramente hacia afuera.',
      'Baja en 3 segundos llevando rodillas en línea con los pies.',
      'Empuja todo el pie contra el suelo para subir suave.',
    ],
    breathingCue: 'Inhala al bajar; exhala al subir.',
    tip: 'Si se levantan los talones, baja un poco menos o abre más los pies.',
  },
  glute_bridge_soft: {
    demoId: 'glute_bridge_soft',
    pattern: 'glute_bridge_soft',
    name: 'Puente de glúteo suave',
    cue: 'Eleva la cadera sin forzar rodillas para despertar glúteos.',
    steps: [
      'Boca arriba con rodillas flexionadas y pies firmes en el suelo.',
      'Aprieta glúteos y levanta la cadera formando una línea recta.',
      'Sostén 2 segundos arriba y baja vértebra por vértebra.',
    ],
    breathingCue: 'Exhala al subir; inhala al bajar con calma.',
    tip: 'Empuja desde los talones sin hiperextender la zona lumbar.',
  },
  hip_circles: {
    demoId: 'hip_circles',
    pattern: 'hip_circles',
    name: 'Círculos y apertura de cadera',
    cue: 'Eleva la rodilla y abre lateralmente mejorando el rango articular.',
    steps: [
      'Párate erguido (puedes apoyar una mano en pared si lo necesitas).',
      'Dibuja círculos lentos abriendo la cadera hacia afuera.',
      'Alterna pierna derecha e izquierda manteniendo la pelvis estable.',
    ],
    breathingCue: 'Inhala al elevar la rodilla; exhala al abrir hacia afuera.',
    tip: 'Prioriza un movimiento lento y limpio antes que subir muy alto.',
  },
  ankle_raise: {
    demoId: 'ankle_raise',
    pattern: 'ankle_raise',
    name: 'Activación de tobillos y abdomen',
    cue: 'Eleva talones despacio manteniendo el core firme.',
    steps: [
      'Párate con pies paralelos y abdomen suavemente contraído.',
      'Sube sobre la punta de los pies en 2 segundos y pausa 1 segundo.',
      'Baja lento apoyando el talón y balancea suave si lo sientes bien.',
    ],
    breathingCue: 'Exhala al elevarte; inhala al descender talones.',
    tip: 'Ayuda mucho al equilibrio en zancadas, sentadillas y salto de cuerda.',
  },

  // ---- ESTIRAMIENTOS ----
  chest_wall_stretch: {
    demoId: 'chest_wall_stretch',
    pattern: 'chest_wall_stretch',
    name: 'Estiramiento de pecho en pared',
    cue: 'Brazo apoyado, gira suave el torso hasta notar apertura.',
    steps: [
      'Apoya palma y antebrazo en una pared a la altura del hombro.',
      'Da un pequeño paso al frente y gira el torso hacia el lado contrario.',
      'Mantén 30 s respirando hondo y cambia de brazo.',
    ],
    breathingCue: 'Inhala hondo expandiendo el pecho; exhala soltando tensión.',
    tip: 'No encorves el hombro hacia la oreja; déjalo caer abajo.',
    isPerSide: true,
  },
  triceps_stretch: {
    demoId: 'triceps_stretch',
    pattern: 'triceps_stretch',
    name: 'Estiramiento de tríceps suave',
    cue: 'Lleva el codo atrás sin arquear la espalda baja.',
    steps: [
      'Eleva un brazo y flexiona el codo llevando la mano entre homóplatos.',
      'Con la otra mano guía el codo suavemente atrás (sin tirar fuerte).',
      'Sostén 30 s y cambia de brazo.',
    ],
    breathingCue: 'Exhala largo manteniendo el abdomen ligeramente activo.',
    tip: 'Evita sacar las costillas o inclinar la cabeza hacia adelante.',
    isPerSide: true,
  },
  cross_shoulder_stretch: {
    demoId: 'cross_shoulder_stretch',
    pattern: 'cross_shoulder_stretch',
    name: 'Estiramiento cruzado de hombro',
    cue: 'Acerca un brazo al pecho manteniendo el hombro bajo.',
    steps: [
      'Cruza un brazo extendido por delante de tu pecho.',
      'Sujeta por encima o por debajo del codo (nunca directo sobre la articulación).',
      'Sostén 30 s por lado sin encoger el hombro.',
    ],
    breathingCue: 'Respiración lenta para relajar la parte posterior del hombro.',
    tip: 'Si hay molestia aguda en el hombro, reduce la presión al mínimo.',
    isPerSide: true,
  },
  forearm_stretch: {
    demoId: 'forearm_stretch',
    pattern: 'forearm_stretch',
    name: 'Estiramiento de muñecas y antebrazos',
    cue: 'Extiende el brazo y tracciona los dedos con suavidad.',
    steps: [
      'Extiende un brazo al frente con la palma mirando hacia arriba.',
      'Con la otra mano lleva suavemente los dedos hacia abajo (30 s).',
      'Gira la palma hacia abajo y presiona el dorso con suavidad (30 s).',
    ],
    breathingCue: 'Respira calmado liberando tensión en manos y codos.',
    tip: 'Muy útil tras sesiones de empuje, remo o cuerda.',
    isPerSide: true,
  },
  side_bend_stretch: {
    demoId: 'side_bend_stretch',
    pattern: 'side_bend_stretch',
    name: 'Estiramiento lateral de torso',
    cue: 'Inclínate suave a cada lado abriendo costillas y cintura.',
    steps: [
      'Pies firmes al ancho de hombros y un brazo elevado sobre la cabeza.',
      'Inclina el torso hacia el costado opuesto sin girar la cadera.',
      'Mantén 30 s y cambia de lado.',
    ],
    breathingCue: 'Dirige el aire hacia las costillas del lado que estás abriendo.',
    tip: 'Siente el alargamiento en el costado, no compresión lumbar.',
    isPerSide: true,
  },
  breathing_rest: {
    demoId: 'breathing_rest',
    pattern: 'breathing_rest',
    name: 'Respiración de recuperación',
    cue: 'Inhala 4 s, exhala 6 s relajando hombros y mandíbula.',
    steps: [
      'Siéntate o recuéstate boca arriba con rodillas flexionadas.',
      'Coloca las manos sobre el abdomen y cierra los ojos si lo prefieres.',
      'Inhala lento 4 s inflando el abdomen; exhala 6 s vaciando todo.',
    ],
    breathingCue: 'Ritmo 4–6 constante durante todo el minuto.',
    tip: 'Ayuda a bajar pulsaciones y acelerar la recuperación muscular.',
  },
  glute_lying_stretch: {
    demoId: 'glute_lying_stretch',
    pattern: 'glute_lying_stretch',
    name: 'Estiramiento de glúteo acostado',
    cue: 'Cruza un tobillo sobre la rodilla opuesta y acerca suave.',
    steps: [
      'Boca arriba, cruza el tobillo derecho sobre la rodilla izquierda.',
      'Abraza suavemente detrás del muslo izquierdo acercándolo al pecho.',
      'Sostén 30 s respirando hondo y cambia de pierna.',
    ],
    breathingCue: 'En cada exhalación permite que la cadera se relaje un poco más.',
    tip: 'Mantén la cabeza y el sacro apoyados en la colchoneta.',
    isPerSide: true,
  },
  hamstring_lying_stretch: {
    demoId: 'hamstring_lying_stretch',
    pattern: 'hamstring_lying_stretch',
    name: 'Estiramiento de isquios en suelo',
    cue: 'Eleva una pierna sujetando detrás del muslo con calma.',
    steps: [
      'Boca arriba, mantén una pierna flexionada con el pie en el piso.',
      'Extiende la otra hacia arriba sujetando detrás del muslo.',
      'Sostén 30 s sin rebotes y cambia de pierna.',
    ],
    breathingCue: 'Exhala suave buscando alargar la parte trasera del muslo.',
    tip: 'Está bien mantener una ligera flexión de rodilla si sientes mucha tensión.',
    isPerSide: true,
  },
  quad_stretch: {
    demoId: 'quad_stretch',
    pattern: 'quad_stretch',
    name: 'Estiramiento de cuádriceps suave',
    cue: 'Acerca el talón al glúteo manteniendo las rodillas juntas.',
    steps: [
      'Apóyate en una pared (o recuéstate de lado para menos presión).',
      'Toma el empeine y lleva el talón suavemente hacia el glúteo.',
      'Mantén 30 s por pierna con la pelvis neutra.',
    ],
    breathingCue: 'Respiración pausada y constante.',
    tip: 'Si sientes molestia en la rodilla, usa una toalla o no tires tanto.',
    isPerSide: true,
  },
  hip_flexor_stretch: {
    demoId: 'hip_flexor_stretch',
    pattern: 'hip_flexor_stretch',
    name: 'Apertura de flexor de cadera',
    cue: 'Paso largo o rodilla en colchoneta adelantando la pelvis.',
    steps: [
      'Adopta posición de zancada suave (rodilla trasera en colchoneta si es cómodo).',
      'Aprieta ligeramente el glúteo trasero y adelanta la cadera unos centímetros.',
      'Mantén 30 s por lado con el torso erguido.',
    ],
    breathingCue: 'Inhala largo y al exhalar suelta la tensión frontal de la cadera.',
    tip: 'No arquees la zona lumbar; el estiramiento ocurre en el frente del muslo.',
    isPerSide: true,
  },
  calf_wall_stretch: {
    demoId: 'calf_wall_stretch',
    pattern: 'calf_wall_stretch',
    name: 'Estiramiento de gemelos en pared',
    cue: 'Talón trasero pegado al suelo y rodilla extendida.',
    steps: [
      'Apoya ambas manos en la pared a la altura del pecho.',
      'Lleva un pie atrás manteniendo todo el talón apoyado en el piso.',
      'Inclina el peso hacia la pared 30 s y cambia de pie.',
    ],
    breathingCue: 'Exhala largo sin rebotar sobre el tobillo.',
    tip: 'Esencial después de días de piernas o de saltar cuerda.',
    isPerSide: true,
  },
  child_pose: {
    demoId: 'child_pose',
    pattern: 'child_pose',
    name: 'Postura del niño (espalda)',
    cue: 'Lleva glúteos atrás y estira brazos al frente respirando hondo.',
    steps: [
      'Desde cuatro apoyos, lleva la cadera suavemente hacia los talones.',
      'Camina las manos hacia adelante dejando caer el pecho al suelo.',
      'Mantén la postura durante todo el minuto abriendo la espalda.',
    ],
    breathingCue: 'Inhala profundo sintiendo cómo se expande la espalda baja.',
    tip: 'Si molesta la rodilla, coloca un cojín o almohada detrás de las piernas.',
  },
  cat_cow: {
    demoId: 'cat_cow',
    pattern: 'cat_cow',
    name: 'Movilidad gato-vaca suave',
    cue: 'Alterna redondear y extender suavemente toda la columna.',
    steps: [
      'En cuatro apoyos, manos bajo hombros y rodillas bajo caderas.',
      'Redondea la espalda llevando el ombligo adentro y la barbilla al pecho.',
      'Luego abre el pecho mirando ligeramente al frente con ritmo lento.',
    ],
    breathingCue: 'Exhala al redondear; inhala al abrir el pecho.',
    tip: 'Rango cómodo y sin forzar el cuello ni la zona lumbar.',
  },
  biceps_stretch: {
    demoId: 'biceps_stretch',
    pattern: 'biceps_stretch',
    name: 'Estiramiento de bíceps y antebrazo',
    cue: 'Brazo extendido al frente con palma arriba o apoyado en pared.',
    steps: [
      'Extiende el brazo con la palma hacia arriba.',
      'Con la otra mano lleva suave los dedos hacia abajo y atrás.',
      'Mantén 30 s y cambia de lado.',
    ],
    breathingCue: 'Respira profundo soltando tensión de hombros.',
    tip: 'Mantén el codo extendido sin bloquearlo con fuerza.',
    isPerSide: true,
  },
  supine_twist: {
    demoId: 'supine_twist',
    pattern: 'supine_twist',
    name: 'Torsión dorsal acostado',
    cue: 'Deja caer las rodillas juntas hacia un lado con hombros relajados.',
    steps: [
      'Boca arriba con rodillas flexionadas y brazos abiertos en cruz.',
      'Deja caer suavemente ambas rodillas hacia un lado (30 s).',
      'Regresa al centro con calma y repite al lado opuesto (30 s).',
    ],
    breathingCue: 'Inhala al centro; exhala profundo al entrar en la torsión.',
    tip: 'Si tus rodillas no llegan al piso, pon una almohada debajo.',
    isPerSide: true,
  },
  neck_stretch: {
    demoId: 'neck_stretch',
    pattern: 'neck_stretch',
    name: 'Movilidad cervical y trapecio',
    cue: 'Inclina suavemente la oreja hacia cada hombro sin tirar.',
    steps: [
      'De pie o sentado, deja caer ambos hombros lejos de las orejas.',
      'Inclina la oreja derecha hacia el hombro derecho y sostén 30 s.',
      'Cambia suavemente hacia el lado izquierdo los últimos 30 s.',
    ],
    breathingCue: 'Exhala soltando mandíbula y parte alta de la espalda.',
    tip: 'Nunca presiones con fuerza sobre la cabeza; deja actuar la gravedad.',
    isPerSide: true,
  },
  sphinx_stretch: {
    demoId: 'sphinx_stretch',
    pattern: 'sphinx_stretch',
    name: 'Extensión abdominal suave (esfinge)',
    cue: 'Antebrazos apoyados, abre el pecho sin pellizcar la espalda baja.',
    steps: [
      'Recuéstate boca abajo con codos debajo de los hombros.',
      'Empuja suave el suelo alargando el abdomen y abriendo el pecho.',
      'Mantén el cuello largo mirando ligeramente al frente.',
    ],
    breathingCue: 'Inhala suave hacia el pecho; exhala relajando glúteos.',
    tip: 'Si sientes molestia lumbar, baja el torso apoyando más peso en manos.',
  },
  wall_full_stretch: {
    demoId: 'wall_full_stretch',
    pattern: 'wall_full_stretch',
    name: 'Estiramiento global en pared',
    cue: 'Manos apoyadas, lleva la cadera atrás alargando toda la espalda.',
    steps: [
      'Apoya ambas palmas en la pared a la altura de la cadera.',
      'Camina los pies hacia atrás hasta formar una «L» suave con el torso.',
      'Deja caer el pecho respirando largo durante el minuto completo.',
    ],
    breathingCue: 'Inhala profundo y al exhalar alarga la columna.',
    tip: 'Descomprime hombros, espalda alta e isquiotibiales a la vez.',
  },
};

function makeMove(key: string, durationSec: number): TimedMove {
  const tpl = GUIDED_MOVE_LIBRARY[key];
  return {
    name: tpl.name,
    durationSec,
    cue: tpl.cue,
    demoId: tpl.demoId,
    steps: tpl.steps,
    breathingCue: tpl.breathingCue,
    tip: tpl.tip,
    ...(tpl.isPerSide ? { isPerSide: true } : {}),
  };
}

export function buildGuidedWarmup(
  dayNumber: 1 | 2 | 3 | 4 | 5,
  profile: UserProfile | null,
  perMoveSec = 60
): TimedMove[] {
  const dur = Math.max(60, perMoveSec);
  const hasShoulder = Boolean(profile?.injuries.includes('hombros'));
  const hasKnee = Boolean(profile?.injuries.includes('rodillas'));

  if (dayNumber === 1 || dayNumber === 3 || dayNumber === 4) {
    return [
      makeMove('march', dur),
      makeMove(hasShoulder ? 'scapula_circles' : 'shoulder_circles', dur),
      makeMove('thoracic_open', dur),
      makeMove('wrist_circles', dur),
      makeMove('hip_hinge', dur),
      makeMove('core_breath', dur),
    ];
  }

  return [
    makeMove('march', dur),
    makeMove('leg_swing', dur),
    makeMove('hip_hinge', dur),
    makeMove(hasKnee ? 'glute_bridge_soft' : 'bw_squat', dur),
    makeMove('hip_circles', dur),
    makeMove('ankle_raise', dur),
  ];
}

export function buildGuidedStretches(
  dayNumber: 1 | 2 | 3 | 4 | 5,
  profile: UserProfile | null,
  perMoveSec = 60
): TimedMove[] {
  const dur = Math.max(60, perMoveSec);
  const hasKnee = Boolean(profile?.injuries.includes('rodillas'));

  if (dayNumber === 1) {
    return [
      makeMove('chest_wall_stretch', dur),
      makeMove('triceps_stretch', dur),
      makeMove('cross_shoulder_stretch', dur),
      makeMove('forearm_stretch', dur),
      makeMove('side_bend_stretch', dur),
      makeMove('breathing_rest', dur),
    ];
  }
  if (dayNumber === 2) {
    return [
      makeMove('glute_lying_stretch', dur),
      makeMove('hamstring_lying_stretch', dur),
      makeMove(hasKnee ? 'hip_flexor_stretch' : 'quad_stretch', dur),
      makeMove(hasKnee ? 'supine_twist' : 'hip_flexor_stretch', dur),
      makeMove('calf_wall_stretch', dur),
      makeMove('breathing_rest', dur),
    ];
  }
  if (dayNumber === 3) {
    return [
      makeMove('child_pose', dur),
      makeMove('cat_cow', dur),
      makeMove('biceps_stretch', dur),
      makeMove('supine_twist', dur),
      makeMove('neck_stretch', dur),
      makeMove('breathing_rest', dur),
    ];
  }
  if (dayNumber === 4) {
    return [
      makeMove('cross_shoulder_stretch', dur),
      makeMove('chest_wall_stretch', dur),
      makeMove('sphinx_stretch', dur),
      makeMove('side_bend_stretch', dur),
      makeMove('neck_stretch', dur),
      makeMove('breathing_rest', dur),
    ];
  }
  return [
    makeMove('wall_full_stretch', dur),
    makeMove('glute_lying_stretch', dur),
    makeMove('hamstring_lying_stretch', dur),
    makeMove('chest_wall_stretch', dur),
    makeMove('supine_twist', dur),
    makeMove('breathing_rest', dur),
  ];
}

export function resolveGuidedTemplate(move: TimedMove): GuidedMoveTemplate {
  if (move.demoId && GUIDED_MOVE_LIBRARY[move.demoId]) {
    return GUIDED_MOVE_LIBRARY[move.demoId];
  }
  const n = move.name.toLowerCase();
  if (n.includes('marcha')) return GUIDED_MOVE_LIBRARY.march;
  if (n.includes('escápul') || n.includes('escapul')) return GUIDED_MOVE_LIBRARY.scapula_circles;
  if (n.includes('círculos') && n.includes('hombro')) return GUIDED_MOVE_LIBRARY.shoulder_circles;
  if (n.includes('torácic') || n.includes('toracic')) return GUIDED_MOVE_LIBRARY.thoracic_open;
  if (n.includes('muñec') || n.includes('munec') || n.includes('antebraz')) {
    return n.includes('estiramiento')
      ? GUIDED_MOVE_LIBRARY.forearm_stretch
      : GUIDED_MOVE_LIBRARY.wrist_circles;
  }
  if (n.includes('balanceo')) return GUIDED_MOVE_LIBRARY.leg_swing;
  if (n.includes('bisagra')) return GUIDED_MOVE_LIBRARY.hip_hinge;
  if (n.includes('sentadilla')) return GUIDED_MOVE_LIBRARY.bw_squat;
  if (n.includes('puente')) return GUIDED_MOVE_LIBRARY.glute_bridge_soft;
  if (n.includes('cadera') && n.includes('círculo')) return GUIDED_MOVE_LIBRARY.hip_circles;
  if (n.includes('tobillo')) return GUIDED_MOVE_LIBRARY.ankle_raise;
  if (n.includes('core') || (n.includes('respiración') && n.includes('activación'))) {
    return GUIDED_MOVE_LIBRARY.core_breath;
  }
  if (n.includes('pecho')) return GUIDED_MOVE_LIBRARY.chest_wall_stretch;
  if (n.includes('tríceps') || n.includes('triceps')) return GUIDED_MOVE_LIBRARY.triceps_stretch;
  if (n.includes('cruzado') && n.includes('hombro')) return GUIDED_MOVE_LIBRARY.cross_shoulder_stretch;
  if (n.includes('lateral')) return GUIDED_MOVE_LIBRARY.side_bend_stretch;
  if (n.includes('glúteo') || n.includes('gluteo')) return GUIDED_MOVE_LIBRARY.glute_lying_stretch;
  if (n.includes('isquio')) return GUIDED_MOVE_LIBRARY.hamstring_lying_stretch;
  if (n.includes('cuádriceps') || n.includes('cuadriceps')) return GUIDED_MOVE_LIBRARY.quad_stretch;
  if (n.includes('flexor')) return GUIDED_MOVE_LIBRARY.hip_flexor_stretch;
  if (n.includes('gemelo')) return GUIDED_MOVE_LIBRARY.calf_wall_stretch;
  if (n.includes('niño') || n.includes('nino')) return GUIDED_MOVE_LIBRARY.child_pose;
  if (n.includes('gato')) return GUIDED_MOVE_LIBRARY.cat_cow;
  if (n.includes('bíceps') || n.includes('biceps')) return GUIDED_MOVE_LIBRARY.biceps_stretch;
  if (n.includes('torsión') || n.includes('torsion')) return GUIDED_MOVE_LIBRARY.supine_twist;
  if (n.includes('cervical') || n.includes('cuello')) return GUIDED_MOVE_LIBRARY.neck_stretch;
  if (n.includes('esfinge') || n.includes('abdominal')) return GUIDED_MOVE_LIBRARY.sphinx_stretch;
  if (n.includes('global')) return GUIDED_MOVE_LIBRARY.wall_full_stretch;
  return GUIDED_MOVE_LIBRARY.breathing_rest;
}
