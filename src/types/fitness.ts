export type Level = 'principiante' | 'intermedio' | 'avanzado';

export type Goal = 'tonificar' | 'fuerza' | 'perder_grasa';

export type SessionMinutes = 30 | 45 | 60;

export type FocusZone =
  | 'ninguna'
  | 'pecho'
  | 'espalda'
  | 'piernas_gluteos'
  | 'hombros'
  | 'brazos'
  | 'abdomen';

export type InjuryKey =
  | 'ninguna'
  | 'hombros'
  | 'espalda_baja'
  | 'rodillas'
  | 'munecas'
  | 'otra';

export type WheelExperience = 'ninguna' | 'algo' | 'bastante';

export type MuscleId =
  | 'pecho'
  | 'hombros'
  | 'deltoides_post'
  | 'biceps'
  | 'triceps'
  | 'antebrazos'
  | 'abdomen'
  | 'oblicuos'
  | 'espalda'
  | 'trapecio'
  | 'espalda_baja'
  | 'gluteos'
  | 'cuadriceps'
  | 'isquios'
  | 'pantorrillas';

export type EquipmentType = 'mancuernas' | 'peso_corporal' | 'rueda' | 'pared';

export type ExerciseGroup =
  | 'pecho_press'
  | 'pecho_apertura'
  | 'pecho_empuje'
  | 'triceps_ext'
  | 'triceps_empuje'
  | 'pierna_sentadilla'
  | 'pierna_zancada'
  | 'pierna_empuje_cadera'
  | 'pierna_bisagra'
  | 'pierna_gemelo'
  | 'espalda_remo'
  | 'espalda_remo_alto'
  | 'espalda_pullover'
  | 'biceps_curl'
  | 'biceps_martillo'
  | 'hombro_press'
  | 'hombro_lateral'
  | 'hombro_posterior'
  | 'abs_rueda'
  | 'abs_antiext'
  | 'abs_flexion'
  | 'abs_oblicuos';

export type RirLevel = 'easy' | 'ideal' | 'failure';

export type InjurySeverity = 'leve' | 'aguda';

export type ReadinessLevel = 'bien' | 'cansado' | 'molestia';

export interface ReadinessCheck {
  date: string; // YYYY-MM-DD
  level: ReadinessLevel;
}

export interface ExerciseDefinition {
  id: string;
  name: string;
  swapGroup: ExerciseGroup;
  equipment: EquipmentType;
  primaryMuscles: MuscleId[];
  secondaryMuscles: MuscleId[];
  jointLoads: Exclude<InjuryKey, 'ninguna' | 'otra'>[];
  minLevel: Level;
  wheelLevel?: WheelExperience;
  unit: 'reps' | 'seg';
  isWeighted: boolean;
  isUnilateral?: boolean;
  technique: string[];
  commonErrors: string[];
  breathingCue: string;
  progressionToId?: string;
  baseWeight: Record<Level, number>;
  repOffset?: number;
  defaultTempo?: string;
}

export interface TimedMove {
  name: string;
  durationSec: number;
  cue: string;
  demoId?: string;
  steps?: string[];
  breathingCue?: string;
  tip?: string;
  isPerSide?: boolean;
}

export interface PlannedExercise {
  slotId: string;
  exerciseId: string;
  sets: number;
  targetMin: number;
  targetMax: number;
  unit: 'reps' | 'seg';
  restSec: number;
  suggestedWeight: number;
  tempo: string;
  isPriority?: boolean;
  isCoreBonus?: boolean;
}

export interface WorkoutDay {
  dayNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  focusLabel: string;
  hasRopeRule: boolean;
  ropeMinutes: number;
  ropeOmittedReason: string | null;
  warmup: TimedMove[];
  exercises: PlannedExercise[];
  stretches: TimedMove[];
  estimatedMinutes: number;
}

export interface UserProfile {
  level: Level;
  goal: Goal;
  sessionMinutes: SessionMinutes;
  focusZone: FocusZone;
  injuries: InjuryKey[];
  injurySeverity?: InjurySeverity;
  otherInjuryNote: string;
  omitRopeForOther: boolean;
  wheelExperience: WheelExperience;
  startDate: string; // YYYY-MM-DD
  updatedAt: string;
}

export interface WorkoutPlan {
  createdAt: string;
  safetyNotes: string[];
  days: WorkoutDay[];
}

export interface SetRecord {
  weight: number;
  reps: number;
  done: boolean;
  rir?: RirLevel;
}

export interface ExerciseLogEntry {
  id: string;
  date: string;
  dayNumber: 1 | 2 | 3 | 4 | 5;
  exerciseId: string;
  exerciseName: string;
  unit: 'reps' | 'seg';
  isWeighted: boolean;
  sets: SetRecord[];
  maxWeight: number;
  totalVolume: number;
  totalReps: number;
  targetMin: number;
  targetMax: number;
  deloadSession?: boolean;
}

export interface ActiveDraftSession {
  dayNumber: 1 | 2 | 3 | 4 | 5;
  stepIndex: number;
  startedAt: string;
  setsBySlot: Record<string, SetRecord[]>;
  skippedSlotIds?: string[];
  readiness?: ReadinessLevel;
  deloadSession?: boolean;
}

export interface AppSettings {
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  deloadMode: boolean;
}

export interface WeeklyState {
  completedDays: number[];
  completedWeeks: number;
  lastResetAt: string;
}

export interface AppState {
  profile: UserProfile | null;
  plan: WorkoutPlan | null;
  weekly: WeeklyState;
  history: ExerciseLogEntry[];
  draft: ActiveDraftSession | null;
  settings: AppSettings;
  startDate: string; // YYYY-MM-DD
  readiness: ReadinessCheck | null;
}

export interface ProgressionAdvice {
  kind: 'up_weight' | 'up_reps' | 'keep' | 'first_time' | 'harder_variant';
  headline: string;
  detail: string;
  suggestedSwapId?: string;
}

export interface WeeklyMuscleVolume {
  groupId: 'pecho' | 'espalda' | 'piernas' | 'gluteos' | 'hombros' | 'brazos' | 'abdomen';
  label: string;
  sets: number;
  targetMin: number;
  targetMax: number;
}

export type AppView = 'plan' | 'workout' | 'progress' | 'settings';
