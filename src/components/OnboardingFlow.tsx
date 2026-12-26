import { AlertTriangle, ArrowLeft, ArrowRight, Calendar, Check } from 'lucide-react';
import { useState } from 'react';
import { getTodayIsoDate, isValidIsoDate } from '../engine/routineEngine';
import type {
  FocusZone,
  Goal,
  InjuryKey,
  InjurySeverity,
  Level,
  SessionMinutes,
  UserProfile,
  WheelExperience,
} from '../types/fitness';

interface OnboardingFlowProps {
  initialProfile: UserProfile | null;
  initialStartDate?: string;
  isRetake: boolean;
  onComplete: (profile: UserProfile) => void;
  onCancel?: () => void;
  onGoogleSignIn?: () => void;
  googleLoading?: boolean;
}

const TOTAL_STEPS = 6;

const LEVEL_OPTIONS: { value: Level; title: string; desc: string }[] = [
  { value: 'principiante', title: 'Principiante', desc: 'Menos de 6 meses o retomando después de una pausa.' },
  { value: 'intermedio', title: 'Intermedio', desc: 'Entreno con constancia y manejo la técnica básica.' },
  { value: 'avanzado', title: 'Avanzado', desc: 'Controlo ejercicios exigentes y progreso con pausas y volumen.' },
];

const GOAL_OPTIONS: { value: Goal; title: string; desc: string }[] = [
  { value: 'tonificar', title: 'Tonificar', desc: 'Equilibrio entre músculo firme y resistencia (10–14 reps).' },
  { value: 'fuerza', title: 'Ganar fuerza', desc: 'Mayor carga y descansos más largos (6–10 reps).' },
  { value: 'perder_grasa', title: 'Perder grasa', desc: 'Mayor ritmo y descansos cortos (12–16 reps).' },
];

const TIME_OPTIONS: { value: SessionMinutes; title: string; desc: string }[] = [
  { value: 30, title: '30 minutos', desc: 'Sesión compacta y directa (incluye cuerda en días 1, 3 y 5).' },
  { value: 45, title: '45 minutos', desc: 'Balance ideal entre fuerza, volumen y recuperación.' },
  { value: 60, title: '60 minutos', desc: 'Mayor volumen con ejercicios accesorios adicionales.' },
];

const FOCUS_OPTIONS: { value: FocusZone; title: string; desc: string }[] = [
  { value: 'ninguna', title: 'Ninguna en particular', desc: 'Distribución pareja en todo el cuerpo.' },
  { value: 'piernas_gluteos', title: 'Piernas y glúteos', desc: 'Mayor prioridad en tren inferior.' },
  { value: 'pecho', title: 'Pecho', desc: 'Más énfasis en ejercicios de empuje.' },
  { value: 'espalda', title: 'Espalda', desc: 'Refuerzo en remos y postura.' },
  { value: 'hombros', title: 'Hombros', desc: 'Prioridad en deltoides y estabilidad.' },
  { value: 'brazos', title: 'Brazos', desc: 'Series extra para bíceps y tríceps.' },
  { value: 'abdomen', title: 'Abdomen', desc: 'Más trabajo de core y estabilidad.' },
];

const INJURY_OPTIONS: { value: InjuryKey; title: string; desc: string }[] = [
  { value: 'ninguna', title: 'Ninguna', desc: 'Sin molestias articulares ni lesiones actuales.' },
  { value: 'hombros', title: 'Hombros', desc: 'Evita aperturas, press sobre cabeza y saltos de cuerda.' },
  { value: 'espalda_baja', title: 'Espalda baja', desc: 'Evita bisagras cargadas, remos sin apoyo y cuerda.' },
  { value: 'rodillas', title: 'Rodillas', desc: 'Evita sentadillas profundas, zancadas y cuerda.' },
  { value: 'munecas', title: 'Muñecas', desc: 'Evita flexiones en suelo, curl supino y cuerda.' },
  { value: 'otra', title: 'Otra', desc: 'Especifica la zona para tenerla presente.' },
];

