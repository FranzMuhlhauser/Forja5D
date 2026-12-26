import { EXERCISES, getExerciseById } from '../data/exercises';
import { buildGuidedStretches, buildGuidedWarmup } from '../data/guidedMoves';
import type {
  ExerciseDefinition,
  ExerciseGroup,
  ExerciseLogEntry,
  FocusZone,
  Goal,
  InjuryKey,
  Level,
  PlannedExercise,
  ProgressionAdvice,
  SessionMinutes,
  TimedMove,
  UserProfile,
  WeeklyMuscleVolume,
  WorkoutDay,
  WorkoutPlan,
} from '../types/fitness';

const LEVEL_RANK: Record<Level, number> = {
  principiante: 0,
  intermedio: 1,
  avanzado: 2,
};

const WHEEL_RANK = {
  ninguna: 0,
  algo: 1,
  bastante: 2,
};

const ROPE_SENSITIVE_INJURIES: InjuryKey[] = ['rodillas', 'espalda_baja', 'munecas', 'hombros'];

const INJURY_NAME_MAP: Record<Exclude<InjuryKey, 'ninguna'>, string> = {
  hombros: 'hombros',
  espalda_baja: 'espalda baja',
  rodillas: 'rodillas',
  munecas: 'muñecas',
  otra: 'tu zona indicada',
};

export function getActiveInjuries(profile: UserProfile): Exclude<InjuryKey, 'ninguna' | 'otra'>[] {
  return profile.injuries.filter(
    (k): k is Exclude<InjuryKey, 'ninguna' | 'otra'> => k !== 'ninguna' && k !== 'otra'
  );
}

export function isExerciseSafe(ex: ExerciseDefinition, profile: UserProfile): boolean {
  const active = getActiveInjuries(profile);
  if (ex.jointLoads.some((joint) => active.includes(joint))) {
    return false;
  }
  if (ex.equipment === 'rueda') {
    if (profile.wheelExperience === 'ninguna') return false;
    if (ex.wheelLevel && WHEEL_RANK[ex.wheelLevel] > WHEEL_RANK[profile.wheelExperience]) {
      return false;
    }
  }
  return true;
}

export function getSwapCandidates(
  currentExerciseId: string,
  profile: UserProfile,
  alreadyInDayIds: string[]
): ExerciseDefinition[] {
  const current = getExerciseById(currentExerciseId);
  const safeSameGroup = EXERCISES.filter(
    (ex) =>
      ex.id !== current.id &&
      ex.swapGroup === current.swapGroup &&
      isExerciseSafe(ex, profile)
  );
  if (safeSameGroup.length > 0) {
    return safeSameGroup.sort(
      (a, b) => Number(alreadyInDayIds.includes(a.id)) - Number(alreadyInDayIds.includes(b.id))
    );
  }
  // Fallback: safe exercises sharing a primary muscle
  return EXERCISES.filter(
    (ex) =>
      ex.id !== current.id &&
      isExerciseSafe(ex, profile) &&
      ex.primaryMuscles.some((m) => current.primaryMuscles.includes(m))
  );
}

function getGoalPrescription(goal: Goal, level: Level, unit: 'reps' | 'seg') {
  if (unit === 'seg') {
    const base =
      level === 'principiante'
        ? { min: 25, max: 35 }
        : level === 'intermedio'
          ? { min: 35, max: 50 }
          : { min: 45, max: 60 };
    const restSec = goal === 'perder_grasa' ? 35 : goal === 'fuerza' ? 60 : 45;
    return { targetMin: base.min, targetMax: base.max, restSec };
  }

  if (goal === 'fuerza') {
    return {
      targetMin: level === 'principiante' ? 8 : 6,
      targetMax: level === 'principiante' ? 10 : 10,
      restSec: level === 'avanzado' ? 90 : 75,
    };
  }
  if (goal === 'perder_grasa') {
    return {
      targetMin: 12,
      targetMax: 16,
      restSec: level === 'avanzado' ? 35 : 45,
    };
  }
  return {
    targetMin: 10,
    targetMax: 14,
    restSec: level === 'avanzado' ? 50 : 60,
  };
}

