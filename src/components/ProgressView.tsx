import { TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getExerciseById, MUSCLE_LABELS } from '../data/exercises';
import {
  formatShortDateEs,
  getLogsForExercise,
  getProgressionAdvice,
  getRoutineWeekNumber,
  getWeeklyMuscleSets,
} from '../engine/routineEngine';
import type { ExerciseLogEntry, UserProfile, WeeklyState, WorkoutPlan } from '../types/fitness';
import { ProgressChart } from './ProgressChart';

interface ProgressViewProps {
  plan: WorkoutPlan;
  profile: UserProfile | null;
  weekly: WeeklyState;
  history: ExerciseLogEntry[];
  startDate: string;
}

export function ProgressView({ plan, profile, weekly, history, startDate }: ProgressViewProps) {
  // Priorizar ejercicios con registros; si aún no hay, listar los del plan
  const availableExercises = useMemo(() => {
    const loggedIds = Array.from(new Set(history.map((h) => h.exerciseId)));
    const planIds = Array.from(
      new Set(plan.days.flatMap((d) => d.exercises.map((e) => e.exerciseId)))
    );
    const merged = [...loggedIds, ...planIds.filter((id) => !loggedIds.includes(id))];
    return merged.map((id) => ({
      def: getExerciseById(id),
      count: history.filter((h) => h.exerciseId === id).length,
    }));
  }, [history, plan]);

  const [selectedId, setSelectedId] = useState<string>(
    availableExercises[0]?.def.id ?? ''
  );

  const activeId = availableExercises.some((x) => x.def.id === selectedId)
    ? selectedId
    : availableExercises[0]?.def.id ?? '';

  const ex = getExerciseById(activeId);
  const logs = getLogsForExercise(history, ex.id);

  // Buscar prescripción del plan si existe para dar consejo preciso
  const matchedPlanned = useMemo(() => {
    for (const d of plan.days) {
      const found = d.exercises.find((e) => e.exerciseId === ex.id);
      if (found) return found;
    }
    return {
      slotId: 'ref',
      exerciseId: ex.id,
      sets: 3,
      targetMin: 10,
      targetMax: 14,
      unit: ex.unit,
      restSec: 60,
      suggestedWeight: ex.baseWeight.intermedio,
      tempo: ex.defaultTempo ?? '2-1-2',
    };
  }, [plan, ex]);

  const advice = getProgressionAdvice(ex, matchedPlanned, history, profile);
  const weeklyMuscles = useMemo(() => getWeeklyMuscleSets(history), [history]);
  const routineWeek = getRoutineWeekNumber(startDate);
  const uniqueSessions = new Set(
    history.map((h) => `${h.date.slice(0, 10)}_${h.dayNumber}`)
  ).size;

  return (
    <div className="space-y-6 animate-enter">
      <div>
        <p className="text-xs text-[#9AA3AE]">
          Inicio: {formatShortDateEs(startDate)} · Semana {routineWeek} de rutina
        </p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-none tracking-tight text-[#F4F6F8] mt-1">
          Progreso y marcas
        </h1>
      </div>

      {/* Métricas resumen (3 columnas) */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-4">
          <p className="text-xs text-[#9AA3AE]">Esta semana</p>
          <p className="font-display text-3xl sm:text-4xl font-bold text-[#F4F6F8] tabular-nums mt-1 leading-none">
            {weekly.completedDays.length}/5
          </p>
        </div>
        <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-4">
          <p className="text-xs text-[#9AA3AE]">Semanas listas</p>
          <p className="font-display text-3xl sm:text-4xl font-bold text-[#F4F6F8] tabular-nums mt-1 leading-none">
            {weekly.completedWeeks}
          </p>
        </div>
        <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-4">
          <p className="text-xs text-[#9AA3AE]">Sesiones</p>
          <p className="font-display text-3xl sm:text-4xl font-bold text-[#F4F6F8] tabular-nums mt-1 leading-none">
            {uniqueSessions}
          </p>
        </div>
      </div>

      {/* Series efectivas semanales por grupo muscular */}
      <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F4F6F8]">
              Series efectivas (últimos 7 días)
            </h2>
            <p className="text-xs text-[#9AA3AE]">
              Los músculos principales suman 1 serie; los secundarios, 0.5 serie.
            </p>
          </div>
          <span className="text-xs text-[#9AA3AE]">Meta orientativa semanal</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
          {weeklyMuscles.map((m) => {
            const pct = Math.min(100, (m.sets / m.targetMax) * 100);
            const inRange = m.sets >= m.targetMin;
            return (
              <div key={m.groupId} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#F4F6F8]">{m.label}</span>
                  <span className="font-mono-nums text-[#9AA3AE]">
                    <span className={inRange ? 'text-[#B8F02E] font-semibold' : 'text-[#F4F6F8]'}>
                      {m.sets}
                    </span>{' '}
                    / {m.targetMin}–{m.targetMax}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#0E1012] border border-[#232830] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      inRange ? 'bg-[#B8F02E]' : 'bg-[#5D7920]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Gráfico y consejo */}
        <div className="lg:col-span-8 space-y-5">
          <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs text-[#9AA3AE]">
                  {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')}
                </p>
                <h2 className="font-display text-3xl font-bold text-[#F4F6F8] leading-tight mt-0.5">
                  {ex.name}
                </h2>
              </div>

              <label className="sr-only" htmlFor="select-ejercicio">
                Elegir ejercicio
              </label>
              <select
                id="select-ejercicio"
                value={activeId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="min-h-[46px] rounded-xl bg-[#0E1012] border border-[#2A3038] px-3 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#B8F02E] lg:max-w-[260px]"
              >
                {availableExercises.map(({ def, count }) => (
                  <option key={def.id} value={def.id}>
                    {def.name} {count > 0 ? `(${count})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <ProgressChart logs={logs} isWeighted={ex.isWeighted} unit={ex.unit} />

            <div className="pt-4 border-t border-[#2A3038] flex items-start gap-3">
              <TrendingUp className="w-4 h-4 text-[#B8F02E] shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm leading-relaxed">
                <span className="font-semibold text-[#F4F6F8]">Próximo paso: {advice.headline}. </span>
                <span className="text-[#9AA3AE]">{advice.detail}</span>
              </div>
            </div>
          </div>

          {/* Tabla de sesiones registradas para este ejercicio */}
          {logs.length > 0 && (
            <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 space-y-3 overflow-x-auto">
              <h3 className="font-display text-2xl font-bold text-[#F4F6F8]">
                Registros anteriores
              </h3>
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#2A3038] text-xs text-[#9AA3AE]">
                    <th className="py-2 pr-3 font-medium">Fecha</th>
                    <th className="py-2 pr-3 font-medium">Series</th>
                    <th className="py-2 pr-3 font-medium text-right">
                      {ex.isWeighted ? 'Peso máx' : 'Reps totales'}
                    </th>
                    {ex.isWeighted && (
                      <th className="py-2 font-medium text-right">Volumen</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2A3038]/70 font-mono-nums text-xs sm:text-sm">
                  {[...logs].reverse().slice(0, 10).map((entry) => (
                    <tr key={entry.id}>
                      <td className="py-3 pr-3 font-sans text-[#9AA3AE] whitespace-nowrap">
                        {new Date(entry.date).toLocaleDateString('es-ES', {
                          day: '2-digit',
                          month: 'short',
                        })}
                      </td>
                      <td className="py-3 pr-3 text-[#F4F6F8]">
                        {entry.sets
                          .map((s) =>
                            ex.isWeighted
                              ? `${s.weight}×${s.reps}`
                              : `${s.reps}${ex.unit === 'seg' ? 's' : ''}`
                          )
                          .join(' · ')}
                      </td>
                      <td className="py-3 pr-3 text-right text-[#F4F6F8] whitespace-nowrap">
                        {ex.isWeighted ? `${entry.maxWeight} kg` : entry.totalReps}
                      </td>
                      {ex.isWeighted && (
                        <td className="py-3 text-right text-[#B8F02E] whitespace-nowrap">
                          {entry.totalVolume}
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Lista rápida de ejercicios */}
        <aside className="lg:col-span-4 rounded-3xl bg-[#16191D] border border-[#2A3038] p-4 space-y-2 max-h-[520px] overflow-y-auto">
          <p className="text-xs text-[#9AA3AE] px-2 pb-1">Ejercicios</p>
          {availableExercises.map(({ def, count }) => {
            const active = def.id === activeId;
            return (
              <button
                key={def.id}
                type="button"
                onClick={() => setSelectedId(def.id)}
                className={`w-full min-h-[48px] px-3 py-2.5 rounded-xl text-left flex items-center justify-between gap-2 transition cursor-pointer ${
                  active
                    ? 'bg-[#B8F02E] text-[#0E1012]'
                    : 'text-[#F4F6F8] hover:bg-[#1F242A]'
                }`}
              >
                <span className="text-sm font-medium truncate">{def.name}</span>
                <span
                  className={`font-mono-nums text-xs shrink-0 ${
                    active ? 'text-[#0E1012]/80' : 'text-[#9AA3AE]'
                  }`}
                >
                  {count > 0 ? count : '—'}
                </span>
              </button>
            );
          })}
        </aside>
      </div>
    </div>
  );
}
