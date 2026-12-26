import {
  AlertTriangle,
  ArrowLeftRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  HeartPulse,
  Play,
  PlayCircle,
  RotateCcw,
  Timer,
  Wind,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { getExerciseById, MUSCLE_LABELS } from '../data/exercises';
import {
  ensureMinGuidedBlocks,
  formatShortDateEs,
  getEffectiveDay,
  getLastLogForExercise,
  getRoutineWeekNumber,
  getTodayIsoDate,
  isDeloadRecommended,
  WEEKLY_SCHEDULE_RECOMMENDATION,
} from '../engine/routineEngine';
import type {
  ExerciseLogEntry,
  ReadinessCheck,
  ReadinessLevel,
  UserProfile,
  WeeklyState,
  WorkoutDay,
  WorkoutPlan,
} from '../types/fitness';
import { ExerciseDemo } from './ExerciseDemo';
import { GuidedMoveDemo } from './GuidedFlowBlock';
import { MuscleMap } from './MuscleMap';

interface WeeklyPlanViewProps {
  profile: UserProfile;
  plan: WorkoutPlan;
  weekly: WeeklyState;
  history: ExerciseLogEntry[];
  selectedDayNumber: 1 | 2 | 3 | 4 | 5;
  hasDraftForDay: boolean;
  startDate: string;
  deloadMode: boolean;
  readiness: ReadinessCheck | null;
  onSelectDay: (day: 1 | 2 | 3 | 4 | 5) => void;
  onStartWorkout: (day: 1 | 2 | 3 | 4 | 5) => void;
  onToggleComplete: (day: 1 | 2 | 3 | 4 | 5) => void;
  onResetWeek: () => void;
  onToggleDeload: (active: boolean) => void;
  onSetReadiness: (level: ReadinessLevel) => void;
  onOpenSwap: (dayNumber: 1 | 2 | 3 | 4 | 5, slotId: string, exerciseId: string) => void;
}

const GOAL_LABEL = {
  tonificar: 'Tonificar',
  fuerza: 'Ganar fuerza',
  perder_grasa: 'Perder grasa',
};

const LEVEL_LABEL = {
  principiante: 'Principiante',
  intermedio: 'Intermedio',
  avanzado: 'Avanzado',
};

export function WeeklyPlanView({
  profile,
  plan,
  weekly,
  history,
  selectedDayNumber,
  hasDraftForDay,
  startDate,
  deloadMode,
  readiness,
  onSelectDay,
  onStartWorkout,
  onToggleComplete,
  onResetWeek,
  onToggleDeload,
  onSetReadiness,
  onOpenSwap,
}: WeeklyPlanViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [demoExerciseId, setDemoExerciseId] = useState<string | null>(null);
  const [guidedBlockModal, setGuidedBlockModal] = useState<'warmup' | 'stretches' | null>(null);

  const rawDay: WorkoutDay =
    plan.days.find((d) => d.dayNumber === selectedDayNumber) ?? plan.days[0];
  const day = ensureMinGuidedBlocks(getEffectiveDay(rawDay, deloadMode), profile);
  const isCompleted = weekly.completedDays.includes(day.dayNumber);
  const completedCount = weekly.completedDays.length;
  const routineWeek = getRoutineWeekNumber(startDate);
  const deloadSuggested = isDeloadRecommended(startDate);
  const todayIso = getTodayIsoDate();
  const todayReadiness = readiness && readiness.date === todayIso ? readiness.level : null;

  // Músculos combinados del día seleccionado para la vista general
  const primarySet = new Set(
    day.exercises.flatMap((slot) => getExerciseById(slot.exerciseId).primaryMuscles)
  );
  const secondarySet = new Set(
    day.exercises
      .flatMap((slot) => getExerciseById(slot.exerciseId).secondaryMuscles)
      .filter((m) => !primarySet.has(m))
  );

  const handleConfirmReset = () => {
    onResetWeek();
    setConfirmReset(false);
  };

  return (
    <div className="space-y-6 animate-enter">
      {/* Encabezado semanal */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs text-[#9AA3AE] flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>
              {LEVEL_LABEL[profile.level]} · {GOAL_LABEL[profile.goal]} · {profile.sessionMinutes} min
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 text-[#F4F6F8]">
              <Calendar className="w-3 h-3 text-[#B8F02E]" />
              Inicio: {formatShortDateEs(startDate)} · Semana {routineWeek}
            </span>
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-none tracking-tight text-[#F4F6F8] mt-1">
            Tu semana 5D
          </h1>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 border-[#2A3038] pt-3 sm:pt-0">
          <div className="text-left sm:text-right">
            <p className="text-xs text-[#9AA3AE]">Progreso semanal</p>
            <p className="font-mono-nums text-lg font-bold text-[#F4F6F8]">
              {completedCount} / 5 días
            </p>
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#16191D] border border-[#2A3038] text-xs font-medium text-[#9AA3AE] hover:text-[#F4F6F8] hover:border-[#3A424D] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reiniciar semana
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[44px] px-3.5 rounded-xl bg-[#B8F02E] text-[#0E1012] text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Confirmar
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[44px] px-3 rounded-xl bg-[#1F242A] text-xs font-medium text-[#9AA3AE] cursor-pointer whitespace-nowrap"
              >
                No
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Aviso de seguridad / molestias */}
      {plan.safetyNotes.length > 0 && (
        <div className="rounded-2xl bg-[#1C1810] border border-[#F5B731]/30 p-4 space-y-1.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F5B731]">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Adaptaciones activas en tu rutina
          </div>
          {plan.safetyNotes.map((note, idx) => (
            <p key={idx} className="text-xs sm:text-sm text-[#D7DBE0] leading-relaxed">
              {note}
            </p>
          ))}
        </div>
      )}

      {/* Banner de semana de descarga (deload) */}
      {(deloadMode || deloadSuggested) && (
        <div
          className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            deloadMode
              ? 'bg-[#172112] border-[#B8F02E]/45'
              : 'bg-[#16191D] border-[#2A3038]'
          }`}
        >
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-[#F4F6F8]">
              {deloadMode
                ? 'Modo descarga activo (−1 serie y −20% peso sugerido)'
                : `Semana ${routineWeek}: momento ideal para descarga`}
            </p>
            <p className="text-xs text-[#9AA3AE] leading-relaxed">
              {deloadMode
                ? 'Enfócate en técnica fluida y recuperación para volver más fuerte la próxima semana.'
                : 'Cada 4–6 semanas conviene bajar el volumen para cuidar articulaciones y seguir progresando.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleDeload(!deloadMode)}
            className={`min-h-[44px] px-4 rounded-xl text-xs font-bold transition cursor-pointer whitespace-nowrap shrink-0 ${
              deloadMode
                ? 'bg-[#2A3038] text-[#F4F6F8] hover:bg-[#363E48]'
                : 'bg-[#B8F02E] text-[#0E1012] hover:bg-[#C8F84E]'
            }`}
          >
            {deloadMode ? 'Salir de descarga' : 'Activar descarga'}
          </button>
        </div>
      )}

      {/* Distribución semanal recomendada */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-[#9AA3AE]">
          <span>Distribución recomendada con descansos</span>
          <span>5 entreno · 2 descanso</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {WEEKLY_SCHEDULE_RECOMMENDATION.map((slot) => (
            <div
              key={slot.label}
              className={`rounded-xl border px-1 py-2 text-center ${
                slot.isRest
                  ? 'bg-[#111418] border-[#232830] text-[#7D8794]'
                  : 'bg-[#16191D] border-[#2A3038] text-[#F4F6F8]'
              }`}
            >
              <p className="text-[11px] font-semibold">{slot.label}</p>
              <p className="text-[10px] mt-0.5 truncate">
                {slot.isRest ? 'Desc.' : slot.day.replace('Día ', 'D')}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Selector de días (1–5) */}
      <div className="grid grid-cols-5 gap-2" role="tablist" aria-label="Días de la semana">
        {plan.days.map((d) => {
          const active = d.dayNumber === day.dayNumber;
          const done = weekly.completedDays.includes(d.dayNumber);
          return (
            <button
              key={d.dayNumber}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectDay(d.dayNumber)}
              className={`min-h-[68px] rounded-2xl border px-2 py-2.5 flex flex-col items-center justify-center gap-1 transition active:scale-[0.98] cursor-pointer ${
                active
                  ? 'bg-[#B8F02E] border-[#B8F02E] text-[#0E1012]'
                  : done
                    ? 'bg-[#192014] border-[#5D7920] text-[#F4F6F8]'
                    : 'bg-[#16191D] border-[#2A3038] text-[#F4F6F8] hover:border-[#3A424D]'
              }`}
            >
              <span className="font-display text-2xl font-extrabold leading-none tabular-nums">
                D{d.dayNumber}
              </span>
              <span
                className={`text-[11px] font-medium flex items-center gap-1 whitespace-nowrap ${
                  active ? 'text-[#0E1012]/80' : done ? 'text-[#B8F02E]' : 'text-[#9AA3AE]'
                }`}
              >
                {done ? (
                  <>
                    <Check className="w-3 h-3 stroke-[3]" />
                    Listo
                  </>
                ) : d.ropeMinutes > 0 ? (
                  'Cuerda'
                ) : (
                  'Fuerza'
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Contenido principal: 2 columnas en escritorio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Columna principal: detalle del día */}
        <div className="lg:col-span-8 space-y-5">
          {/* Tarjeta principal del día */}
          <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[#9AA3AE]">
                  Día {day.dayNumber} · {day.focusLabel}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#F4F6F8] mt-0.5 leading-tight">
                  {day.title}
                </h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#9AA3AE] mt-2 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    ~{day.estimatedMinutes} min
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{day.exercises.length} ejercicios</span>
                  {day.ropeMinutes > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>10 min de cuerda</span>
                    </>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleComplete(day.dayNumber)}
                className={`min-h-[46px] px-4 rounded-xl border text-sm font-medium flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 ${
                  isCompleted
                    ? 'bg-[#1F2A14] border-[#B8F02E]/60 text-[#B8F02E]'
                    : 'bg-[#1F242A] border-[#2A3038] text-[#F4F6F8] hover:border-[#3A424D]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? 'Día completado' : 'Marcar completado'}
              </button>
            </div>

            {/* Check-in rápido de energía previo a entrenar */}
            <div className="pt-3 border-t border-[#2A3038] space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#9AA3AE]">
                <HeartPulse className="w-3.5 h-3.5 text-[#B8F02E]" />
                <span>¿Cómo llegas hoy?</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { value: 'bien', label: 'Bien' },
                    { value: 'cansado', label: 'Cansado' },
                    { value: 'molestia', label: 'Con molestia' },
                  ] as const
                ).map((item) => {
                  const selected = todayReadiness === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => onSetReadiness(item.value)}
                      className={`min-h-[42px] rounded-xl border text-xs font-semibold transition cursor-pointer whitespace-nowrap ${
                        selected
                          ? item.value === 'bien'
                            ? 'bg-[#1C2312] border-[#B8F02E] text-[#B8F02E]'
                            : 'bg-[#261E11] border-[#F5B731] text-[#F5B731]'
                          : 'bg-[#111418] border-[#2A3038] text-[#9AA3AE] hover:text-[#F4F6F8]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              {todayReadiness === 'cansado' && (
                <p className="text-xs text-[#F5B731] leading-relaxed">
                  {day.dayNumber === 5 && day.ropeMinutes > 0
                    ? 'Llegar cansado al Día 5 + cuerda exige calma: reduce 1 serie si notas fatiga y considera acortar los saltos.'
                    : 'Prioriza buena técnica, deja 2 reps en reserva y descansa 15–20 s extra si lo necesitas.'}
                </p>
              )}
              {todayReadiness === 'molestia' && (
                <p className="text-xs text-[#F5B731] leading-relaxed">
                  Entrena sin dolor: usa «Omitir hoy» en cualquier ejercicio que cargue esa zona o cambia por una variante suave.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => onStartWorkout(day.dayNumber)}
              className="w-full min-h-[56px] rounded-2xl bg-[#B8F02E] text-[#0E1012] font-bold text-base sm:text-lg flex items-center justify-center gap-2 hover:bg-[#C8F84E] active:scale-[0.98] transition cursor-pointer"
            >
              <Play className="w-5 h-5 fill-current" />
              {hasDraftForDay ? 'Continuar entrenamiento' : 'Empezar entrenamiento'}
            </button>
          </div>

          {/* Lista estructurada de bloques */}
          <div className="divide-y divide-[#2A3038] border-y border-[#2A3038]">
            {/* Calentamiento */}
            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[#9AA3AE]">Bloque 1 · 10 s de descanso entre ejercicios</p>
                <p className="font-semibold text-base text-[#F4F6F8] mt-0.5">
                  Calentamiento articular
                </p>
                <p className="text-xs text-[#9AA3AE] mt-1">
                  {day.warmup.map((w) => w.name).join(' · ')}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-nums text-sm font-semibold text-[#F4F6F8] whitespace-nowrap">
                  {Math.round(day.warmup.reduce((s, w) => s + w.durationSec, 0) / 60)} min
                </span>
                <button
                  type="button"
                  onClick={() => setGuidedBlockModal('warmup')}
                  className="min-h-[40px] px-3 rounded-xl bg-[#16191D] border border-[#2A3038] text-xs font-medium text-[#B8F02E] hover:border-[#B8F02E] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  Ver guía
                </button>
              </div>
            </div>

            {/* Ejercicios principales */}
            {day.exercises.map((slot, index) => {
              const ex = getExerciseById(slot.exerciseId);
              const last = getLastLogForExercise(history, ex.id);
              const displayWeight = last && ex.isWeighted ? last.maxWeight : slot.suggestedWeight;

              return (
                <div
                  key={slot.slotId}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#9AA3AE]">
                      <span className="font-mono-nums">{String(index + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')}
                      </span>
                      {slot.isPriority && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#B8F02E]">Prioridad</span>
                        </>
                      )}
                      {slot.isCoreBonus && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Abdomen moderado</span>
                        </>
                      )}
                    </div>
                    <p className="font-semibold text-base text-[#F4F6F8] mt-0.5 leading-snug">
                      {ex.name}
                    </p>
                    <p className="text-xs sm:text-sm text-[#9AA3AE] mt-1 tabular-nums">
                      {slot.sets} × {slot.targetMin}–{slot.targetMax}{' '}
                      {slot.unit === 'seg' ? 'seg' : 'reps'}
                      {ex.isWeighted && (
                        <>
                          {' · '}
                          <span className="text-[#F4F6F8] font-medium">
                            {displayWeight} kg {ex.isUnilateral ? 'c/lado' : 'c/u'}
                          </span>
                        </>
                      )}
                      {' · '}Desc. {slot.restSec}s
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setDemoExerciseId(ex.id)}
                      className="min-h-[44px] px-3 rounded-xl bg-[#16191D] border border-[#2A3038] text-xs font-medium text-[#B8F02E] hover:border-[#B8F02E] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                      aria-label={`Ver cómo hacer ${ex.name}`}
                    >
                      <PlayCircle className="w-3.5 h-3.5" />
                      Ver cómo
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenSwap(day.dayNumber, slot.slotId, slot.exerciseId)}
                      className="min-h-[44px] px-3 rounded-xl bg-[#16191D] border border-[#2A3038] text-xs font-medium text-[#9AA3AE] hover:text-[#F4F6F8] hover:border-[#3A424D] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                      aria-label={`Cambiar ${ex.name}`}
                    >
                      <ArrowLeftRight className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Cambiar</span>
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Cuerda al final de los ejercicios (solo días 1, 3 y 5) */}
            {day.hasRopeRule && (
              <div className="py-4 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#9AA3AE]">Después de los ejercicios · Cardio</p>
                  <p className="font-semibold text-base text-[#F4F6F8] mt-0.5 flex items-center gap-2">
                    <Timer className="w-4 h-4 text-[#B8F02E]" />
                    Mi rutina de cuerda
                  </p>
                  {day.ropeMinutes > 0 ? (
                    <p className="text-xs text-[#9AA3AE] mt-1">
                      Al terminar tus ejercicios, usa tu rutina habitual con el temporizador de 10 minutos.
                    </p>
                  ) : (
                    <p className="text-xs text-[#F5B731] mt-1 leading-relaxed">
                      {day.ropeOmittedReason}
                    </p>
                  )}
                </div>
                <span className="font-mono-nums text-sm font-semibold text-[#F4F6F8] whitespace-nowrap shrink-0">
                  {day.ropeMinutes > 0 ? '10 min' : 'Omitida'}
                </span>
              </div>
            )}

            {/* Estiramientos */}
            <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-xs text-[#9AA3AE]">Cierre · 10 s de descanso entre ejercicios</p>
                <p className="font-semibold text-base text-[#F4F6F8] mt-0.5">
                  Estiramientos finales
                </p>
                <p className="text-xs text-[#9AA3AE] mt-1">
                  {day.stretches.map((s) => s.name).join(' · ')}
                </p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-mono-nums text-sm font-semibold text-[#F4F6F8] whitespace-nowrap">
                  {Math.round(day.stretches.reduce((s, w) => s + w.durationSec, 0) / 60)} min
                </span>
                <button
                  type="button"
                  onClick={() => setGuidedBlockModal('stretches')}
                  className="min-h-[40px] px-3 rounded-xl bg-[#16191D] border border-[#2A3038] text-xs font-medium text-[#B8F02E] hover:border-[#B8F02E] flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  Ver guía
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Columna lateral: Mapa muscular del día */}
        <aside className="lg:col-span-4 rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 space-y-4">
          <div>
            <p className="text-xs text-[#9AA3AE]">Músculos del día {day.dayNumber}</p>
            <h3 className="font-display text-2xl font-bold text-[#F4F6F8] mt-0.5">
              Zonas activadas
            </h3>
          </div>

          <MuscleMap
            primary={Array.from(primarySet)}
            secondary={Array.from(secondarySet)}
          />

          <div className="pt-4 border-t border-[#2A3038] space-y-2 text-xs text-[#9AA3AE]">
            <div className="flex items-center justify-between">
              <span>Equipo necesario</span>
              <span className="text-[#F4F6F8] font-medium">
                {day.ropeMinutes > 0 ? 'Mancuernas · Cuerda' : 'Mancuernas'}
                {day.exercises.some((e) => getExerciseById(e.exerciseId).equipment === 'rueda')
                  ? ' · Rueda'
                  : ''}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Semanas completadas</span>
              <span className="text-[#F4F6F8] font-mono-nums font-semibold">
                {weekly.completedWeeks}
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Modal interactivo: cómo hacer el ejercicio */}
      {demoExerciseId && (() => {
        const demoEx = getExerciseById(demoExerciseId);
        return (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={`Cómo hacer ${demoEx.name}`}
            onClick={() => setDemoExerciseId(null)}
          >
            <div
              className="w-full sm:max-w-xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#16191D] border border-[#2A3038] overflow-hidden animate-sheet"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sm:hidden flex justify-center pt-3">
                <div className="w-10 h-1.5 rounded-full bg-[#3A424D]" aria-hidden="true" />
              </div>

              <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-[#2A3038]">
                <div className="min-w-0">
                  <p className="text-xs text-[#B8F02E] font-medium">Guía interactiva</p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F6F8] truncate mt-0.5">
                    {demoEx.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setDemoExerciseId(null)}
                  className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl flex items-center justify-center text-[#9AA3AE] hover:text-[#F4F6F8] hover:bg-[#1F242A] cursor-pointer"
                  aria-label="Cerrar guía"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                <ExerciseDemo exercise={demoEx} />

                <div className="space-y-2.5">
                  <h4 className="font-display text-xl font-bold text-[#F4F6F8]">
                    Paso a paso
                  </h4>
                  <ol className="space-y-2">
                    {demoEx.technique.map((cue, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#D7DBE0] leading-relaxed">
                        <span className="font-mono-nums text-xs font-bold text-[#B8F02E] pt-0.5 shrink-0">
                          0{idx + 1}
                        </span>
                        <span>{cue}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="rounded-xl bg-[#111418] border border-[#232830] p-3 flex items-start gap-2 text-xs text-[#D7DBE0] leading-relaxed">
                    <Wind className="w-4 h-4 text-[#B8F02E] shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-[#F4F6F8]">Respiración:</strong> {demoEx.breathingCue}
                    </span>
                  </div>
                </div>

                <div className="space-y-2 pt-3 border-t border-[#2A3038]">
                  <h4 className="font-display text-xl font-bold text-[#F4F6F8]">
                    Errores comunes
                  </h4>
                  <ul className="space-y-2">
                    {demoEx.commonErrors.map((err, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-sm text-[#9AA3AE] leading-relaxed">
                        <AlertTriangle className="w-4 h-4 text-[#F5B731] shrink-0 mt-0.5" />
                        <span>{err}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-[#2A3038]">
                  <MuscleMap primary={demoEx.primaryMuscles} secondary={demoEx.secondaryMuscles} compact />
                </div>
              </div>

              <div className="p-4 border-t border-[#2A3038] pb-safe">
                <button
                  type="button"
                  onClick={() => setDemoExerciseId(null)}
                  className="w-full min-h-[48px] rounded-xl bg-[#B8F02E] text-[#0E1012] font-bold text-sm cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal interactivo: guía de calentamiento o estiramiento */}
      {guidedBlockModal && (() => {
        const isWarmup = guidedBlockModal === 'warmup';
        const moves = isWarmup ? day.warmup : day.stretches;
        const totalMin = Math.round(moves.reduce((s, m) => s + m.durationSec, 0) / 60);
        return (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-label={isWarmup ? 'Guía de calentamiento' : 'Guía de estiramientos'}
            onClick={() => setGuidedBlockModal(null)}
          >
            <div
              className="w-full sm:max-w-xl max-h-[88vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#16191D] border border-[#2A3038] overflow-hidden animate-sheet"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="sm:hidden flex justify-center pt-3">
                <div className="w-10 h-1.5 rounded-full bg-[#3A424D]" aria-hidden="true" />
              </div>

              <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-[#2A3038]">
                <div className="min-w-0">
                  <p className="text-xs text-[#B8F02E] font-medium">
                    {totalMin} min activos · {moves.length} ejercicios · 10 s entre cada uno
                  </p>
                  <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F6F8] truncate mt-0.5">
                    {isWarmup ? 'Calentamiento articular' : 'Estiramientos finales'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setGuidedBlockModal(null)}
                  className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl flex items-center justify-center text-[#9AA3AE] hover:text-[#F4F6F8] hover:bg-[#1F242A] cursor-pointer"
                  aria-label="Cerrar guía"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-5">
                {moves.map((m, idx) => (
                  <div
                    key={`${m.name}-${idx}`}
                    className="rounded-2xl bg-[#111418] border border-[#2A3038] p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-base text-[#F4F6F8]">
                        <span className="font-mono-nums text-xs text-[#B8F02E] mr-2">0{idx + 1}</span>
                        {m.name}
                      </p>
                      <span className="font-mono-nums text-xs text-[#B8F02E] shrink-0">
                        {Math.round(m.durationSec)}s
                      </span>
                    </div>
                    <GuidedMoveDemo move={m} compact />
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-[#2A3038] pb-safe">
                <button
                  type="button"
                  onClick={() => setGuidedBlockModal(null)}
                  className="w-full min-h-[48px] rounded-xl bg-[#B8F02E] text-[#0E1012] font-bold text-sm cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