function computeWeight(ex: ExerciseDefinition, level: Level, goal: Goal): number {
  if (!ex.isWeighted) return 0;
  let w = ex.baseWeight[level];
  if (goal === 'fuerza') w += 1;
  if (goal === 'perder_grasa') w = Math.max(2, w - 1);
  return Math.min(10, Math.max(0, Math.round(w * 2) / 2));
}

function pickBestForGroup(
  group: ExerciseGroup,
  preferredIds: string[],
  profile: UserProfile,
  excludeIds: Set<string>
): ExerciseDefinition | null {
  const rank = LEVEL_RANK[profile.level];
  const preferredPool = preferredIds
    .map((id) => EXERCISES.find((e) => e.id === id))
    .filter((e): e is ExerciseDefinition => Boolean(e))
    .filter((e) => !excludeIds.has(e.id) && isExerciseSafe(e, profile) && LEVEL_RANK[e.minLevel] <= rank);

  if (preferredPool.length > 0) return preferredPool[0];

  const groupPool = EXERCISES.filter(
    (e) => e.swapGroup === group && !excludeIds.has(e.id) && isExerciseSafe(e, profile)
  ).sort((a, b) => Math.abs(LEVEL_RANK[a.minLevel] - rank) - Math.abs(LEVEL_RANK[b.minLevel] - rank));

  if (groupPool.length > 0) return groupPool[0];

  // Wider muscle-based fallback if every exercise in group was filtered by injury
  const template = EXERCISES.find((e) => e.swapGroup === group);
  if (!template) return null;
  const fallbackPool = EXERCISES.filter(
    (e) =>
      !excludeIds.has(e.id) &&
      isExerciseSafe(e, profile) &&
      e.primaryMuscles.some((m) => template.primaryMuscles.includes(m))
  );
  return fallbackPool[0] ?? null;
}

function estimateExerciseSeconds(ex: PlannedExercise): number {
  const workSec = ex.unit === 'seg' ? Math.round((ex.targetMin + ex.targetMax) / 2) : 36;
  return ex.sets * workSec + Math.max(0, ex.sets - 1) * ex.restSec + 25;
}

export const MIN_GUIDED_BLOCK_SECONDS = 360; // 6 minutos mínimos sin pausas

function getWarmup(dayNumber: 1 | 2 | 3 | 4 | 5, sessionMinutes: SessionMinutes, profile: UserProfile): TimedMove[] {
  const perMoveSec = sessionMinutes === 60 ? 70 : 60;
  return buildGuidedWarmup(dayNumber, profile, perMoveSec);
}

function getStretches(
  dayNumber: 1 | 2 | 3 | 4 | 5,
  sessionMinutes: SessionMinutes,
  profile: UserProfile
): TimedMove[] {
  const perMoveSec = sessionMinutes === 60 ? 70 : 60;
  return buildGuidedStretches(dayNumber, profile, perMoveSec);
}

export function ensureMinGuidedBlocks(day: WorkoutDay, profile: UserProfile | null): WorkoutDay {
  const warmupTotal = day.warmup.reduce((sum, m) => sum + m.durationSec, 0);
  const stretchTotal = day.stretches.reduce((sum, m) => sum + m.durationSec, 0);
  const warmupHasGuides = day.warmup.every((m) => Array.isArray(m.steps) && m.steps.length > 0 && Boolean(m.demoId));
  const stretchHasGuides = day.stretches.every((m) => Array.isArray(m.steps) && m.steps.length > 0 && Boolean(m.demoId));
  const perMoveSec = profile?.sessionMinutes === 60 ? 70 : 60;

  const nextWarmup =
    warmupTotal >= MIN_GUIDED_BLOCK_SECONDS && warmupHasGuides
      ? day.warmup
      : buildGuidedWarmup(day.dayNumber, profile, perMoveSec);
  const nextStretches =
    stretchTotal >= MIN_GUIDED_BLOCK_SECONDS && stretchHasGuides
      ? day.stretches
      : buildGuidedStretches(day.dayNumber, profile, perMoveSec);

  if (nextWarmup === day.warmup && nextStretches === day.stretches) {
    return day;
  }

  return {
    ...day,
    warmup: nextWarmup,
    stretches: nextStretches,
  };
}

