import { Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { triggerSoftTap, triggerTimerAlert } from '../utils/alerts';

interface CircularTimerProps {
  initialSeconds: number;
  label: string;
  autoStart?: boolean;
  stepAdjustSeconds?: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onComplete?: () => void;
  size?: 'md' | 'lg';
  resetKey?: string | number;
}

export function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function CircularTimer({
  initialSeconds,
  label,
  autoStart = false,
  stepAdjustSeconds = 15,
  soundEnabled,
  vibrationEnabled,
  onComplete,
  size = 'lg',
  resetKey,
}: CircularTimerProps) {
  const [total, setTotal] = useState(initialSeconds);
  const [remaining, setRemaining] = useState(initialSeconds);
  const [running, setRunning] = useState(autoStart);
  const [finished, setFinished] = useState(false);
  const completedRef = useRef(false);

  useEffect(() => {
    setTotal(initialSeconds);
    setRemaining(initialSeconds);
    setRunning(autoStart);
    setFinished(false);
    completedRef.current = false;
  }, [initialSeconds, autoStart, resetKey]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          setFinished(true);
          if (!completedRef.current) {
            completedRef.current = true;
            triggerTimerAlert(soundEnabled, vibrationEnabled);
            onComplete?.();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, soundEnabled, vibrationEnabled, onComplete]);

  const progress = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0;
  const dim = size === 'lg' ? 216 : 168;
  const radius = size === 'lg' ? 92 : 70;
  const strokeW = size === 'lg' ? 10 : 8;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - progress);

  const handleToggle = () => {
    triggerSoftTap(vibrationEnabled);
    if (remaining === 0) {
      setRemaining(total);
      setFinished(false);
      completedRef.current = false;
      setRunning(true);
      return;
    }
    setRunning((r) => !r);
  };

  const handleReset = () => {
    triggerSoftTap(vibrationEnabled);
    setRunning(false);
    setTotal(initialSeconds);
    setRemaining(initialSeconds);
    setFinished(false);
    completedRef.current = false;
  };

  const handleAdjust = (delta: number) => {
    triggerSoftTap(vibrationEnabled);
    setFinished(false);
    completedRef.current = false;
    setRemaining((prev) => {
      const next = Math.max(0, prev + delta);
      setTotal((curr) => Math.max(curr, next));
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex items-center justify-center" style={{ width: dim, height: dim }}>
        <svg width={dim} height={dim} className="-rotate-90">
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            fill="none"
            stroke="#242A32"
            strokeWidth={strokeW}
          />
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            fill="none"
            stroke={finished ? '#F4F6F8' : '#B8F02E'}
            strokeWidth={strokeW}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-300 ease-linear"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
          <span className="text-xs font-medium text-[#9AA3AE] mb-1">
            {finished ? 'Tiempo cumplido' : label}
          </span>
          <span
            className={`font-mono-nums font-bold tracking-tight ${
              size === 'lg' ? 'text-5xl' : 'text-4xl'
            } ${finished ? 'text-[#B8F02E]' : 'text-[#F4F6F8]'}`}
          >
            {formatClock(remaining)}
          </span>
        </div>
      </div>

      {/* Controles táctiles grandes */}
      <div className="flex items-center justify-center gap-2.5 w-full max-w-xs">
        <button
          type="button"
          onClick={() => handleAdjust(-stepAdjustSeconds)}
          className="min-h-[48px] px-3.5 rounded-xl bg-[#1F242A] border border-[#2A3038] text-sm font-mono-nums font-semibold text-[#F4F6F8] hover:border-[#3A424D] active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
          aria-label={`Restar ${stepAdjustSeconds} segundos`}
        >
          -{stepAdjustSeconds}s
        </button>

        <button
          type="button"
          onClick={handleToggle}
          className="flex-1 min-h-[52px] px-5 rounded-xl bg-[#B8F02E] text-[#0E1012] font-semibold text-base flex items-center justify-center gap-2 hover:bg-[#C8F84E] active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
        >
          {running ? (
            <>
              <Pause className="w-5 h-5 fill-current" />
              Pausar
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              {remaining === 0 ? 'Repetir' : 'Iniciar'}
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleAdjust(stepAdjustSeconds)}
          className="min-h-[48px] px-3.5 rounded-xl bg-[#1F242A] border border-[#2A3038] text-sm font-mono-nums font-semibold text-[#F4F6F8] hover:border-[#3A424D] active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
          aria-label={`Sumar ${stepAdjustSeconds} segundos`}
        >
          +{stepAdjustSeconds}s
        </button>
      </div>

      <button
        type="button"
        onClick={handleReset}
        className="min-h-[44px] px-4 rounded-lg text-xs font-medium text-[#9AA3AE] hover:text-[#F4F6F8] flex items-center gap-1.5 transition cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Reiniciar reloj
      </button>
    </div>
  );
}
