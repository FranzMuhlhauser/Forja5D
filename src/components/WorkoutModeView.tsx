import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  ArrowRight,
  Check,
  Eye,
  Flame,
  Minus,
  Music,
  Pause,
  Play,
  Plus,
  SkipForward,
  Timer,
  TrendingUp,
  Wind,
  Wrench,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getExerciseById } from '../data/exercises';
import {
  ensureMinGuidedBlocks,
  getLastLogForExercise,
  getLogsForExercise,
  getProgressionAdvice,
} from '../engine/routineEngine';
import type {
  ActiveDraftSession,
  AppSettings,
  EquipmentType,
  ExerciseDefinition,
  ExerciseLogEntry,
  PlannedExercise,
  ReadinessLevel,
  RirLevel,
  SetRecord,
  TimedMove,
  UserProfile,
  WorkoutDay,
} from '../types/fitness';
import { triggerSoftTap, triggerTimerAlert } from '../utils/alerts';
import { CircularTimer, formatClock } from './CircularTimer';
import { ExerciseDemo } from './ExerciseDemo';
import { GuidedFlowBlock, GuidedMoveDemo } from './GuidedFlowBlock';
import { MuscleMap } from './MuscleMap';
import { ProgressChart } from './ProgressChart';

interface WorkoutModeViewProps {
  day: WorkoutDay;
  profile: UserProfile | null;
  history: ExerciseLogEntry[];
  settings: AppSettings;
  draft: ActiveDraftSession | null;
  readinessLevel: ReadinessLevel | null;
  onUpdateDraft: (draft: ActiveDraftSession) => void;
  onExit: () => void;
  onFinishWorkout: (setsBySlot: Record<string, SetRecord[]>, skippedSlotIds: string[]) => void;
  onOpenSwap: (dayNumber: 1 | 2 | 3 | 4 | 5, slotId: string, exerciseId: string) => void;
  onDirectSwap: (dayNumber: 1 | 2 | 3 | 4 | 5, slotId: string, newExerciseId: string) => void;
  musicPlaying: boolean;
  onOpenMusic: () => void;
  onPhaseChange: (phase: 'warmup' | 'exercise' | 'rope' | 'stretches') => void;
}

type StepItem =
  | { kind: 'warmup'; title: string; moves: TimedMove[] }
  | { kind: 'rope'; title: string; durationSec: number }
  | { kind: 'exercise'; planned: PlannedExercise; exerciseNumber: number; totalExercises: number }
  | { kind: 'stretches'; title: string; moves: TimedMove[] };

type ExerciseTab = 'registrar' | 'tecnica' | 'errores' | 'anterior';

function buildInitialSets(
  planned: PlannedExercise,
  history: ExerciseLogEntry[],
  deloadActive: boolean,
  profile?: UserProfile | null
): SetRecord[] {
  const ex = getExerciseById(planned.exerciseId);
  const last = getLastLogForExercise(history, ex.id);
  const advice = getProgressionAdvice(ex, planned, history, profile);

  let defaultWeight = ex.isWeighted ? planned.suggestedWeight : 0;
  if (ex.isWeighted && last) {
    if (deloadActive) {
      defaultWeight = Math.max(0.5, Math.round(last.maxWeight * 0.8 * 2) / 2);
    } else if (advice.kind === 'up_weight') {
      defaultWeight = Math.min(10, last.maxWeight + (last.maxWeight < 5 ? 0.5 : 1));
    } else {
      defaultWeight = Math.min(10, last.maxWeight);
    }
  }

  return Array.from({ length: planned.sets }, (_, i) => ({
    weight: ex.isWeighted ? defaultWeight : 0,
    reps: last?.sets[i]?.reps ?? planned.targetMin,
    done: false,
  }));
}

const RIR_OPTIONS: { value: RirLevel; label: string }[] = [
  { value: 'easy', label: 'Sobrado' },
  { value: 'ideal', label: 'Justo 1–2' },
  { value: 'failure', label: 'Al fallo' },
];

const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  mancuernas: 'Mancuernas',
  peso_corporal: 'Peso corporal',
  rueda: 'Rueda abdominal',
  pared: 'Pared',
};

interface GearTransitionInfo {
  label: string;
  detail: string;
}

function getGearTransitionInfo(
  prevEx: ExerciseDefinition | null,
  prevWeight: number | null,
  nextEx: ExerciseDefinition,
  nextWeight: number
): GearTransitionInfo | null {
  if (!prevEx) {
    if (nextEx.equipment === 'peso_corporal') return null;
    return {
      label: 'Prepara tu implemento',
      detail:
        nextEx.equipment === 'mancuernas'
          ? `Mancuernas (${nextWeight} kg c/u)`
          : EQUIPMENT_LABELS[nextEx.equipment],
    };
  }
  if (prevEx.equipment !== nextEx.equipment) {
    return {
      label: 'Cambio de implemento',
      detail: `${EQUIPMENT_LABELS[prevEx.equipment]} → ${EQUIPMENT_LABELS[nextEx.equipment]}${
        nextEx.equipment === 'mancuernas' ? ` (${nextWeight} kg c/u)` : ''
      }`,
    };
  }
  if (
    nextEx.equipment === 'mancuernas' &&
    prevWeight !== null &&
    Math.abs(prevWeight - nextWeight) >= 0.5
  ) {
    return {
      label: 'Ajusta el peso',
      detail: `${prevWeight} kg → ${nextWeight} kg c/u`,
    };
  }
  return null;
}

interface RestOverlayState {
  open: boolean;
  mode: 'set_rest' | 'block_transition';
  seconds: number;
  key: number;
  paused: boolean;
  targetStepIndex?: number;
  fromExerciseId?: string;
  fromWeight?: number | null;
  nextSetNumber?: number;
  totalSets?: number;
}

