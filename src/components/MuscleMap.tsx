import { MUSCLE_LABELS } from '../data/exercises';
import type { MuscleId } from '../types/fitness';

interface MuscleMapProps {
  primary: MuscleId[];
  secondary: MuscleId[];
  compact?: boolean;
}

const BASE = '#262C34';
const STROKE = '#111418';
const PRIMARY = '#B8F02E';
const SECONDARY = '#5D7920';

function getFill(id: MuscleId, primary: MuscleId[], secondary: MuscleId[]): string {
  if (primary.includes(id)) return PRIMARY;
  if (secondary.includes(id)) return SECONDARY;
  return BASE;
}

export function MuscleMap({ primary, secondary, compact = false }: MuscleMapProps) {
  const f = (id: MuscleId) => getFill(id, primary, secondary);
  const svgHeight = compact ? 132 : 176;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-center gap-6 sm:gap-8 py-1">
        {/* Vista frontal */}
        <div className="flex flex-col items-center gap-1.5">
          <svg
            viewBox="0 0 110 220"
            height={svgHeight}
            className="w-auto select-none"
            role="img"
            aria-label="Vista frontal de músculos activos"
          >
            {/* Cabeza y cuello */}
            <ellipse cx="55" cy="18" rx="11" ry="13" fill="#20252C" stroke={STROKE} strokeWidth="1.5" />
            <rect x="49" y="30" width="12" height="9" rx="3" fill="#20252C" />

            {/* Hombros (deltoides frontal/lateral) */}
            <ellipse cx="32" cy="49" rx="9" ry="11" transform="rotate(14 32 49)" fill={f('hombros')} stroke={STROKE} strokeWidth="1.5" />
            <ellipse cx="78" cy="49" rx="9" ry="11" transform="rotate(-14 78 49)" fill={f('hombros')} stroke={STROKE} strokeWidth="1.5" />

            {/* Pecho */}
            <path d="M38 42 Q55 39 72 42 L70 66 Q55 69 40 66 Z" fill={f('pecho')} stroke={STROKE} strokeWidth="1.5" />
            <line x1="55" y1="42" x2="55" y2="67" stroke={STROKE} strokeWidth="1.4" />

            {/* Bíceps */}
            <rect x="20" y="59" width="11" height="27" rx="5" transform="rotate(7 25.5 72.5)" fill={f('biceps')} stroke={STROKE} strokeWidth="1.5" />
            <rect x="79" y="59" width="11" height="27" rx="5" transform="rotate(-7 84.5 72.5)" fill={f('biceps')} stroke={STROKE} strokeWidth="1.5" />

            {/* Antebrazos */}
            <rect x="16" y="87" width="9" height="29" rx="4.5" transform="rotate(9 20.5 101.5)" fill={f('antebrazos')} stroke={STROKE} strokeWidth="1.5" />
            <rect x="85" y="87" width="9" height="29" rx="4.5" transform="rotate(-9 89.5 101.5)" fill={f('antebrazos')} stroke={STROKE} strokeWidth="1.5" />

            {/* Abdomen central */}
            <rect x="44" y="68" width="22" height="39" rx="5" fill={f('abdomen')} stroke={STROKE} strokeWidth="1.5" />
            <line x1="55" y1="69" x2="55" y2="106" stroke={STROKE} strokeWidth="1.2" />
            <line x1="45" y1="81" x2="65" y2="81" stroke={STROKE} strokeWidth="1.2" />
            <line x1="45" y1="94" x2="65" y2="94" stroke={STROKE} strokeWidth="1.2" />

            {/* Oblicuos */}
            <path d="M36 67 L43 68 L43 105 L37 100 Z" fill={f('oblicuos')} stroke={STROKE} strokeWidth="1.4" />
            <path d="M74 67 L67 68 L67 105 L73 100 Z" fill={f('oblicuos')} stroke={STROKE} strokeWidth="1.4" />

            {/* Pelvis */}
            <path d="M37 106 Q55 112 73 106 L71 119 Q55 126 39 119 Z" fill="#20252C" stroke={STROKE} strokeWidth="1.5" />

            {/* Cuádriceps */}
            <path d="M38 119 L53 121 L50 165 L39 164 Z" fill={f('cuadriceps')} stroke={STROKE} strokeWidth="1.5" />
            <path d="M72 119 L57 121 L60 165 L71 164 Z" fill={f('cuadriceps')} stroke={STROKE} strokeWidth="1.5" />

            {/* Rodillas */}
            <circle cx="44.5" cy="168" r="5" fill="#1C2026" stroke={STROKE} strokeWidth="1.2" />
            <circle cx="65.5" cy="168" r="5" fill="#1C2026" stroke={STROKE} strokeWidth="1.2" />

            {/* Pantorrillas (frontal) */}
            <path d="M39 174 L50 174 L48 209 L40 209 Z" fill={f('pantorrillas')} stroke={STROKE} strokeWidth="1.5" />
            <path d="M60 174 L71 174 L70 209 L62 209 Z" fill={f('pantorrillas')} stroke={STROKE} strokeWidth="1.5" />
          </svg>
          <span className="text-[11px] font-medium text-[#9AA3AE] tracking-wide">Frente</span>
        </div>

        {/* Vista trasera */}
        <div className="flex flex-col items-center gap-1.5">
          <svg
            viewBox="0 0 110 220"
            height={svgHeight}
            className="w-auto select-none"
            role="img"
            aria-label="Vista trasera de músculos activos"
          >
            {/* Cabeza y cuello */}
            <ellipse cx="55" cy="18" rx="11" ry="13" fill="#20252C" stroke={STROKE} strokeWidth="1.5" />

            {/* Trapecio */}
            <path d="M44 31 L66 31 L74 44 L55 52 L36 44 Z" fill={f('trapecio')} stroke={STROKE} strokeWidth="1.5" />

            {/* Deltoides posterior */}
            <ellipse cx="32" cy="49" rx="9" ry="11" transform="rotate(14 32 49)" fill={f('deltoides_post')} stroke={STROKE} strokeWidth="1.5" />
            <ellipse cx="78" cy="49" rx="9" ry="11" transform="rotate(-14 78 49)" fill={f('deltoides_post')} stroke={STROKE} strokeWidth="1.5" />

            {/* Espalda (dorsales) */}
            <path d="M36 46 L55 53 L74 46 L68 88 L42 88 Z" fill={f('espalda')} stroke={STROKE} strokeWidth="1.5" />
            <line x1="55" y1="53" x2="55" y2="88" stroke={STROKE} strokeWidth="1.3" />

            {/* Espalda baja */}
            <rect x="43" y="88" width="24" height="19" rx="4" fill={f('espalda_baja')} stroke={STROKE} strokeWidth="1.5" />

            {/* Tríceps */}
            <rect x="20" y="59" width="11" height="27" rx="5" transform="rotate(7 25.5 72.5)" fill={f('triceps')} stroke={STROKE} strokeWidth="1.5" />
            <rect x="79" y="59" width="11" height="27" rx="5" transform="rotate(-7 84.5 72.5)" fill={f('triceps')} stroke={STROKE} strokeWidth="1.5" />

            {/* Antebrazos */}
            <rect x="16" y="87" width="9" height="29" rx="4.5" transform="rotate(9 20.5 101.5)" fill={f('antebrazos')} stroke={STROKE} strokeWidth="1.5" />
            <rect x="85" y="87" width="9" height="29" rx="4.5" transform="rotate(-9 89.5 101.5)" fill={f('antebrazos')} stroke={STROKE} strokeWidth="1.5" />

            {/* Glúteos */}
            <path d="M37 107 Q46 105 55 109 L54 128 Q43 132 37 123 Z" fill={f('gluteos')} stroke={STROKE} strokeWidth="1.5" />
            <path d="M73 107 Q64 105 55 109 L56 128 Q67 132 73 123 Z" fill={f('gluteos')} stroke={STROKE} strokeWidth="1.5" />

            {/* Isquiotibiales */}
            <path d="M38 127 L53 129 L51 165 L39 164 Z" fill={f('isquios')} stroke={STROKE} strokeWidth="1.5" />
            <path d="M72 127 L57 129 L59 165 L71 164 Z" fill={f('isquios')} stroke={STROKE} strokeWidth="1.5" />

            {/* Pantorrillas */}
            <path d="M38 172 L51 172 L48 209 L40 209 Z" fill={f('pantorrillas')} stroke={STROKE} strokeWidth="1.5" />
            <path d="M59 172 L72 172 L70 209 L62 209 Z" fill={f('pantorrillas')} stroke={STROKE} strokeWidth="1.5" />
          </svg>
          <span className="text-[11px] font-medium text-[#9AA3AE] tracking-wide">Espalda</span>
        </div>
      </div>

      {/* Leyenda textual limpia (sin cápsulas) */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[#9AA3AE]">
        <div className="flex items-center gap-1.5">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#B8F02E]" aria-hidden="true" />
          <span className="text-[#F4F6F8]">
            Principal: {primary.map((m) => MUSCLE_LABELS[m]).join(', ')}
          </span>
        </div>
        {secondary.length > 0 && (
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#5D7920]" aria-hidden="true" />
            <span>Apoyo: {secondary.map((m) => MUSCLE_LABELS[m]).join(', ')}</span>
          </div>
        )}
      </div>
    </div>
  );
}
