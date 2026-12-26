import { useState } from 'react';
import type { ExerciseLogEntry } from '../types/fitness';

interface ProgressChartProps {
  logs: ExerciseLogEntry[];
  isWeighted: boolean;
  unit: 'reps' | 'seg';
}

type MetricMode = 'weight' | 'volume' | 'reps';

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
}

export function ProgressChart({ logs, isWeighted, unit }: ProgressChartProps) {
  const defaultMode: MetricMode = isWeighted ? 'weight' : 'reps';
  const [mode, setMode] = useState<MetricMode>(defaultMode);
  const activeMode: MetricMode = !isWeighted && mode !== 'reps' ? 'reps' : mode;

  if (logs.length === 0) {
    return (
      <div className="rounded-2xl bg-[#16191D] p-6 text-center text-sm text-[#9AA3AE]">
        Aún no hay registros para este ejercicio. Completa tu primera sesión para ver tu evolución.
      </div>
    );
  }

  const series = logs.slice(-12).map((entry) => ({
    label: formatShortDate(entry.date),
    value:
      activeMode === 'weight'
        ? entry.maxWeight
        : activeMode === 'volume'
          ? entry.totalVolume
          : entry.totalReps,
  }));

  const width = 340;
  const height = 160;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rawMax = Math.max(...series.map((p) => p.value), 1);
  const rawMin = Math.min(...series.map((p) => p.value));
  const minVal = rawMin === rawMax ? Math.max(0, rawMin - 2) : Math.max(0, Math.floor(rawMin * 0.85));
  const maxVal = rawMax === minVal ? minVal + 2 : Math.ceil(rawMax * 1.12);
  const range = Math.max(1, maxVal - minVal);

  const points = series.map((pt, i) => {
    const x =
      series.length === 1
        ? padLeft + plotW / 2
        : padLeft + (i / (series.length - 1)) * plotW;
    const y = padTop + plotH - ((pt.value - minVal) / range) * plotH;
    return { ...pt, x, y };
  });

  const polyline = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area =
    points.length > 1
      ? `M ${points[0].x.toFixed(1)},${padTop + plotH} L ${points
          .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
          .join(' L ')} L ${points[points.length - 1].x.toFixed(1)},${padTop + plotH} Z`
      : '';

  const valueSuffix =
    activeMode === 'weight'
      ? ' kg'
      : activeMode === 'volume'
        ? ' kg·rep'
        : unit === 'seg'
          ? ' s'
          : ' reps';

  const latest = series[series.length - 1].value;
  const first = series[0].value;
  const delta = Math.round((latest - first) * 10) / 10;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#9AA3AE]">Última marca</p>
          <p className="font-display text-3xl font-bold text-[#F4F6F8] tabular-nums leading-none mt-0.5">
            {latest}
            <span className="text-lg text-[#9AA3AE] font-sans font-medium ml-1">{valueSuffix.trim()}</span>
          </p>
          {series.length > 1 && (
            <p className="text-xs text-[#9AA3AE] mt-1 tabular-nums">
              {delta > 0 ? `+${delta}` : delta} {valueSuffix.trim()} desde el inicio ({series.length} sesiones)
            </p>
          )}
        </div>

        {isWeighted && (
          <div className="flex items-center gap-1 rounded-xl bg-[#0E1012] p-1 border border-[#2A3038]">
            <button
              type="button"
              onClick={() => setMode('weight')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === 'weight'
                  ? 'bg-[#B8F02E] text-[#0E1012]'
                  : 'text-[#9AA3AE] hover:text-[#F4F6F8]'
              }`}
            >
              Peso máx
            </button>
            <button
              type="button"
              onClick={() => setMode('volume')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === 'volume'
                  ? 'bg-[#B8F02E] text-[#0E1012]'
                  : 'text-[#9AA3AE] hover:text-[#F4F6F8]'
              }`}
            >
              Volumen
            </button>
            <button
              type="button"
              onClick={() => setMode('reps')}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === 'reps'
                  ? 'bg-[#B8F02E] text-[#0E1012]'
                  : 'text-[#9AA3AE] hover:text-[#F4F6F8]'
              }`}
            >
              Reps
            </button>
          </div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="Gráfico de progreso del ejercicio"
      >
        {/* Líneas guía */}
        {[0, 0.5, 1].map((t) => {
          const y = padTop + plotH * (1 - t);
          const v = Math.round(minVal + range * t);
          return (
            <g key={t}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#2A3038"
                strokeDasharray={t === 0 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={padLeft - 6}
                y={y + 4}
                textAnchor="end"
                className="fill-[#9AA3AE] text-[10px] font-mono"
              >
                {v}
              </text>
            </g>
          );
        })}

        {/* Área bajo la curva */}
        {area && (
          <path d={area} fill="#B8F02E" fillOpacity="0.12" />
        )}

        {/* Línea */}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#B8F02E"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        )}

        {/* Puntos y etiquetas */}
        {points.map((p, idx) => {
          const showLabel =
            points.length <= 5 ||
            idx === 0 ||
            idx === points.length - 1 ||
            idx === Math.floor(points.length / 2);
          return (
            <g key={`${p.label}-${idx}`}>
              <circle
                cx={p.x}
                cy={p.y}
                r={idx === points.length - 1 ? 5 : 3.5}
                fill={idx === points.length - 1 ? '#B8F02E' : '#16191D'}
                stroke="#B8F02E"
                strokeWidth="2"
              />
              {showLabel && (
                <text
                  x={p.x}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-[#9AA3AE] text-[10px]"
                >
                  {p.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