function TransitionCountdown({
  initialSeconds,
  paused,
  label,
  soundEnabled,
  vibrationEnabled,
  resetKey,
  onTogglePause,
  onComplete,
}: {
  initialSeconds: number;
  paused: boolean;
  label: string;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  resetKey: number;
  onTogglePause: () => void;
  onComplete: () => void;
}) {
  const [total, setTotal] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds);
  const doneRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    setTotal(initialSeconds);
    setRemaining(initialSeconds);
    doneRef.current = false;
  }, [initialSeconds, resetKey]);

  useEffect(() => {
    if (paused || remaining <= 0) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          if (!doneRef.current) {
            doneRef.current = true;
            triggerTimerAlert(soundEnabled, vibrationEnabled);
            onCompleteRef.current();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [paused, remaining, soundEnabled, vibrationEnabled]);

  const adjust = (delta: number) => {
    triggerSoftTap(vibrationEnabled);
    doneRef.current = false;
    setRemaining((prev) => {
      const next = Math.max(1, prev + delta);
      setTotal((curr) => Math.max(curr, next));
      return next;
    });
  };

  const progress = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0;
  const dim = 148;
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);
  const ringColor = paused ? '#F5B731' : '#B8F02E';

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative flex items-center justify-center" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="-rotate-90">
          <circle cx={dim / 2} cy={dim / 2} r={radius} fill="none" stroke="#242A32" strokeWidth={8} />
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            fill="none"
            stroke={ringColor}
            strokeWidth={8}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-300 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
          <span className={`text-[10px] font-medium ${paused ? 'text-[#F5B731]' : 'text-[#9AA3AE]'}`}>
            {paused ? 'En pausa' : label}
          </span>
          <span className={`font-mono-nums text-3xl font-bold ${paused ? 'text-[#F5B731]' : 'text-[#F4F6F8]'}`}>
            {formatClock(remaining)}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-2 w-full">
        <button
          type="button"
          onClick={() => adjust(-15)}
          className="min-h-[42px] px-3 rounded-xl bg-[#0E1012] border border-[#2A3038] text-xs font-mono-nums font-semibold text-[#F4F6F8] cursor-pointer whitespace-nowrap"
        >
          -15s
        </button>
        <button
          type="button"
          onClick={onTogglePause}
          className={`flex-1 min-h-[44px] px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition cursor-pointer whitespace-nowrap ${
            paused
              ? 'bg-[#B8F02E] border-[#B8F02E] text-[#0E1012]'
              : 'bg-[#1F242A] border-[#3A424D] text-[#F4F6F8] hover:border-[#F5B731]'
          }`}
        >
          {paused ? (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              Reanudar
            </>
          ) : (
            <>
              <Pause className="w-3.5 h-3.5 fill-current" />
              Pausar
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => adjust(15)}
          className="min-h-[42px] px-3 rounded-xl bg-[#0E1012] border border-[#2A3038] text-xs font-mono-nums font-semibold text-[#F4F6F8] cursor-pointer whitespace-nowrap"
        >
          +15s
        </button>
      </div>
    </div>
  );
}

