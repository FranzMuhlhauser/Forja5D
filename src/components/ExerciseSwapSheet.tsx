import { ArrowLeftRight, X } from 'lucide-react';
import { getExerciseById, MUSCLE_LABELS } from '../data/exercises';
import { getSwapCandidates } from '../engine/routineEngine';
import type { ExerciseDefinition, UserProfile } from '../types/fitness';

interface ExerciseSwapSheetProps {
  open: boolean;
  currentExerciseId: string | null;
  profile: UserProfile;
  alreadyInDayIds: string[];
  onClose: () => void;
  onSelect: (newExercise: ExerciseDefinition) => void;
}

const EQUIP_LABELS = {
  mancuernas: 'Mancuernas',
  peso_corporal: 'Peso corporal',
  rueda: 'Rueda abdominal',
  pared: 'Pared',
};

export function ExerciseSwapSheet({
  open,
  currentExerciseId,
  profile,
  alreadyInDayIds,
  onClose,
  onSelect,
}: ExerciseSwapSheetProps) {
  if (!open || !currentExerciseId) return null;

  const current = getExerciseById(currentExerciseId);
  const candidates = getSwapCandidates(currentExerciseId, profile, alreadyInDayIds);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Cambiar ejercicio"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#16191D] border border-[#2A3038] overflow-hidden animate-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag handle en móvil */}
        <div className="sm:hidden flex justify-center pt-3">
          <div className="w-10 h-1.5 rounded-full bg-[#3A424D]" aria-hidden="true" />
        </div>

        <div className="px-5 pt-4 pb-3 flex items-start justify-between gap-3 border-b border-[#2A3038]">
          <div className="min-w-0">
            <p className="text-xs text-[#9AA3AE]">Cambiar ejercicio equivalente</p>
            <h3 className="font-display text-2xl font-bold text-[#F4F6F8] truncate mt-0.5">
              {current.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl flex items-center justify-center text-[#9AA3AE] hover:text-[#F4F6F8] hover:bg-[#1F242A] cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2.5">
          {candidates.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#9AA3AE]">
              No hay más equivalentes disponibles que eviten las molestias marcadas en tu perfil.
            </div>
          ) : (
            candidates.map((ex) => {
              const inDay = alreadyInDayIds.includes(ex.id);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => onSelect(ex)}
                  className="w-full text-left rounded-2xl bg-[#1F242A] border border-[#2A3038] hover:border-[#B8F02E] p-4 flex items-center justify-between gap-3 transition active:scale-[0.99] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-base text-[#F4F6F8] leading-snug">
                      {ex.name}
                    </p>
                    <p className="text-xs text-[#9AA3AE] mt-1">
                      {EQUIP_LABELS[ex.equipment]} ·{' '}
                      {ex.primaryMuscles.map((m) => MUSCLE_LABELS[m]).join(', ')}
                      {inDay ? ' · Ya en este día' : ''}
                    </p>
                  </div>
                  <span className="min-h-[40px] min-w-[40px] rounded-xl bg-[#16191D] text-[#B8F02E] flex items-center justify-center shrink-0">
                    <ArrowLeftRight className="w-4 h-4" />
                  </span>
                </button>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-[#2A3038] pb-safe">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[48px] rounded-xl bg-[#1F242A] text-sm font-semibold text-[#F4F6F8] hover:bg-[#272D35] transition cursor-pointer"
          >
            Mantener actual
          </button>
        </div>
      </div>
    </div>
  );
}
