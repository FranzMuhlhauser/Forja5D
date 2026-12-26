import { Pause, Play, Volume2, X } from 'lucide-react';
import {
  MUSIC_TRACK_META,
  resolveTrackForPhase,
  type MusicTrack,
} from '../utils/workoutMusic';

export type WorkoutMusicPhase = 'warmup' | 'exercise' | 'rope' | 'stretches';

interface MusicSheetProps {
  open: boolean;
  playing: boolean;
  track: MusicTrack;
  volume: number;
  phase: WorkoutMusicPhase;
  phaseLabel?: string;
  onClose: () => void;
  onTogglePlay: () => void;
  onSelectTrack: (track: MusicTrack) => void;
  onChangeVolume: (volume: number) => void;
}

export function MusicSheet({
  open,
  playing,
  track,
  volume,
  phase,
  phaseLabel,
  onClose,
  onTogglePlay,
  onSelectTrack,
  onChangeVolume,
}: MusicSheetProps) {
  if (!open) return null;

  const resolvedTrack = resolveTrackForPhase(track, phase);
  const resolvedLabel = MUSIC_TRACK_META[resolvedTrack].label;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Música de entrenamiento"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 space-y-4 animate-sheet pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-[#B8F02E] font-medium">
              Audio integrado · Sin conexión
              {phaseLabel ? ` · ${phaseLabel}` : ''}
            </p>
            <h3 className="font-display text-2xl font-bold text-[#F4F6F8] mt-0.5">
              Música de sesión
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] -mr-2 rounded-xl flex items-center justify-center text-[#9AA3AE] hover:text-[#F4F6F8] cursor-pointer"
            aria-label="Cerrar música"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onTogglePlay}
          className={`w-full min-h-[48px] rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer ${
            playing
              ? 'bg-[#1F242A] border border-[#B8F02E] text-[#B8F02E]'
              : 'bg-[#B8F02E] text-[#0E1012] hover:bg-[#C8F84E]'
          }`}
        >
          {playing ? (
            <>
              <Pause className="w-4 h-4 fill-current" />
              Pausar música ({resolvedLabel})
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              Reproducir ({resolvedLabel})
            </>
          )}
        </button>

        <div className="space-y-2">
          <p className="text-xs text-[#9AA3AE]">Estilo musical</p>
          <div className="grid grid-cols-2 gap-2">
            {(['auto', 'chill', 'fuerza', 'calma'] as MusicTrack[]).map((t) => {
              const active = track === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => onSelectTrack(t)}
                  className={`text-left rounded-xl border p-2.5 transition cursor-pointer ${
                    active
                      ? 'bg-[#1C2312] border-[#B8F02E]'
                      : 'bg-[#0E1012] border-[#2A3038] hover:border-[#3A424D]'
                  }`}
                >
                  <p className={`text-xs font-bold ${active ? 'text-[#B8F02E]' : 'text-[#F4F6F8]'}`}>
                    {MUSIC_TRACK_META[t].label}
                  </p>
                  <p className="text-[10px] text-[#9AA3AE] leading-snug mt-0.5">
                    {MUSIC_TRACK_META[t].desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9AA3AE] inline-flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-[#B8F02E]" />
              Volumen
            </span>
            <span className="font-mono-nums font-semibold text-[#F4F6F8]">
              {Math.round(volume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(volume * 100)}
            onChange={(e) => onChangeVolume(Number(e.target.value) / 100)}
            className="w-full accent-[#B8F02E] cursor-pointer"
            aria-label="Volumen de la música"
          />
        </div>

        <p className="text-[11px] text-[#9AA3AE] leading-relaxed">
          Las alertas del temporizador siguen sonando sobre la música. Si prefieres Spotify o YouTube Music, simplemente deja esta música en pausa.
        </p>
      </div>
    </div>
  );
}