function getRopeStatus(
  dayNumber: 1 | 2 | 3 | 4 | 5,
  profile: UserProfile
): { hasRopeRule: boolean; ropeMinutes: number; ropeOmittedReason: string | null } {
  const isRopeDay = dayNumber === 1 || dayNumber === 3 || dayNumber === 5;
  if (!isRopeDay) {
    return { hasRopeRule: false, ropeMinutes: 0, ropeOmittedReason: null };
  }

  const blocking = profile.injuries.filter((k) => ROPE_SENSITIVE_INJURIES.includes(k));
  if (blocking.length > 0) {
    const names = blocking.map((k) => INJURY_NAME_MAP[k as Exclude<InjuryKey, 'ninguna'>]).join(', ');
    return {
      hasRopeRule: true,
      ropeMinutes: 0,
      ropeOmittedReason: `Cuerda omitida para cuidar tus ${names}. Consulta a un profesional antes de retomar saltos.`,
    };
  }

  if (profile.injuries.includes('otra') && profile.omitRopeForOther) {
    return {
      hasRopeRule: true,
      ropeMinutes: 0,
      ropeOmittedReason: 'Cuerda omitida según tu indicación de otra molestia. Consulta a un profesional para evaluar impacto.',
    };
  }

  return {
    hasRopeRule: true,
    ropeMinutes: 10,
    ropeOmittedReason: null,
  };
}

interface DayBlueprintSlot {
  group: ExerciseGroup;
  preferred: string[];
  priorityZone?: FocusZone;
  isCoreBonus?: boolean;
  optional?: boolean;
}