export function WorkoutModeView({
  day,
  profile,
  history,
  settings,
  draft,
  readinessLevel,
  onUpdateDraft,
  onExit,
  onFinishWorkout,
  onOpenSwap,
  onDirectSwap,
  musicPlaying,
  onOpenMusic,
  onPhaseChange,
}: WorkoutModeViewProps) {
  const normalizedDay = useMemo(
    () => ensureMinGuidedBlocks(day, profile),
    [day, profile]
  );

  const steps = useMemo<StepItem[]>(() => {
    const list: StepItem[] = [
      { kind: 'warmup', title: 'Calentamiento', moves: normalizedDay.warmup },
    ];
    normalizedDay.exercises.forEach((planned, idx) => {
      list.push({
        kind: 'exercise',
        planned,
        exerciseNumber: idx + 1,
        totalExercises: normalizedDay.exercises.length,
      });
    });
    if (normalizedDay.ropeMinutes > 0) {
      list.push({
        kind: 'rope',
        title: 'Mi rutina de cuerda',
        durationSec: normalizedDay.ropeMinutes * 60,
      });
    }
    list.push({ kind: 'stretches', title: 'Estiramientos finales', moves: normalizedDay.stretches });
    return list;
  }, [normalizedDay]);

  const initialStep =
    draft && draft.dayNumber === day.dayNumber
      ? Math.min(draft.stepIndex, steps.length - 1)
      : 0;

  const [stepIndex, setStepIndex] = useState<number>(initialStep);
  const [setsBySlot, setSetsBySlot] = useState<Record<string, SetRecord[]>>(() => {
    if (draft && draft.dayNumber === day.dayNumber) {
      return draft.setsBySlot;
    }
    return {};
  });
  const [skippedSlotIds, setSkippedSlotIds] = useState<string[]>(() => {
    if (draft && draft.dayNumber === day.dayNumber && Array.isArray(draft.skippedSlotIds)) {
      return draft.skippedSlotIds;
    }
    return [];
  });
  const [activeTab, setActiveTab] = useState<ExerciseTab>('registrar');
  const [showDemoInLog, setShowDemoInLog] = useState(false);
  const [autoFlow, setAutoFlow] = useState(true);
  const [autoStartStep, setAutoStartStep] = useState<number | null>(() =>
    initialStep === 0 ? 0 : null
  );
  const finishTimeoutRef = useRef<number | null>(null);
  const [restOverlay, setRestOverlay] = useState<RestOverlayState>({
    open: false,
    mode: 'set_rest',
    seconds: 60,
    key: 0,
    paused: false,
  });

  useEffect(() => {
    return () => {
      if (finishTimeoutRef.current) window.clearTimeout(finishTimeoutRef.current);
    };
  }, []);

  // Mantener borrador sincronizado en localStorage
  useEffect(() => {
    onUpdateDraft({
      dayNumber: day.dayNumber,
      stepIndex,
      startedAt: draft?.dayNumber === day.dayNumber ? draft.startedAt : new Date().toISOString(),
      setsBySlot,
      skippedSlotIds,
      readiness: readinessLevel ?? undefined,
      deloadSession: settings.deloadMode,
    });
  }, [stepIndex, setsBySlot, skippedSlotIds, day.dayNumber, settings.deloadMode, readinessLevel]); // eslint-disable-line react-hooks/exhaustive-deps

  const currentStep = steps[stepIndex] ?? steps[0];

  // Reportar fase actual para que el modo Auto de la música ajuste el ritmo
  useEffect(() => {
    onPhaseChange(currentStep.kind);
  }, [currentStep.kind, onPhaseChange]);

  // Reset de sub-estado al cambiar de paso
  useEffect(() => {
    setActiveTab('registrar');
    setRestOverlay((prev) => ({ ...prev, open: false, paused: false }));
  }, [stepIndex]);

  const getSets = (planned: PlannedExercise): SetRecord[] => {
    const existing = setsBySlot[planned.slotId];
    if (existing && existing.length === planned.sets) return existing;
    return buildInitialSets(planned, history, settings.deloadMode, profile);
  };

  const toggleSkipSlot = (slotId: string) => {
    setSkippedSlotIds((prev) =>
      prev.includes(slotId) ? prev.filter((id) => id !== slotId) : [...prev, slotId]
    );
  };

  const jumpToStep = useCallback(
    (idx: number, shouldAutoStartGuided = false) => {
      const clamped = Math.max(0, Math.min(steps.length - 1, idx));
      setRestOverlay((prev) => ({ ...prev, open: false, paused: false }));
      setAutoStartStep(shouldAutoStartGuided ? clamped : null);
      setStepIndex(clamped);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [steps.length]
  );

  const handleGuidedComplete = useCallback(() => {
    if (!autoFlow) return;
    if (currentStep.kind === 'warmup') {
      const nextIdx = stepIndex + 1;
      if (nextIdx < steps.length) {
        setRestOverlay({
          open: true,
          mode: 'block_transition',
          seconds: 15,
          key: Date.now(),
          paused: false,
          targetStepIndex: nextIdx,
          fromExerciseId: undefined,
          fromWeight: null,
        });
      }
      return;
    }
    if (currentStep.kind === 'stretches') {
      if (finishTimeoutRef.current) window.clearTimeout(finishTimeoutRef.current);
      finishTimeoutRef.current = window.setTimeout(() => {
        onFinishWorkout(setsBySlot, skippedSlotIds);
      }, 1400);
    }
  }, [autoFlow, currentStep.kind, stepIndex, steps.length, onFinishWorkout, setsBySlot, skippedSlotIds]);

  const handleRestComplete = useCallback(() => {
    if (!autoFlow) return;
    if (restOverlay.mode === 'block_transition' && typeof restOverlay.targetStepIndex === 'number') {
      const targetIdx = restOverlay.targetStepIndex;
      const targetStep = steps[targetIdx];
      // La cuerda SIEMPRE entra en pausa para que el usuario haga su rutina aparte
      const startGuided = targetStep?.kind === 'stretches' || targetStep?.kind === 'warmup';
      jumpToStep(targetIdx, startGuided);
      return;
    }
    setRestOverlay((prev) => ({ ...prev, open: false, paused: false }));
  }, [autoFlow, restOverlay.mode, restOverlay.targetStepIndex, steps, jumpToStep]);

  const updateSet = (
    planned: PlannedExercise,
    setIdx: number,
    patch: Partial<SetRecord>
  ) => {
    const current = getSets(planned).map((s, i) => (i === setIdx ? { ...s, ...patch } : s));
    setSetsBySlot((prev) => ({ ...prev, [planned.slotId]: current }));

    if (patch.done === true) {
      triggerSoftTap(settings.vibrationEnabled);
      const ex = getExerciseById(planned.exerciseId);
      const allDone = current.every((s) => s.done);
      const nextStepIdx = stepIndex + 1;

      if (allDone && autoFlow && nextStepIdx < steps.length) {
        const nextStep = steps[nextStepIdx];
        // Si sigue cuerda, entrar con transición corta y dejar la cuerda EN PAUSA
        if (nextStep.kind === 'rope') {
          setRestOverlay({
            open: true,
            mode: 'block_transition',
            seconds: Math.min(planned.restSec, 20),
            key: Date.now(),
            paused: false,
            targetStepIndex: nextStepIdx,
            fromExerciseId: ex.id,
            fromWeight: ex.isWeighted ? current[setIdx]?.weight ?? planned.suggestedWeight : null,
          });
        } else {
          setRestOverlay({
            open: true,
            mode: 'block_transition',
            seconds: planned.restSec,
            key: Date.now(),
            paused: false,
            targetStepIndex: nextStepIdx,
            fromExerciseId: ex.id,
            fromWeight: ex.isWeighted ? current[setIdx]?.weight ?? planned.suggestedWeight : null,
          });
        }
      } else {
        const nextUndoneIdx = current.findIndex((s) => !s.done);
        setRestOverlay({
          open: true,
          mode: 'set_rest',
          seconds: planned.restSec,
          key: Date.now(),
          paused: false,
          nextSetNumber: nextUndoneIdx >= 0 ? nextUndoneIdx + 1 : current.length,
          totalSets: current.length,
        });
      }
    }
  };

  const adjustNumber = (
    planned: PlannedExercise,
    setIdx: number,
    field: 'weight' | 'reps',
    delta: number
  ) => {
    triggerSoftTap(settings.vibrationEnabled);
    const list = getSets(planned);
    const item = list[setIdx];
    const nextVal =
      field === 'weight'
        ? Math.min(10, Math.max(0, Math.round((item.weight + delta) * 2) / 2))
        : Math.max(1, item.reps + delta);
    updateSet(planned, setIdx, { [field]: nextVal });
  };

  const progressPct = ((stepIndex + 1) / steps.length) * 100;

  const goPrev = () => {
    if (finishTimeoutRef.current) window.clearTimeout(finishTimeoutRef.current);
    if (stepIndex === 0) {
      onExit();
      return;
    }
    jumpToStep(stepIndex - 1, false);
  };

  const goNext = () => {
    if (finishTimeoutRef.current) window.clearTimeout(finishTimeoutRef.current);
    if (stepIndex >= steps.length - 1) {
      onFinishWorkout(setsBySlot, skippedSlotIds);
      return;
    }
    const nextStep = steps[stepIndex + 1];
    jumpToStep(stepIndex + 1, autoFlow && nextStep?.kind === 'stretches');
  };

  return (
    <div className="min-h-screen bg-[#0E1012] text-[#F4F6F8] flex flex-col">
      {/* Barra superior compacta de entrenamiento */}
      <header className="sticky top-0 z-30 bg-[#0E1012]/95 backdrop-blur-md border-b border-[#2A3038] pt-safe">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="min-h-[44px] px-2 -ml-2 rounded-xl text-sm font-medium text-[#9AA3AE] hover:text-[#F4F6F8] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Salir
          </button>

          <div className="text-center min-w-0">
            <p className="text-xs font-medium text-[#F4F6F8] truncate">
              Día {day.dayNumber} · {day.title}
            </p>
            <p className="text-[11px] text-[#9AA3AE] tabular-nums">
              Paso {stepIndex + 1} de {steps.length}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerSoftTap(settings.vibrationEnabled);
                onOpenMusic();
              }}
              className={`min-h-[34px] px-2.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition ${
                musicPlaying
                  ? 'bg-[#1C2312] border-[#5D7920] text-[#B8F02E]'
                  : 'bg-[#16191D] border-[#2A3038] text-[#F4F6F8] hover:border-[#3A424D]'
              }`}
              aria-label="Abrir controles de música"
            >
              <Music className="w-3.5 h-3.5 text-[#B8F02E]" />
              <span>{musicPlaying ? 'Sonando' : 'Música'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                triggerSoftTap(settings.vibrationEnabled);
                setAutoFlow((v) => !v);
              }}
              className={`min-h-[34px] px-2.5 rounded-lg border text-[11px] font-semibold cursor-pointer whitespace-nowrap transition ${
                autoFlow
                  ? 'bg-[#1C2312] border-[#5D7920] text-[#B8F02E]'
                  : 'bg-[#16191D] border-[#2A3038] text-[#9AA3AE]'
              }`}
              aria-label="Activar o desactivar modo automático"
            >
              Auto {autoFlow ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
        <div className="h-1 bg-[#1F242A]">
          <div
            className="h-full bg-[#B8F02E] transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Cuerpo principal: 1 paso a la vez */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 py-6 pb-28">
        {/* CALENTAMIENTO / ESTIRAMIENTOS (mínimo 6 min activos + 10 s entre ejercicios) */}
        {(currentStep.kind === 'warmup' || currentStep.kind === 'stretches') && (
          <div key={stepIndex} className="space-y-5 animate-enter">
            <div className="text-center sm:text-left">
              <p className="text-xs text-[#B8F02E] font-medium">
                {currentStep.kind === 'warmup'
                  ? 'Inicio de sesión · 10 s de descanso entre ejercicios'
                  : 'Cierre y recuperación · 10 s de descanso entre ejercicios'}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#F4F6F8] mt-1">
                {currentStep.title}
              </h1>
            </div>

            <GuidedFlowBlock
              moves={currentStep.moves}
              title={currentStep.title}
              soundEnabled={settings.soundEnabled}
              vibrationEnabled={settings.vibrationEnabled}
              autoStart={autoFlow && autoStartStep === stepIndex}
              onBlockComplete={handleGuidedComplete}
            />
          </div>
        )}

        {/* MI RUTINA DE CUERDA (10 MIN · SIEMPRE EN PAUSA) */}
        {currentStep.kind === 'rope' && (
          <div key={stepIndex} className="space-y-5 animate-enter max-w-xl mx-auto text-center">
            <div className="space-y-2">
              <p className="text-xs text-[#F5B731] font-medium inline-flex items-center gap-1.5">
                <Pause className="w-3.5 h-3.5" />
                En pausa para tu rutina aparte · Días 1, 3 y 5
              </p>
              <h1 className="font-display text-5xl font-extrabold text-[#F4F6F8]">
                Mi rutina de cuerda
              </h1>
              <p className="text-sm text-[#9AA3AE] leading-relaxed">
                El modo automático queda en pausa aquí para que hagas tu rutina de cuerda a tu ritmo. Usa el reloj si quieres o continúa directo a los estiramientos al terminar.
              </p>
            </div>

            <div className="rounded-3xl bg-[#16191D] border border-[#F5B731]/50 py-8 px-5 space-y-5">
              <CircularTimer
                initialSeconds={currentStep.durationSec}
                label="Mi rutina de cuerda"
                autoStart={false}
                stepAdjustSeconds={30}
                soundEnabled={settings.soundEnabled}
                vibrationEnabled={settings.vibrationEnabled}
                resetKey={`rope-${day.dayNumber}`}
              />
              <button
                type="button"
                onClick={goNext}
                className="w-full min-h-[50px] px-4 rounded-xl bg-[#B8F02E] text-[#0E1012] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#C8F84E] active:scale-[0.98] transition cursor-pointer"
              >
                Terminé la cuerda · Ir a estiramientos
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* EJERCICIO INDIVIDUAL */}
        {currentStep.kind === 'exercise' && (() => {
          const planned = currentStep.planned;
          const ex = getExerciseById(planned.exerciseId);
          const sets = getSets(planned);
          const last = getLastLogForExercise(history, ex.id);
          const exLogs = getLogsForExercise(history, ex.id);
          const advice = getProgressionAdvice(ex, planned, history, profile);
          const isSkipped = skippedSlotIds.includes(planned.slotId);
          const isFirstExercise = currentStep.exerciseNumber === 1;

          return (
            <div key={`${stepIndex}-${ex.id}`} className="space-y-5 animate-enter">
              {/* Encabezado del ejercicio */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-xs text-[#9AA3AE] tabular-nums">
                    Ejercicio {currentStep.exerciseNumber} de {currentStep.totalExercises}
                    {settings.deloadMode ? ' · Descarga' : ''}
                    {planned.isPriority ? ' · Prioridad' : ''}
                    {planned.isCoreBonus ? ' · Abdomen moderado' : ''}
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-[1.02] text-[#F4F6F8]">
                    {ex.name}
                  </h1>
                  <p className="text-sm text-[#9AA3AE] tabular-nums pt-0.5">
                    {planned.sets} series × {planned.targetMin}–{planned.targetMax}{' '}
                    {planned.unit === 'seg' ? 'seg' : 'reps'} · Descanso {planned.restSec}s · Ritmo {planned.tempo}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      toggleSkipSlot(planned.slotId);
                      if (!isSkipped) {
                        goNext();
                      }
                    }}
                    className={`min-h-[46px] px-3.5 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                      isSkipped
                        ? 'bg-[#261E11] border-[#F5B731] text-[#F5B731]'
                        : 'bg-[#16191D] border-[#2A3038] text-[#9AA3AE] hover:text-[#F4F6F8] hover:border-[#3A424D]'
                    }`}
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    {isSkipped ? 'Reactivar hoy' : 'Omitir hoy'}
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenSwap(day.dayNumber, planned.slotId, ex.id)}
                    className="min-h-[46px] px-4 rounded-xl bg-[#16191D] border border-[#2A3038] text-sm font-medium text-[#F4F6F8] hover:border-[#B8F02E] flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeftRight className="w-4 h-4 text-[#B8F02E]" />
                    Cambiar
                  </button>
                </div>
              </div>

              {isSkipped && (
                <div className="rounded-2xl bg-[#261E11] border border-[#F5B731]/40 px-4 py-3 text-xs text-[#F5B731]">
                  Este ejercicio está omitido solo para la sesión de hoy. Tu plan semanal sigue intacto.
                </div>
              )}

              {/* Serie de activación en el primer ejercicio */}
              {isFirstExercise && !isSkipped && (
                <div className="rounded-2xl bg-[#151B14] border border-[#3F531B] px-4 py-3 flex items-start gap-3">
                  <Flame className="w-4 h-4 text-[#B8F02E] shrink-0 mt-0.5" />
                  <p className="text-xs sm:text-sm text-[#D7DBE0] leading-relaxed">
                    <strong className="text-[#F4F6F8]">Serie de activación:</strong> haz 1 serie previa liviana de{' '}
                    {planned.unit === 'seg' ? '15 seg' : '6–8 reps'}
                    {ex.isWeighted ? ` con ${Math.max(0.5, Math.round(planned.suggestedWeight * 0.5 * 2) / 2)} kg` : ''}{' '}
                    para despertar el músculo antes de contar tus series efectivas.
                  </p>
                </div>
              )}

              {/* Sugerencia de progresión compacta */}
              <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-4 h-4 text-[#B8F02E] shrink-0 mt-0.5" />
                  <div className="text-xs sm:text-sm leading-relaxed">
                    <span className="font-semibold text-[#F4F6F8]">{advice.headline}. </span>
                    <span className="text-[#9AA3AE]">{advice.detail}</span>
                  </div>
                </div>
                {advice.kind === 'harder_variant' && advice.suggestedSwapId && (
                  <button
                    type="button"
                    onClick={() => onDirectSwap(day.dayNumber, planned.slotId, advice.suggestedSwapId!)}
                    className="min-h-[40px] px-3.5 rounded-xl bg-[#B8F02E] text-[#0E1012] text-xs font-bold shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    Subir variante
                  </button>
                )}
              </div>

              {/* Pestañas funcionales */}
              <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#16191D] border border-[#2A3038]">
                {(
                  [
                    ['registrar', 'Series'],
                    ['tecnica', 'Técnica'],
                    ['errores', 'Errores'],
                    ['anterior', 'Anterior'],
                  ] as [ExerciseTab, string][]
                ).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`min-h-[44px] rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
                      activeTab === key
                        ? 'bg-[#B8F02E] text-[#0E1012]'
                        : 'text-[#9AA3AE] hover:text-[#F4F6F8]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Área principal del tab */}
                <div className="lg:col-span-7 space-y-3">
                  {activeTab === 'registrar' && (
                    <div className="space-y-3">
                      {/* Botón rápido para ver la demo sin salir de Series (móvil) */}
                      <button
                        type="button"
                        onClick={() => setShowDemoInLog((v) => !v)}
                        className={`lg:hidden w-full min-h-[44px] px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                          showDemoInLog
                            ? 'bg-[#1C2312] border-[#B8F02E] text-[#B8F02E]'
                            : 'bg-[#16191D] border-[#2A3038] text-[#F4F6F8] hover:border-[#B8F02E]'
                        }`}
                      >
                        <Eye className="w-4 h-4" />
                        {showDemoInLog ? 'Ocultar demostración interactiva' : 'Ver cómo hacer este ejercicio'}
                      </button>

                      {showDemoInLog && (
                        <div className="lg:hidden">
                          <ExerciseDemo exercise={ex} compact />
                        </div>
                      )}

                      {sets.map((s, idx) => (
                        <div
                          key={idx}
                          className={`rounded-2xl border p-4 transition ${
                            s.done
                              ? 'bg-[#171E12] border-[#5D7920]'
                              : 'bg-[#16191D] border-[#2A3038]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="font-mono-nums text-xs font-semibold text-[#9AA3AE]">
                              Serie {idx + 1}
                              {last?.sets[idx] && (
                                <span className="ml-2 text-[#6F7883]">
                                  Ant: {ex.isWeighted ? `${last.sets[idx].weight}kg × ` : ''}
                                  {last.sets[idx].reps}
                                  {planned.unit === 'seg' ? 's' : ''}
                                </span>
                              )}
                            </span>

                            <button
                              type="button"
                              onClick={() => updateSet(planned, idx, { done: !s.done })}
                              className={`min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 transition active:scale-[0.97] cursor-pointer ${
                                s.done
                                  ? 'bg-[#B8F02E] text-[#0E1012]'
                                  : 'bg-[#1F242A] border border-[#3A424D] text-[#F4F6F8] hover:border-[#B8F02E]'
                              }`}
                            >
                              <Check className="w-4 h-4 stroke-[3]" />
                              {s.done ? 'Hecha' : 'Marcar'}
                            </button>
                          </div>

                          <div className={`grid gap-3 ${ex.isWeighted ? 'grid-cols-2' : 'grid-cols-1'}`}>
                            {ex.isWeighted && (
                              <div className="space-y-1">
                                <span className="text-[11px] text-[#9AA3AE] block">
                                  Peso (kg {ex.isUnilateral ? 'c/lado' : 'c/u'}, máx 10)
                                </span>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => adjustNumber(planned, idx, 'weight', -0.5)}
                                    className="min-h-[46px] min-w-[46px] rounded-xl bg-[#0E1012] border border-[#2A3038] flex items-center justify-center text-[#F4F6F8] active:scale-95 cursor-pointer"
                                    aria-label="Reducir peso"
                                  >
                                    <Minus className="w-4 h-4" />
                                  </button>
                                  <span className="flex-1 text-center font-mono-nums text-lg font-bold text-[#F4F6F8]">
                                    {s.weight}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => adjustNumber(planned, idx, 'weight', 0.5)}
                                    className="min-h-[46px] min-w-[46px] rounded-xl bg-[#0E1012] border border-[#2A3038] flex items-center justify-center text-[#F4F6F8] active:scale-95 cursor-pointer"
                                    aria-label="Aumentar peso"
                                  >
                                    <Plus className="w-4 h-4" />
                                  </button>
                                </div>
                              </div>
                            )}

                            <div className="space-y-1">
                              <span className="text-[11px] text-[#9AA3AE] block">
                                {planned.unit === 'seg' ? 'Segundos' : 'Repeticiones'}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    adjustNumber(
                                      planned,
                                      idx,
                                      'reps',
                                      planned.unit === 'seg' ? -5 : -1
                                    )
                                  }
                                  className="min-h-[46px] min-w-[46px] rounded-xl bg-[#0E1012] border border-[#2A3038] flex items-center justify-center text-[#F4F6F8] active:scale-95 cursor-pointer"
                                  aria-label="Reducir repeticiones"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                                <span className="flex-1 text-center font-mono-nums text-lg font-bold text-[#F4F6F8]">
                                  {s.reps}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    adjustNumber(
                                      planned,
                                      idx,
                                      'reps',
                                      planned.unit === 'seg' ? 5 : 1
                                    )
                                  }
                                  className="min-h-[46px] min-w-[46px] rounded-xl bg-[#0E1012] border border-[#2A3038] flex items-center justify-center text-[#F4F6F8] active:scale-95 cursor-pointer"
                                  aria-label="Aumentar repeticiones"
                                >
                                  <Plus className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          </div>

                          {/* Selector compacto de esfuerzo (RIR) por serie */}
                          <div className="mt-3 pt-3 border-t border-[#232830] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <span className="text-[11px] text-[#9AA3AE]">Sensación / reserva</span>
                            <div className="grid grid-cols-3 gap-1.5">
                              {RIR_OPTIONS.map((opt) => {
                                const selected = s.rir === opt.value;
                                return (
                                  <button
                                    key={opt.value}
                                    type="button"
                                    onClick={() =>
                                      updateSet(planned, idx, {
                                        rir: selected ? undefined : opt.value,
                                      })
                                    }
                                    className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold border transition cursor-pointer whitespace-nowrap ${
                                      selected
                                        ? opt.value === 'failure'
                                          ? 'bg-[#2A1D1B] border-[#F87171] text-[#F87171]'
                                          : opt.value === 'easy'
                                            ? 'bg-[#172112] border-[#B8F02E] text-[#B8F02E]'
                                            : 'bg-[#1F242A] border-[#F4F6F8]/60 text-[#F4F6F8]'
                                        : 'bg-[#0E1012] border-[#2A3038] text-[#9AA3AE] hover:text-[#F4F6F8]'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setRestOverlay({
                            open: true,
                            mode: 'set_rest',
                            seconds: planned.restSec,
                            key: Date.now(),
                            paused: false,
                            nextSetNumber: Math.max(
                              1,
                              sets.findIndex((s) => !s.done) + 1 || sets.length
                            ),
                            totalSets: sets.length,
                          })
                        }
                        className="w-full min-h-[48px] rounded-xl bg-[#16191D] border border-[#2A3038] text-sm font-medium text-[#9AA3AE] hover:text-[#F4F6F8] flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Timer className="w-4 h-4 text-[#B8F02E]" />
                        Abrir temporizador de descanso ({planned.restSec}s)
                      </button>
                    </div>
                  )}

                  {activeTab === 'tecnica' && (
                    <div className="space-y-4">
                      <div className="lg:hidden">
                        <ExerciseDemo exercise={ex} />
                      </div>
                      <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-5 space-y-4">
                        <h2 className="font-display text-2xl font-bold text-[#F4F6F8]">
                          Cómo ejecutarlo bien
                        </h2>
                        <ol className="space-y-3">
                          {ex.technique.map((cue, idx) => (
                            <li key={idx} className="flex items-start gap-3 text-sm text-[#D7DBE0] leading-relaxed">
                              <span className="font-mono-nums text-xs font-bold text-[#B8F02E] pt-0.5 shrink-0">
                                0{idx + 1}
                              </span>
                              <span>{cue}</span>
                            </li>
                          ))}
                        </ol>
                        <div className="pt-3 border-t border-[#232830] flex items-start gap-2.5 text-sm text-[#D7DBE0] leading-relaxed">
                          <Wind className="w-4 h-4 text-[#B8F02E] shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-[#F4F6F8]">Respiración guiada:</strong>{' '}
                            {ex.breathingCue}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === 'errores' && (
                    <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-5 space-y-4">
                      <h2 className="font-display text-2xl font-bold text-[#F4F6F8]">
                        Errores comunes a evitar
                      </h2>
                      <ul className="space-y-3">
                        {ex.commonErrors.map((err, idx) => (
                          <li key={idx} className="flex items-start gap-3 text-sm text-[#D7DBE0] leading-relaxed">
                            <AlertTriangle className="w-4 h-4 text-[#F5B731] shrink-0 mt-0.5" />
                            <span>{err}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {activeTab === 'anterior' && (
                    <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-5 space-y-4">
                      <h2 className="font-display text-2xl font-bold text-[#F4F6F8]">
                        Tu historial en este ejercicio
                      </h2>
                      <ProgressChart logs={exLogs} isWeighted={ex.isWeighted} unit={ex.unit} />
                      {last && (
                        <div className="pt-3 border-t border-[#2A3038] space-y-1.5 text-xs text-[#9AA3AE]">
                          <p className="text-[#F4F6F8] font-medium">
                            Última sesión ({new Date(last.date).toLocaleDateString('es-ES')})
                          </p>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono-nums">
                            {last.sets.map((s, idx) => (
                              <span key={idx}>
                                S{idx + 1}: {ex.isWeighted ? `${s.weight}kg × ` : ''}
                                {s.reps}
                                {ex.unit === 'seg' ? 's' : ''}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Columna derecha: demo interactiva (escritorio) + músculo activo */}
                <aside className="lg:col-span-5 space-y-4">
                  <div className="hidden lg:block">
                    <ExerciseDemo exercise={ex} compact />
                  </div>
                  <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-4 space-y-2">
                    <p className="text-xs text-[#9AA3AE] text-center">Músculos activos</p>
                    <MuscleMap primary={ex.primaryMuscles} secondary={ex.secondaryMuscles} compact />
                  </div>
                </aside>
              </div>
            </div>
          );
        })()}
      </main>

      {/* Navegación inferior fija (zona del pulgar) */}
      <footer className="fixed bottom-0 left-0 right-0 z-30 bg-[#0E1012]/95 backdrop-blur-md border-t border-[#2A3038] pb-safe">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            type="button"
            onClick={goPrev}
            className="min-h-[52px] px-4 rounded-xl bg-[#16191D] border border-[#2A3038] text-sm font-semibold text-[#F4F6F8] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Anterior
          </button>

          <button
            type="button"
            onClick={goNext}
            className="flex-1 min-h-[52px] px-5 rounded-xl bg-[#B8F02E] text-[#0E1012] font-bold text-base flex items-center justify-center gap-2 hover:bg-[#C8F84E] active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
          >
            {stepIndex === steps.length - 1 ? (
              <>
                Finalizar entrenamiento
                <Check className="w-5 h-5 stroke-[3]" />
              </>
            ) : currentStep.kind === 'rope' ? (
              <>
                Ir a estiramientos
                <ArrowRight className="w-5 h-5" />
              </>
            ) : (
              <>
                Siguiente paso
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </footer>

      {/* Modal interactivo de descanso y transición automática */}
      {restOverlay.open && (() => {
        const isTransition =
          restOverlay.mode === 'block_transition' && typeof restOverlay.targetStepIndex === 'number';
        const nextStep = isTransition ? steps[restOverlay.targetStepIndex!] : undefined;
        const prevEx = restOverlay.fromExerciseId
          ? getExerciseById(restOverlay.fromExerciseId)
          : null;
        const nextEx = nextStep?.kind === 'exercise' ? getExerciseById(nextStep.planned.exerciseId) : null;
        const nextSets = nextStep?.kind === 'exercise' ? getSets(nextStep.planned) : null;
        const nextWeight =
          nextStep?.kind === 'exercise' && nextSets && nextEx?.isWeighted
            ? nextSets[0]?.weight ?? nextStep.planned.suggestedWeight
            : 0;
        const gearInfo =
          isTransition && nextEx
            ? getGearTransitionInfo(prevEx, restOverlay.fromWeight ?? null, nextEx, nextWeight)
            : null;
        const currentEx = currentStep.kind === 'exercise' ? getExerciseById(currentStep.planned.exerciseId) : null;

        return (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label="Descanso interactivo"
          >
            <div className="w-full sm:max-w-md max-h-[92vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#16191D] border border-[#2A3038] overflow-hidden animate-sheet pb-safe">
              <div className="px-5 pt-5 pb-3 flex items-start justify-between gap-3 border-b border-[#232830]">
                <div className="min-w-0">
                  <p className={`text-xs font-medium ${gearInfo || restOverlay.paused ? 'text-[#F5B731]' : 'text-[#B8F02E]'}`}>
                    {isTransition
                      ? nextStep?.kind === 'rope'
                        ? 'Ejercicios terminados · Sigue tu cuerda'
                        : nextStep?.kind === 'stretches'
                          ? 'Última serie lista · Siguen estiramientos'
                          : 'Siguiente ejercicio automático'
                      : `Serie registrada · Sigue serie ${restOverlay.nextSetNumber ?? ''} de ${restOverlay.totalSets ?? ''}`}
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F6F8] leading-tight truncate mt-0.5">
                    {isTransition
                      ? nextEx
                        ? nextEx.name
                        : nextStep?.kind === 'rope'
                          ? 'Mi rutina de cuerda'
                          : 'Estiramientos finales'
                      : currentEx
                        ? currentEx.name
                        : 'Descansa y respira'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRestOverlay((prev) => ({ ...prev, open: false, paused: false }))}
                  className="min-h-[42px] min-w-[42px] -mr-2 rounded-xl flex items-center justify-center text-[#9AA3AE] hover:text-[#F4F6F8] cursor-pointer"
                  aria-label="Cerrar descanso"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                {gearInfo && (
                  <div className="rounded-2xl bg-[#261E11] border border-[#F5B731]/50 px-3.5 py-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <Wrench className="w-4 h-4 text-[#F5B731] shrink-0 mt-0.5" />
                      <div className="text-xs leading-snug">
                        <p className="font-semibold text-[#F5B731]">{gearInfo.label}</p>
                        <p className="text-[#F4F6F8] mt-0.5">{gearInfo.detail}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        triggerSoftTap(settings.vibrationEnabled);
                        setRestOverlay((prev) => ({ ...prev, paused: !prev.paused }));
                      }}
                      className="min-h-[36px] px-2.5 rounded-lg bg-[#0E1012] border border-[#F5B731]/60 text-[11px] font-semibold text-[#F5B731] shrink-0 cursor-pointer whitespace-nowrap"
                    >
                      {restOverlay.paused ? 'Ya cambié' : 'Pausar cambio'}
                    </button>
                  </div>
                )}

                <TransitionCountdown
                  initialSeconds={restOverlay.seconds}
                  paused={restOverlay.paused}
                  label={isTransition ? 'Empieza en' : 'Descanso'}
                  soundEnabled={settings.soundEnabled}
                  vibrationEnabled={settings.vibrationEnabled}
                  resetKey={restOverlay.key}
                  onTogglePause={() => {
                    triggerSoftTap(settings.vibrationEnabled);
                    setRestOverlay((prev) => ({ ...prev, paused: !prev.paused }));
                  }}
                  onComplete={handleRestComplete}
                />

                {isTransition && nextStep?.kind === 'exercise' && nextEx && (
                  <div className="space-y-2 pt-2 border-t border-[#232830]">
                    <p className="text-[11px] font-semibold text-[#9AA3AE]">
                      Vista previa · {nextStep.planned.sets} × {nextStep.planned.targetMin}–{nextStep.planned.targetMax}{' '}
                      {nextStep.planned.unit === 'seg' ? 'seg' : 'reps'}
                      {nextEx.isWeighted ? ` · ${nextWeight} kg c/u` : ''}
                    </p>
                    <ExerciseDemo exercise={nextEx} compact />
                  </div>
                )}

                {isTransition && nextStep?.kind === 'stretches' && nextStep.moves[0] && (
                  <div className="space-y-2 pt-2 border-t border-[#232830]">
                    <p className="text-[11px] font-semibold text-[#9AA3AE]">
                      Primer estiramiento: {nextStep.moves[0].name}
                    </p>
                    <GuidedMoveDemo move={nextStep.moves[0]} compact />
                  </div>
                )}

                {isTransition && nextStep?.kind === 'rope' && (
                  <div className="rounded-2xl bg-[#261E11] border border-[#F5B731]/40 px-4 py-3 text-xs text-[#F5B731] leading-relaxed">
                    Al terminar esta cuenta regresiva, la sesión quedará <strong>en pausa</strong> en «Mi rutina de cuerda» para que realices tu rutina aparte. Cuando termines, toca «Ir a estiramientos».
                  </div>
                )}

                {!isTransition && currentEx && (
                  <div className="space-y-2 pt-2 border-t border-[#232830]">
                    <p className="text-[11px] font-semibold text-[#9AA3AE]">
                      Repasa la técnica para tu siguiente serie
                    </p>
                    <ExerciseDemo exercise={currentEx} compact />
                  </div>
                )}
              </div>

              <div className="px-5 py-3.5 border-t border-[#232830] flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    triggerSoftTap(settings.vibrationEnabled);
                    if (isTransition && typeof restOverlay.targetStepIndex === 'number') {
                      const targetIdx = restOverlay.targetStepIndex;
                      const targetStep = steps[targetIdx];
                      jumpToStep(targetIdx, autoFlow && targetStep?.kind === 'stretches');
                    } else {
                      setRestOverlay((prev) => ({ ...prev, open: false, paused: false }));
                    }
                  }}
                  className="flex-1 min-h-[48px] rounded-xl bg-[#B8F02E] text-[#0E1012] text-sm font-bold hover:bg-[#C8F84E] cursor-pointer"
                >
                  {isTransition
                    ? nextStep?.kind === 'rope'
                      ? 'Ir a la cuerda (en pausa)'
                      : 'Empezar ahora'
                    : 'Saltar descanso y seguir'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