const WHEEL_OPTIONS: { value: WheelExperience; title: string; desc: string }[] = [
  { value: 'ninguna', title: 'Ninguna', desc: 'Empezaremos con ejercicios de core en suelo más seguros.' },
  { value: 'algo', title: 'Algo', desc: 'Incluirá rueda con recorrido parcial y controlado.' },
  { value: 'bastante', title: 'Bastante', desc: 'Habilita rodamientos completos desde rodillas.' },
];

export function OnboardingFlow({
  initialProfile,
  initialStartDate,
  isRetake,
  onComplete,
  onCancel,
  onGoogleSignIn,
  googleLoading,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<number>(isRetake ? 1 : 0);
  const [level, setLevel] = useState<Level | null>(initialProfile?.level ?? null);
  const [goal, setGoal] = useState<Goal | null>(initialProfile?.goal ?? null);
  const [sessionMinutes, setSessionMinutes] = useState<SessionMinutes | null>(
    initialProfile?.sessionMinutes ?? null
  );
  const [focusZone, setFocusZone] = useState<FocusZone | null>(
    initialProfile?.focusZone ?? null
  );
  const [injuries, setInjuries] = useState<InjuryKey[]>(
    initialProfile?.injuries?.length ? initialProfile.injuries : []
  );
  const [injurySeverity, setInjurySeverity] = useState<InjurySeverity>(
    initialProfile?.injurySeverity ?? 'leve'
  );
  const [otherInjuryNote, setOtherInjuryNote] = useState(initialProfile?.otherInjuryNote ?? '');
  const [omitRopeForOther, setOmitRopeForOther] = useState(
    initialProfile?.omitRopeForOther ?? true
  );
  const [wheelExperience, setWheelExperience] = useState<WheelExperience | null>(
    initialProfile?.wheelExperience ?? null
  );
  const [startDate, setStartDate] = useState<string>(
    initialProfile?.startDate && isValidIsoDate(initialProfile.startDate)
      ? initialProfile.startDate
      : initialStartDate && isValidIsoDate(initialStartDate)
        ? initialStartDate
        : getTodayIsoDate()
  );

  const toggleInjury = (key: InjuryKey) => {
    if (key === 'ninguna') {
      setInjuries(['ninguna']);
      return;
    }
    setInjuries((prev) => {
      const cleaned = prev.filter((k) => k !== 'ninguna');
      if (cleaned.includes(key)) {
        return cleaned.filter((k) => k !== key);
      }
      return [...cleaned, key];
    });
  };

  const canProceed = () => {
    if (step === 1) return level !== null;
    if (step === 2) return goal !== null;
    if (step === 3) return sessionMinutes !== null;
    if (step === 4) return focusZone !== null;
    if (step === 5) return injuries.length > 0;
    if (step === 6) return wheelExperience !== null;
    return true;
  };

  const handleNext = () => {
    if (!canProceed()) return;
    if (step < TOTAL_STEPS) {
      setStep((s) => s + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const hasDiscomfort = injuries.some((k) => k !== 'ninguna');
    onComplete({
      level: level!,
      goal: goal!,
      sessionMinutes: sessionMinutes!,
      focusZone: focusZone!,
      injuries: injuries.length ? injuries : ['ninguna'],
      ...(hasDiscomfort ? { injurySeverity } : {}),
      otherInjuryNote: otherInjuryNote.trim(),
      omitRopeForOther,
      wheelExperience: wheelExperience!,
      startDate: isValidIsoDate(startDate) ? startDate : getTodayIsoDate(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleBack = () => {
    if (step === (isRetake ? 1 : 0)) {
      onCancel?.();
      return;
    }
    setStep((s) => Math.max(0, s - 1));
  };

  // Pantalla de bienvenida
  if (step === 0) {
    return (
      <div className="min-h-screen bg-[#0E1012] text-[#F4F6F8] flex flex-col justify-between px-5 py-8 sm:py-12 max-w-2xl mx-auto animate-enter">
        <div className="flex items-center justify-between">
          <span className="font-display text-2xl font-extrabold tracking-tight text-[#F4F6F8]">
            Forja 5D
          </span>
          <span className="text-xs text-[#9AA3AE]">Sin servidor · Local</span>
        </div>

        <div className="my-10 space-y-6">
          <p className="text-sm font-medium text-[#B8F02E]">
            Mancuernas hasta 10 kg · Rueda abdominal · Cuerda
          </p>
          <h1
            className="font-display text-5xl sm:text-6xl font-extrabold leading-[0.98] tracking-tight text-[#F4F6F8]"
            style={{ textWrap: 'balance' }}
          >
            Tu rutina semanal de 5 días, armada a tu medida.
          </h1>
          <p className="text-base sm:text-lg text-[#9AA3AE] leading-relaxed max-w-xl">
            Responde 6 preguntas rápidas. Con reglas programadas creamos un plan para todo el cuerpo sin banco ni máquinas, listo para entrenar desde el celular con temporizadores e historial local.
          </p>

          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#2A3038]">
            <div>
              <p className="font-display text-3xl font-bold text-[#F4F6F8] tabular-nums">5</p>
              <p className="text-xs text-[#9AA3AE] mt-0.5">Días estructurados</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#F4F6F8] tabular-nums">10 kg</p>
              <p className="text-xs text-[#9AA3AE] mt-0.5">Tope por mancuerna</p>
            </div>
            <div>
              <p className="font-display text-3xl font-bold text-[#F4F6F8] tabular-nums">10 min</p>
              <p className="text-xs text-[#9AA3AE] mt-0.5">Cuerda días 1, 3 y 5</p>
            </div>
          </div>
        </div>

        <div className="space-y-3 pb-safe">
          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full min-h-[58px] rounded-2xl bg-[#B8F02E] text-[#0E1012] font-bold text-lg flex items-center justify-center gap-2 hover:bg-[#C8F84E] active:scale-[0.98] transition cursor-pointer"
          >
            Crear mi rutina
            <ArrowRight className="w-5 h-5" />
          </button>
          {onGoogleSignIn && (
            <button
              type="button"
              disabled={googleLoading}
              onClick={onGoogleSignIn}
              className="w-full min-h-[48px] rounded-2xl bg-[#16191D] border border-[#2A3038] text-[#F4F6F8] font-medium text-sm flex items-center justify-center gap-2 hover:border-[#3A424D] transition disabled:opacity-50 cursor-pointer"
            >
              {googleLoading ? 'Conectando con Google...' : 'Ya tengo cuenta · Entrar con Google'}
            </button>
          )}
          <p className="text-xs text-center text-[#9AA3AE]">
            Se guarda en tu navegador y puedes sincronizar tu progreso con Google.
          </p>
        </div>
      </div>
    );
  }

  const pct = (step / TOTAL_STEPS) * 100;

  return (
    <div className="min-h-screen bg-[#0E1012] text-[#F4F6F8] flex flex-col max-w-2xl mx-auto px-5 pt-5 pb-8">
      {/* Cabecera compacta + progreso */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleBack}
            className="min-h-[44px] min-w-[44px] -ml-2 rounded-xl flex items-center justify-center text-[#9AA3AE] hover:text-[#F4F6F8] hover:bg-[#16191D] transition cursor-pointer"
            aria-label="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <span className="text-xs font-medium text-[#9AA3AE] tabular-nums">
            Pregunta {step} de {TOTAL_STEPS}
          </span>

          {isRetake && onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[44px] px-2 text-xs font-medium text-[#9AA3AE] hover:text-[#F4F6F8] cursor-pointer whitespace-nowrap"
            >
              Cancelar
            </button>
          ) : (
            <div className="w-[44px]" aria-hidden="true" />
          )}
        </div>

        <div className="h-1.5 w-full rounded-full bg-[#1F242A] overflow-hidden">
          <div
            className="h-full bg-[#B8F02E] transition-all duration-300 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Pregunta actual */}
      <div key={step} className="flex-1 flex flex-col justify-center py-8 animate-enter">
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-[#F4F6F8]">
                ¿Cuál es tu nivel actual?
              </h2>
              <p className="text-sm text-[#9AA3AE]">
                Ajustamos el peso inicial, las variantes y el volumen de series.
              </p>
            </div>
            <div className="space-y-3">
              {LEVEL_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  selected={level === opt.value}
                  title={opt.title}
                  desc={opt.desc}
                  onClick={() => setLevel(opt.value)}
                />
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-[#F4F6F8]">
                ¿Cuál es tu objetivo principal?
              </h2>
              <p className="text-sm text-[#9AA3AE]">
                Define repeticiones, descansos y exigencia de cada serie.
              </p>
            </div>
            <div className="space-y-3">
              {GOAL_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  selected={goal === opt.value}
                  title={opt.title}
                  desc={opt.desc}
                  onClick={() => setGoal(opt.value)}
                />
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-[#F4F6F8]">
                ¿Cuánto tiempo tienes por sesión?
              </h2>
              <p className="text-sm text-[#9AA3AE]">
                Los 10 minutos de cuerda en días 1, 3 y 5 cuentan dentro de este tiempo.
              </p>
            </div>
            <div className="space-y-3">
              {TIME_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  selected={sessionMinutes === opt.value}
                  title={opt.title}
                  desc={opt.desc}
                  onClick={() => setSessionMinutes(opt.value)}
                />
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-[#F4F6F8]">
                ¿Qué zona quieres priorizar?
              </h2>
              <p className="text-sm text-[#9AA3AE]">
                Daremos un poco más de trabajo a esa área sin descuidar el resto.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FOCUS_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  selected={focusZone === opt.value}
                  title={opt.title}
                  desc={opt.desc}
                  onClick={() => setFocusZone(opt.value)}
                  compact
                />
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-5">
            <div className="space-y-2">
              <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-[#F4F6F8]">
                ¿Tienes alguna molestia o lesión?
              </h2>
              <p className="text-sm text-[#9AA3AE]">
                Puedes marcar varias. Evitaremos ejercicios que carguen esa zona, incluida la cuerda.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {INJURY_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  selected={injuries.includes(opt.value)}
                  title={opt.title}
                  desc={opt.desc}
                  onClick={() => toggleInjury(opt.value)}
                  multi
                  compact
                />
              ))}
            </div>

            {injuries.includes('otra') && (
              <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-4 space-y-3">
                <label className="block text-sm font-medium text-[#F4F6F8]" htmlFor="otra-molestia">
                  Describe brevemente la zona o molestia (opcional)
                </label>
                <input
                  id="otra-molestia"
                  type="text"
                  value={otherInjuryNote}
                  onChange={(e) => setOtherInjuryNote(e.target.value)}
                  placeholder="Ej. tobillo izquierdo, codo, cuello..."
                  className="w-full min-h-[48px] rounded-xl bg-[#0E1012] border border-[#2A3038] px-4 text-sm text-[#F4F6F8] placeholder:text-[#6B7480] focus:outline-none focus:border-[#B8F02E]"
                />
                <label className="flex items-start gap-3 cursor-pointer select-none pt-1">
                  <input
                    type="checkbox"
                    checked={omitRopeForOther}
                    onChange={(e) => setOmitRopeForOther(e.target.checked)}
                    className="mt-1 h-5 w-5 accent-[#B8F02E] rounded"
                  />
                  <span className="text-xs text-[#9AA3AE] leading-relaxed">
                    Omitir también la cuerda para evitar impacto hasta consultar a un profesional.
                  </span>
                </label>
              </div>
            )}

            {injuries.some((k) => k !== 'ninguna') && (
              <div className="space-y-3">
                <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-4 space-y-2.5">
                  <p className="text-xs font-medium text-[#F4F6F8]">
                    ¿Qué tan intensa es la molestia?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setInjurySeverity('leve')}
                      className={`min-h-[46px] rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        injurySeverity === 'leve'
                          ? 'bg-[#1C2312] border-[#B8F02E] text-[#B8F02E]'
                          : 'bg-[#0E1012] border-[#2A3038] text-[#9AA3AE]'
                      }`}
                    >
                      Molestia leve
                    </button>
                    <button
                      type="button"
                      onClick={() => setInjurySeverity('aguda')}
                      className={`min-h-[46px] rounded-xl border text-xs font-semibold transition cursor-pointer ${
                        injurySeverity === 'aguda'
                          ? 'bg-[#2A1D1B] border-[#F87171] text-[#F87171]'
                          : 'bg-[#0E1012] border-[#2A3038] text-[#9AA3AE]'
                      }`}
                    >
                      Dolor agudo
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#1E1A11] border border-[#F5B731]/35 p-4 flex items-start gap-3 text-xs text-[#F4F6F8] leading-relaxed">
                  <AlertTriangle className="w-4 h-4 text-[#F5B731] shrink-0 mt-0.5" />
                  <span>
                    {injurySeverity === 'aguda'
                      ? 'Con dolor agudo te recomendamos pausar cualquier movimiento que lo despierte y consultar a un médico o fisioterapeuta antes de entrenar.'
                      : 'Adaptaremos tu rutina para reducir carga en esa zona. Si aparece dolor durante una sesión, podrás omitir el ejercicio por hoy.'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {step === 6 && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-[#F4F6F8]">
                ¿Qué experiencia tienes con la rueda abdominal?
              </h2>
              <p className="text-sm text-[#9AA3AE]">
                Nos ayuda a elegir la progresión más segura para tu abdomen y espalda baja.
              </p>
            </div>
            <div className="space-y-3">
              {WHEEL_OPTIONS.map((opt) => (
                <OptionCard
                  key={opt.value}
                  selected={wheelExperience === opt.value}
                  title={opt.title}
                  desc={opt.desc}
                  onClick={() => setWheelExperience(opt.value)}
                />
              ))}
            </div>

            <div className="rounded-2xl bg-[#16191D] border border-[#2A3038] p-4 space-y-2.5">
              <label
                htmlFor="start-date-input"
                className="flex items-center gap-2 text-sm font-medium text-[#F4F6F8]"
              >
                <Calendar className="w-4 h-4 text-[#B8F02E]" />
                ¿Cuándo comienzas con la rutina?
              </label>
              <input
                id="start-date-input"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[48px] rounded-xl bg-[#0E1012] border border-[#2A3038] px-4 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#B8F02E] [color-scheme:dark]"
              />
              <p className="text-xs text-[#9AA3AE]">
                Lo usamos para contar tu semana actual y sugerirte una semana de descarga cada 5 semanas.
              </p>
            </div>

            {isRetake && (
              <p className="text-xs text-[#9AA3AE]">
                Tu historial de pesos, repeticiones y sesiones anteriores se conservará intacto.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Acción inferior en zona del pulgar */}
      <div className="pt-4 pb-safe">
        <button
          type="button"
          disabled={!canProceed()}
          onClick={handleNext}
          className="w-full min-h-[58px] rounded-2xl bg-[#B8F02E] text-[#0E1012] font-bold text-lg flex items-center justify-center gap-2 hover:bg-[#C8F84E] active:scale-[0.98] transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {step === TOTAL_STEPS ? (isRetake ? 'Actualizar mi rutina' : 'Armar mi rutina') : 'Siguiente'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

interface OptionCardProps {
  selected: boolean;
  title: string;
  desc: string;
  onClick: () => void;
  multi?: boolean;
  compact?: boolean;
}

function OptionCard({ selected, title, desc, onClick, multi, compact }: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left rounded-2xl border transition active:scale-[0.99] cursor-pointer flex items-center justify-between gap-4 ${
        compact ? 'min-h-[68px] p-4' : 'min-h-[76px] px-5 py-4'
      } ${
        selected
          ? 'bg-[#1C2312] border-[#B8F02E] text-[#F4F6F8]'
          : 'bg-[#16191D] border-[#2A3038] text-[#F4F6F8] hover:border-[#3A424D]'
      }`}
    >
      <div className="min-w-0">
        <p className="font-semibold text-base leading-snug">{title}</p>
        <p className="text-xs sm:text-sm text-[#9AA3AE] mt-0.5 leading-snug">{desc}</p>
      </div>
      <span
        className={`h-6 w-6 shrink-0 flex items-center justify-center border transition ${
          multi ? 'rounded-md' : 'rounded-full'
        } ${
          selected
            ? 'bg-[#B8F02E] border-[#B8F02E] text-[#0E1012]'
            : 'border-[#3A424D] bg-transparent'
        }`}
        aria-hidden="true"
      >
        {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
      </span>
    </button>
  );
}