const DAY_META: Record<1 | 2 | 3 | 4 | 5, { title: string; focusLabel: string; slots: DayBlueprintSlot[] }> = {
  1: {
    title: 'Pecho y tríceps',
    focusLabel: 'Empuje superior',
    slots: [
      { group: 'pecho_press', preferred: ['floor_press', 'floor_press_neutral', 'squeeze_press_floor'], priorityZone: 'pecho' },
      { group: 'pecho_empuje', preferred: ['pushup_standard', 'pushup_neutral_db', 'pushup_knees', 'pushup_wall'], priorityZone: 'pecho' },
      { group: 'triceps_ext', preferred: ['floor_skull_crusher', 'tate_press_floor', 'overhead_triceps_ext'], priorityZone: 'brazos' },
      { group: 'pecho_apertura', preferred: ['floor_fly', 'svend_press_standing'], priorityZone: 'pecho', optional: true },
      { group: 'triceps_empuje', preferred: ['close_grip_floor_press', 'triceps_wall_push'], priorityZone: 'brazos', optional: true },
    ],
  },
  2: {
    title: 'Piernas y glúteos',
    focusLabel: 'Tren inferior + abdomen moderado',
    slots: [
      { group: 'pierna_sentadilla', preferred: ['goblet_squat', 'dual_db_squat', 'wall_sit'], priorityZone: 'piernas_gluteos' },
      { group: 'pierna_empuje_cadera', preferred: ['glute_bridge_db', 'single_leg_glute_bridge', 'frog_pump'], priorityZone: 'piernas_gluteos' },
      { group: 'pierna_bisagra', preferred: ['romanian_deadlift', 'hamstring_walkout', 'glute_bridge_march'], priorityZone: 'piernas_gluteos' },
      { group: 'abs_antiext', preferred: ['dead_bug', 'plank_forearm'], priorityZone: 'abdomen', isCoreBonus: true },
      { group: 'pierna_zancada', preferred: ['reverse_lunge', 'split_squat_static'], priorityZone: 'piernas_gluteos', optional: true },
      { group: 'pierna_gemelo', preferred: ['calf_raise_db', 'calf_raise_single'], priorityZone: 'piernas_gluteos', optional: true },
      { group: 'abs_oblicuos', preferred: ['heel_touches', 'suitcase_carry_march'], priorityZone: 'abdomen', isCoreBonus: true, optional: true },
    ],
  },
  3: {
    title: 'Espalda y bíceps',
    focusLabel: 'Tracción superior',
    slots: [
      { group: 'espalda_remo', preferred: ['bent_over_row', 'one_arm_row_supported', 'prone_ytw_back'], priorityZone: 'espalda' },
      { group: 'espalda_pullover', preferred: ['floor_pullover', 'wall_scapula_slide'], priorityZone: 'espalda' },
      { group: 'biceps_curl', preferred: ['biceps_curl_supino', 'biceps_curl_alterno', 'biceps_hammer_curl'], priorityZone: 'brazos' },
      { group: 'espalda_remo_alto', preferred: ['reverse_grip_row', 'floor_prone_pull'], priorityZone: 'espalda', optional: true },
      { group: 'biceps_martillo', preferred: ['biceps_hammer_curl', 'biceps_cross_body_hammer'], priorityZone: 'brazos', optional: true },
    ],
  },
  4: {
    title: 'Hombros y abdomen',
    focusLabel: 'Estabilidad, deltoides y core',
    slots: [
      { group: 'hombro_press', preferred: ['shoulder_press_standing', 'shoulder_press_seated_floor', 'wall_angel_mobility'], priorityZone: 'hombros' },
      { group: 'hombro_lateral', preferred: ['lateral_raise', 'front_raise_neutral', 'shrugs_db'], priorityZone: 'hombros' },
      { group: 'abs_rueda', preferred: ['ab_wheel_full', 'ab_wheel_partial', 'dead_bug'], priorityZone: 'abdomen' },
      { group: 'hombro_posterior', preferred: ['rear_delt_fly', 'band_free_face_pull_floor'], priorityZone: 'hombros', optional: true },
      { group: 'abs_flexion', preferred: ['reverse_crunch', 'crunch_controlled'], priorityZone: 'abdomen', optional: true },
      { group: 'abs_oblicuos', preferred: ['side_plank_knee', 'suitcase_carry_march', 'heel_touches'], priorityZone: 'abdomen', optional: true },
    ],
  },
  5: {
    title: 'Cuerpo completo',
    focusLabel: 'Repaso global + abdomen moderado',
    slots: [
      { group: 'pierna_sentadilla', preferred: ['goblet_squat', 'glute_bridge_db'], priorityZone: 'piernas_gluteos' },
      { group: 'pecho_press', preferred: ['floor_press_neutral', 'squeeze_press_floor', 'pushup_standard'], priorityZone: 'pecho' },
      { group: 'espalda_remo', preferred: ['one_arm_row_supported', 'bent_over_row', 'prone_ytw_back'], priorityZone: 'espalda' },
      { group: 'abs_antiext', preferred: ['dead_bug', 'hollow_hold', 'plank_forearm'], priorityZone: 'abdomen', isCoreBonus: true },
      { group: 'hombro_lateral', preferred: ['lateral_raise', 'shrugs_db', 'band_free_face_pull_floor'], priorityZone: 'hombros', optional: true },
      { group: 'pierna_empuje_cadera', preferred: ['frog_pump', 'glute_bridge_db'], priorityZone: 'piernas_gluteos', optional: true },
      { group: 'biceps_martillo', preferred: ['biceps_cross_body_hammer', 'biceps_hammer_curl'], priorityZone: 'brazos', optional: true },
    ],
  },
};

function buildDay(dayNumber: 1 | 2 | 3 | 4 | 5, profile: UserProfile): WorkoutDay {
  const meta = DAY_META[dayNumber];
  const warmup = getWarmup(dayNumber, profile.sessionMinutes, profile);
  const stretches = getStretches(dayNumber, profile.sessionMinutes, profile);
  const rope = getRopeStatus(dayNumber, profile);

  const fixedSeconds =
    warmup.reduce((s, m) => s + m.durationSec, 0) +
    stretches.reduce((s, m) => s + m.durationSec, 0) +
    rope.ropeMinutes * 60;

  const targetSeconds = profile.sessionMinutes * 60;
  const availableForExercises = Math.max(8 * 60, targetSeconds - fixedSeconds);

  const baseSets =
    profile.sessionMinutes === 30
      ? profile.level === 'principiante'
        ? 2
        : 3
      : profile.sessionMinutes === 45
        ? 3
        : profile.level === 'principiante'
          ? 3
          : 4;

  // Pick exercises respecting injuries, wheel experience, and priority zone
  const usedIds = new Set<string>();
  const built: PlannedExercise[] = [];

  // Prioritize slots matching user focusZone when adding optional exercises
  const requiredSlots = meta.slots.filter((s) => !s.optional);
  const optionalSlots = meta.slots
    .filter((s) => s.optional)
    .sort((a, b) => {
      const aMatch = profile.focusZone !== 'ninguna' && a.priorityZone === profile.focusZone ? 1 : 0;
      const bMatch = profile.focusZone !== 'ninguna' && b.priorityZone === profile.focusZone ? 1 : 0;
      return bMatch - aMatch;
    });

  const orderedSlots = [...requiredSlots, ...optionalSlots];

  // Determine how many exercises fit cleanly inside the time budget
  let runningSec = 0;
  for (const slot of orderedSlots) {
    // If wheel experience is 'ninguna' on day 4 ab_rueda slot, pick safe anti-ext instead
    const resolvedGroup: ExerciseGroup =
      slot.group === 'abs_rueda' && profile.wheelExperience === 'ninguna'
        ? 'abs_antiext'
        : slot.group;

    const ex = pickBestForGroup(resolvedGroup, slot.preferred, profile, usedIds);
    if (!ex) continue;

    const rx = getGoalPrescription(profile.goal, profile.level, ex.unit);
    const isPriority = profile.focusZone !== 'ninguna' && slot.priorityZone === profile.focusZone;

    let sets = baseSets;
    if (slot.isCoreBonus) {
      sets = profile.sessionMinutes === 60 ? 3 : 2;
    } else if (isPriority && sets < 4 && profile.sessionMinutes >= 45) {
      sets = sets + 1;
    }

    const offset = ex.repOffset ?? 0;
    const candidate: PlannedExercise = {
      slotId: `d${dayNumber}_${ex.id}_${built.length}`,
      exerciseId: ex.id,
      sets,
      targetMin: rx.targetMin + (ex.unit === 'reps' ? offset : 0),
      targetMax: rx.targetMax + (ex.unit === 'reps' ? offset : 0),
      unit: ex.unit,
      restSec: slot.isCoreBonus ? Math.min(45, rx.restSec) : rx.restSec,
      suggestedWeight: computeWeight(ex, profile.level, profile.goal),
      tempo: ex.defaultTempo ?? '2-1-2',
      isPriority,
      isCoreBonus: slot.isCoreBonus,
    };

    const exSec = estimateExerciseSeconds(candidate);
    const maxCount = profile.sessionMinutes === 30 ? 4 : profile.sessionMinutes === 45 ? 6 : 7;

    if (built.length >= 3 && (built.length >= maxCount || runningSec + exSec > availableForExercises + 90)) {
      if (slot.optional) continue;
      // For required slot, tighten sets to fit
      if (candidate.sets > 2) {
        candidate.sets = 2;
      }
    }

    if (built.length >= maxCount && slot.optional) continue;

    usedIds.add(ex.id);
    built.push(candidate);
    runningSec += estimateExerciseSeconds(candidate);
  }

  // Fine-tune sets if still noticeably over budget on 30 min sessions
  while (runningSec > availableForExercises + 150) {
    const adjustable = built.filter((b) => b.sets > 2);
    if (adjustable.length === 0) break;
    const target = adjustable[adjustable.length - 1];
    const before = estimateExerciseSeconds(target);
    target.sets -= 1;
    runningSec -= before - estimateExerciseSeconds(target);
  }

  const totalSec = fixedSeconds + runningSec;
  const estimatedMinutes = Math.max(
    profile.sessionMinutes,
    Math.min(profile.sessionMinutes + 8, Math.round(totalSec / 60))
  );

  return {
    dayNumber,
    title: meta.title,
    focusLabel: meta.focusLabel,
    hasRopeRule: rope.hasRopeRule,
    ropeMinutes: rope.ropeMinutes,
    ropeOmittedReason: rope.ropeOmittedReason,
    warmup,
    exercises: built,
    stretches,
    estimatedMinutes,
  };
}

export function generateWorkoutPlan(profile: UserProfile): WorkoutPlan {
  const safetyNotes: string[] = [];
  const hasAnyDiscomfort = profile.injuries.some((k) => k !== 'ninguna');

  if (hasAnyDiscomfort) {
    const labels = profile.injuries
      .filter((k) => k !== 'ninguna')
      .map((k) => {
        if (k === 'otra' && profile.otherInjuryNote.trim()) {
          return `otra (${profile.otherInjuryNote.trim()})`;
        }
        return INJURY_NAME_MAP[k as Exclude<InjuryKey, 'ninguna'>];
      })
      .join(', ');
    if (profile.injurySeverity === 'aguda') {
      safetyNotes.push(
        `Reportaste dolor agudo en ${labels}. Se excluyeron ejercicios con carga directa en esa zona y te recomendamos pausar cualquier movimiento que despierte dolor y consultar a un médico o fisioterapeuta antes de entrenar.`
      );
    } else {
      safetyNotes.push(
        `Se filtraron ejercicios que cargan ${labels} (molestia leve). Si aparece dolor durante una sesión, usa «Omitir hoy» y consulta a un profesional de la salud o fisioterapeuta.`
      );
    }
  }

  if (profile.wheelExperience === 'ninguna') {
    safetyNotes.push(
      'Como indicaste sin experiencia con la rueda abdominal, la reemplazamos por ejercicios de estabilidad de core más seguros para preparar tu espalda.'
    );
  } else if (profile.wheelExperience === 'algo') {
    safetyNotes.push(
      'La rueda abdominal está programada con recorrido parcial y tope controlado desde rodillas.'
    );
  }

  const days: WorkoutDay[] = [1, 2, 3, 4, 5].map((n) =>
    buildDay(n as 1 | 2 | 3 | 4 | 5, profile)
  );

  return {
    createdAt: new Date().toISOString(),
    safetyNotes,
    days,
  };
}

export function getLastLogForExercise(
  history: ExerciseLogEntry[],
  exerciseId: string
): ExerciseLogEntry | null {
  for (let i = history.length - 1; i >= 0; i--) {
    if (history[i].exerciseId === exerciseId) {
      return history[i];
    }
  }
  return null;
}

export function getLogsForExercise(
  history: ExerciseLogEntry[],
  exerciseId: string
): ExerciseLogEntry[] {
  return history.filter((h) => h.exerciseId === exerciseId);
}

export function getProgressionAdvice(
  ex: ExerciseDefinition,
  planned: PlannedExercise,
  history: ExerciseLogEntry[],
  profile?: UserProfile | null
): ProgressionAdvice {
  const last = getLastLogForExercise(history, ex.id);
  if (!last || last.sets.length === 0) {
    return {
      kind: 'first_time',
      headline: 'Primera referencia',
      detail: ex.isWeighted
        ? `Arranca con ${planned.suggestedWeight} kg por mancuerna buscando buena técnica y ${planned.targetMin}–${planned.targetMax} reps.`
        : `Registra tu marca hoy buscando ${planned.targetMin}–${planned.targetMax} ${ex.unit === 'seg' ? 'seg' : 'reps'} con control.`,
    };
  }

  const doneSets = last.sets.filter((s) => s.done);
  if (doneSets.length === 0) {
    return {
      kind: 'keep',
      headline: 'Repite y consolida',
      detail: `Tu sesión previa quedó sin series marcadas. Completa al menos ${planned.sets} series con técnica limpia.`,
    };
  }

  const hitTopAll =
    doneSets.length >= planned.sets &&
    doneSets.every((s) => s.reps >= planned.targetMax);

  const rirEntries = doneSets.filter((s) => Boolean(s.rir));
  const mostlyFailure =
    rirEntries.length > 0 &&
    rirEntries.filter((s) => s.rir === 'failure').length >= Math.ceil(rirEntries.length / 2);
  const mostlyEasy =
    rirEntries.length > 0 &&
    rirEntries.filter((s) => s.rir === 'easy').length >= Math.ceil(rirEntries.length / 2);

  if (hitTopAll && mostlyFailure) {
    return {
      kind: 'keep',
      headline: ex.isWeighted ? `Consolida ${last.maxWeight} kg` : 'Consolida esta marca',
      detail:
        'Llegaste al tope pero al fallo muscular. Repite el mismo peso buscando terminar con 1–2 reps en reserva y técnica limpia antes de subir.',
    };
  }

  if (hitTopAll) {
    if (ex.isWeighted && last.maxWeight < 10) {
      const step = mostlyEasy ? (last.maxWeight < 5 ? 1 : 1.5) : last.maxWeight < 5 ? 0.5 : 1;
      const nextW = Math.min(10, Math.round((last.maxWeight + step) * 2) / 2);
      return {
        kind: 'up_weight',
        headline: `Sube a ${nextW} kg`,
        detail: mostlyEasy
          ? `Completaste el tope de ${planned.targetMax} reps sintiéndote sobrado con ${last.maxWeight} kg.`
          : `Completaste el tope de ${planned.targetMax} reps en todas las series con ${last.maxWeight} kg.`,
      };
    }

    // Check harder variant ladder when already at 10 kg (or bodyweight top reps)
    if (ex.progressionToId) {
      const harder = getExerciseById(ex.progressionToId);
      const safeForUser = !profile || isExerciseSafe(harder, profile);
      if (harder.id !== ex.id && safeForUser) {
        return {
          kind: 'harder_variant',
          headline:
            ex.isWeighted && last.maxWeight >= 10
              ? 'Tope 10 kg · Sube de variante'
              : 'Lista una variante más exigente',
          detail: `Dominaste ${planned.targetMax} ${ex.unit === 'seg' ? 'seg' : 'reps'}${ex.isWeighted ? ` con ${last.maxWeight} kg` : ''}. Puedes pasar a «${harder.name}» o sumar pausa de 2 s y bajada de 4 s.`,
          suggestedSwapId: harder.id,
        };
      }
    }

    return {
      kind: 'up_reps',
      headline: ex.isWeighted && last.maxWeight >= 10 ? 'Ya en el tope de 10 kg' : 'Sube dificultad',
      detail:
        ex.unit === 'seg'
          ? `Aguantaste ${planned.targetMax} s en todas las series. Suma 5 segundos o reduce el descanso 10 s.`
          : ex.isWeighted && last.maxWeight >= 10
            ? 'Alcanzaste 10 kg en el tope de reps. Haz pausa de 2 s en el punto difícil o baja en 4 segundos.'
            : `Dominaste ${planned.targetMax} reps. Añade 2 repeticiones o haz una pausa de 2 segundos en el punto difícil.`,
    };
  }

  const avgReps = Math.round(doneSets.reduce((s, x) => s + x.reps, 0) / doneSets.length);
  if (mostlyEasy && !last.deloadSession) {
    return {
      kind: 'up_reps',
      headline: 'Puedes exigirte un poco más',
      detail: `Marcaste la última sesión como sobrada (promedio ${avgReps} ${ex.unit === 'seg' ? 'seg' : 'reps'}). Prueba sumar 2 ${ex.unit === 'seg' ? 'seg' : 'reps'} por serie.`,
    };
  }

  return {
    kind: 'keep',
    headline: ex.isWeighted ? `Mantén ${last.maxWeight} kg` : 'Mantén el enfoque',
    detail: `La vez pasada promediaste ${avgReps} ${ex.unit === 'seg' ? 'seg' : 'reps'}. Intenta sumar 1–2 ${ex.unit === 'seg' ? 'seg' : 'reps'} en alguna serie antes de subir.`,
  };
}

// ---- Fechas, semana de rutina y descarga (deload) ----
export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidIsoDate(val: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(val);
}

export function formatShortDateEs(isoDate: string): string {
  if (!isValidIsoDate(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function getRoutineWeekNumber(startDate: string): number {
  if (!isValidIsoDate(startDate)) return 1;
  const [y, m, d] = startDate.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  start.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diffDays = Math.floor((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 1;
  return Math.floor(diffDays / 7) + 1;
}

export function isDeloadRecommended(startDate: string): boolean {
  const week = getRoutineWeekNumber(startDate);
  return week >= 5 && week % 5 === 0;
}

export function applyDeloadToExercise(ex: PlannedExercise, active: boolean): PlannedExercise {
  if (!active) return ex;
  const sets = Math.max(2, ex.sets - 1);
  const suggestedWeight =
    ex.suggestedWeight > 0
      ? Math.max(0.5, Math.round(ex.suggestedWeight * 0.8 * 2) / 2)
      : 0;
  return { ...ex, sets, suggestedWeight };
}

export function getEffectiveDay(day: WorkoutDay, deloadActive: boolean): WorkoutDay {
  if (!deloadActive) return day;
  return {
    ...day,
    exercises: day.exercises.map((ex) => applyDeloadToExercise(ex, true)),
    estimatedMinutes: Math.max(20, Math.round(day.estimatedMinutes * 0.82)),
  };
}

// ---- Series efectivas semanales por grupo muscular ----
const MUSCLE_GROUP_MAP: Record<
  WeeklyMuscleVolume['groupId'],
  { label: string; muscles: string[]; targetMin: number; targetMax: number }
> = {
  pecho: { label: 'Pecho', muscles: ['pecho'], targetMin: 8, targetMax: 16 },
  espalda: { label: 'Espalda', muscles: ['espalda', 'trapecio', 'espalda_baja'], targetMin: 8, targetMax: 16 },
  piernas: { label: 'Piernas', muscles: ['cuadriceps', 'isquios', 'pantorrillas'], targetMin: 10, targetMax: 18 },
  gluteos: { label: 'Glúteos', muscles: ['gluteos'], targetMin: 8, targetMax: 16 },
  hombros: { label: 'Hombros', muscles: ['hombros', 'deltoides_post'], targetMin: 8, targetMax: 14 },
  brazos: { label: 'Brazos', muscles: ['biceps', 'triceps', 'antebrazos'], targetMin: 6, targetMax: 14 },
  abdomen: { label: 'Abdomen', muscles: ['abdomen', 'oblicuos'], targetMin: 6, targetMax: 12 },
};

export function getWeeklyMuscleSets(
  history: ExerciseLogEntry[],
  sinceIso?: string
): WeeklyMuscleVolume[] {
  const cutoff = sinceIso
    ? new Date(sinceIso).getTime()
    : Date.now() - 7 * 24 * 60 * 60 * 1000;

  const totals: Record<WeeklyMuscleVolume['groupId'], number> = {
    pecho: 0,
    espalda: 0,
    piernas: 0,
    gluteos: 0,
    hombros: 0,
    brazos: 0,
    abdomen: 0,
  };

  for (const entry of history) {
    const ts = new Date(entry.date).getTime();
    if (Number.isNaN(ts) || ts < cutoff) continue;
    const completedSets = entry.sets.filter((s) => s.done).length;
    if (completedSets === 0) continue;

    const def = getExerciseById(entry.exerciseId);
    const countedGroups = new Set<WeeklyMuscleVolume['groupId']>();

    (Object.keys(MUSCLE_GROUP_MAP) as WeeklyMuscleVolume['groupId'][]).forEach((gid) => {
      const targetMuscles = MUSCLE_GROUP_MAP[gid].muscles;
      if (def.primaryMuscles.some((m) => targetMuscles.includes(m))) {
        totals[gid] += completedSets;
        countedGroups.add(gid);
      }
    });

    (Object.keys(MUSCLE_GROUP_MAP) as WeeklyMuscleVolume['groupId'][]).forEach((gid) => {
      if (countedGroups.has(gid)) return;
      const targetMuscles = MUSCLE_GROUP_MAP[gid].muscles;
      if (def.secondaryMuscles.some((m) => targetMuscles.includes(m))) {
        totals[gid] += completedSets * 0.5;
      }
    });
  }

  return (Object.keys(MUSCLE_GROUP_MAP) as WeeklyMuscleVolume['groupId'][]).map((gid) => ({
    groupId: gid,
    label: MUSCLE_GROUP_MAP[gid].label,
    sets: Math.round(totals[gid] * 10) / 10,
    targetMin: MUSCLE_GROUP_MAP[gid].targetMin,
    targetMax: MUSCLE_GROUP_MAP[gid].targetMax,
  }));
}

export const WEEKLY_SCHEDULE_RECOMMENDATION = [
  { label: 'Lun', day: 'Día 1', isRest: false },
  { label: 'Mar', day: 'Día 2', isRest: false },
  { label: 'Mié', day: 'Día 3', isRest: false },
  { label: 'Jue', day: 'Descanso', isRest: true },
  { label: 'Vie', day: 'Día 4', isRest: false },
  { label: 'Sáb', day: 'Día 5', isRest: false },
  { label: 'Dom', day: 'Descanso', isRest: true },
];
