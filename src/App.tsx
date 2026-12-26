import { onAuthStateChanged, type User } from 'firebase/auth';
import { CalendarDays, Cloud, Dumbbell, LineChart, Music, Settings } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ExerciseSwapSheet } from './components/ExerciseSwapSheet';
import { MusicSheet, type WorkoutMusicPhase } from './components/MusicSheet';
import { OnboardingFlow } from './components/OnboardingFlow';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';
import { WeeklyPlanView } from './components/WeeklyPlanView';
import { WorkoutModeView } from './components/WorkoutModeView';
import { getExerciseById } from './data/exercises';
import {
  generateWorkoutPlan,
  getEffectiveDay,
  getTodayIsoDate,
  isValidIsoDate,
} from './engine/routineEngine';
import {
  saveUserStateToCloud,
  signInWithGoogle,
  signOutFromGoogle,
  syncLocalAndCloudOnSignIn,
  uploadLogsBatchToCloud,
} from './lib/cloudSync';
import { auth, isQuotaExceededError } from './lib/firebase';
import type {
  ActiveDraftSession,
  AppSettings,
  AppState,
  AppView,
  ExerciseDefinition,
  ExerciseLogEntry,
  ReadinessLevel,
  SetRecord,
  UserProfile,
} from './types/fitness';
import { triggerSoftTap } from './utils/alerts';
import {
  clearAppState,
  createDefaultState,
  loadAppState,
  saveAppState,
} from './utils/storage';
import {
  resolveTrackForPhase,
  workoutMusic,
  type MusicTrack,
} from './utils/workoutMusic';

interface SwapContext {
  dayNumber: 1 | 2 | 3 | 4 | 5;
  slotId: string;
  exerciseId: string;
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const stateRef = useRef<AppState>(state);
  const [view, setView] = useState<AppView>('plan');
  const [selectedDay, setSelectedDay] = useState<1 | 2 | 3 | 4 | 5>(() => {
    const loaded = loadAppState();
    if (loaded.draft) return loaded.draft.dayNumber;
    const firstPending = ([1, 2, 3, 4, 5] as const).find(
      (d) => !loaded.weekly.completedDays.includes(d)
    );
    return firstPending ?? 1;
  });
  const [retakingQuiz, setRetakingQuiz] = useState(false);
  const [swapCtx, setSwapCtx] = useState<SwapContext | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  // Firebase Auth & cloud sync state
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const cloudDocReadyRef = useRef(false);

  // Estado global de música integrada (persistente entre vistas)
  const [musicOpen, setMusicOpen] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [workoutPhase, setWorkoutPhase] = useState<WorkoutMusicPhase>('warmup');
  const [musicTrack, setMusicTrack] = useState<MusicTrack>(() => {
    try {
      const raw = window.localStorage.getItem('forja_music_track');
      if (raw === 'auto' || raw === 'chill' || raw === 'fuerza' || raw === 'calma') return raw;
    } catch {
      // ignore storage errors
    }
    return 'auto';
  });
  const [musicVolume, setMusicVolume] = useState<number>(() => {
    try {
      const raw = Number(window.localStorage.getItem('forja_music_volume'));
      if (Number.isFinite(raw) && raw >= 0 && raw <= 1) return raw;
    } catch {
      // ignore storage errors
    }
    return 0.35;
  });

  const activeMusicPhase: WorkoutMusicPhase = view === 'workout' ? workoutPhase : 'exercise';

  useEffect(() => {
    workoutMusic.setTrack(resolveTrackForPhase(musicTrack, activeMusicPhase));
    workoutMusic.setVolume(musicVolume);
  }, [musicTrack, activeMusicPhase, musicVolume]);

  useEffect(() => {
    try {
      window.localStorage.setItem('forja_music_track', musicTrack);
      window.localStorage.setItem('forja_music_volume', String(musicVolume));
    } catch {
      // ignore storage errors
    }
  }, [musicTrack, musicVolume]);

  useEffect(() => {
    return () => {
      workoutMusic.stop();
    };
  }, []);

  const handleToggleMusicPlay = useCallback(() => {
    triggerSoftTap(stateRef.current.settings.vibrationEnabled);
    if (musicPlaying) {
      workoutMusic.stop();
      setMusicPlaying(false);
    } else {
      const resolved = resolveTrackForPhase(musicTrack, activeMusicPhase);
      workoutMusic.start(resolved, musicVolume);
      setMusicPlaying(true);
    }
  }, [musicPlaying, musicTrack, activeMusicPhase, musicVolume]);

  const handleSelectMusicTrack = useCallback(
    (track: MusicTrack) => {
      triggerSoftTap(stateRef.current.settings.vibrationEnabled);
      setMusicTrack(track);
      if (musicPlaying) {
        workoutMusic.setTrack(resolveTrackForPhase(track, activeMusicPhase));
      }
    },
    [musicPlaying, activeMusicPhase]
  );

  const handleChangeMusicVolume = useCallback((volume: number) => {
    setMusicVolume(volume);
    workoutMusic.setVolume(volume);
  }, []);

  useEffect(() => {
    stateRef.current = state;
    saveAppState(state);
  }, [state]);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const performCloudMerge = useCallback(
    async (user: User, silent = false) => {
      setSyncStatus('syncing');
      try {
        const merged = await syncLocalAndCloudOnSignIn(user.uid, stateRef.current);
        cloudDocReadyRef.current = true;
        setState(merged);
        setSyncStatus('synced');
        if (!silent) {
          notify('Progreso sincronizado con tu cuenta de Google.');
        }
      } catch (err) {
        setSyncStatus('error');
        if (isQuotaExceededError(err)) {
          notify('Límite diario de la nube alcanzado. Tus datos siguen seguros localmente.');
        } else if (!silent) {
          notify('No se pudo sincronizar ahora. Tu progreso sigue guardado en este navegador.');
        }
      }
    },
    [notify]
  );

  // Escuchar sesión de Google al iniciar
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      if (user) {
        void performCloudMerge(user, true);
      } else {
        cloudDocReadyRef.current = false;
        setSyncStatus('idle');
      }
    });
    return () => unsub();
  }, [performCloudMerge]);

  const persistStateCloud = useCallback(
    (nextState: AppState, newLogs?: ExerciseLogEntry[]) => {
      const uid = auth.currentUser?.uid;
      if (!uid) return;
      setSyncStatus('syncing');
      const isNew = !cloudDocReadyRef.current;
      void (async () => {
        try {
          await saveUserStateToCloud(uid, nextState, isNew);
          cloudDocReadyRef.current = true;
          if (newLogs && newLogs.length > 0) {
            await uploadLogsBatchToCloud(uid, newLogs);
          }
          setSyncStatus('synced');
        } catch (err) {
          setSyncStatus('error');
          if (isQuotaExceededError(err)) {
            notify('Límite diario de la nube alcanzado. Se guardó localmente.');
          }
        }
      })();
    },
    [notify]
  );

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    try {
      const user = await signInWithGoogle();
      setAuthUser(user);
      await performCloudMerge(user, false);
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        notify('Inicio de sesión cancelado.');
      } else {
        notify('No se pudo iniciar sesión con Google. Intenta nuevamente.');
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await signOutFromGoogle();
      cloudDocReadyRef.current = false;
      setSyncStatus('idle');
      notify('Sesión de Google cerrada. Tus datos locales siguen en este dispositivo.');
    } catch {
      notify('No se pudo cerrar sesión. Intenta nuevamente.');
    }
  };

  const handleManualSync = async () => {
    if (!authUser) return;
    await performCloudMerge(authUser, false);
  };

  const handleCompleteOnboarding = (profile: UserProfile) => {
    const startDate = isValidIsoDate(profile.startDate) ? profile.startDate : getTodayIsoDate();
    const normalizedProfile: UserProfile = { ...profile, startDate };
    const plan = generateWorkoutPlan(normalizedProfile);
    const nextState: AppState = {
      ...stateRef.current,
      profile: normalizedProfile,
      plan,
      startDate,
      draft: null,
      // Si repite el cuestionario se conserva TODO el historial y semanas completadas
      weekly: retakingQuiz
        ? stateRef.current.weekly
        : {
            completedDays: [],
            completedWeeks: 0,
            lastResetAt: new Date().toISOString(),
          },
    };
    setState(nextState);
    persistStateCloud(nextState);
    setRetakingQuiz(false);
    setView('plan');
    notify(
      retakingQuiz
        ? 'Rutina actualizada con tus nuevas respuestas. Tu historial sigue intacto.'
        : 'Tu rutina de 5 días está lista.'
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleDayComplete = (dayNumber: 1 | 2 | 3 | 4 | 5) => {
    const prev = stateRef.current;
    const exists = prev.weekly.completedDays.includes(dayNumber);
    const nextDays = exists
      ? prev.weekly.completedDays.filter((d) => d !== dayNumber)
      : [...prev.weekly.completedDays, dayNumber].sort((a, b) => a - b);
    const nextState: AppState = {
      ...prev,
      weekly: { ...prev.weekly, completedDays: nextDays },
    };
    setState(nextState);
    persistStateCloud(nextState);
  };

  const handleResetWeek = () => {
    const prev = stateRef.current;
    const finishedAllFive = prev.weekly.completedDays.length >= 5;
    const nextState: AppState = {
      ...prev,
      weekly: {
        completedDays: [],
        completedWeeks: finishedAllFive
          ? prev.weekly.completedWeeks + 1
          : prev.weekly.completedWeeks,
        lastResetAt: new Date().toISOString(),
      },
      draft: null,
    };
    setState(nextState);
    persistStateCloud(nextState);
    notify('Semana reiniciada. Tu historial de ejercicios se conserva.');
  };

  const handleToggleDeload = (active: boolean) => {
    const prev = stateRef.current;
    const nextState: AppState = {
      ...prev,
      settings: { ...prev.settings, deloadMode: active },
    };
    setState(nextState);
    persistStateCloud(nextState);
    notify(
      active
        ? 'Semana de descarga activada (−1 serie y −20% peso sugerido).'
        : 'Semana de descarga desactivada. Volviste a tu plan completo.'
    );
  };

  const handleSetReadiness = (level: ReadinessLevel) => {
    const prev = stateRef.current;
    const nextState: AppState = {
      ...prev,
      readiness: { date: getTodayIsoDate(), level },
    };
    setState(nextState);
    persistStateCloud(nextState);
  };

  const handleUpdateStartDate = (isoDate: string) => {
    if (!isValidIsoDate(isoDate)) return;
    const prev = stateRef.current;
    const nextState: AppState = {
      ...prev,
      startDate: isoDate,
      profile: prev.profile ? { ...prev.profile, startDate: isoDate } : null,
    };
    setState(nextState);
    persistStateCloud(nextState);
    notify('Fecha de inicio actualizada.');
  };

  const handleStartWorkout = (dayNumber: 1 | 2 | 3 | 4 | 5) => {
    setSelectedDay(dayNumber);
    setView('workout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateDraft = useCallback((draft: ActiveDraftSession) => {
    setState((prev) => {
      if (
        prev.draft &&
        prev.draft.dayNumber === draft.dayNumber &&
        prev.draft.stepIndex === draft.stepIndex &&
        JSON.stringify(prev.draft.setsBySlot) === JSON.stringify(draft.setsBySlot) &&
        JSON.stringify(prev.draft.skippedSlotIds ?? []) === JSON.stringify(draft.skippedSlotIds ?? [])
      ) {
        return prev;
      }
      return { ...prev, draft };
    });
  }, []);

  const handleFinishWorkout = (
    setsBySlot: Record<string, SetRecord[]>,
    skippedSlotIds: string[]
  ) => {
    const prev = stateRef.current;
    if (!prev.plan) return;
    const rawDay = prev.plan.days.find((d) => d.dayNumber === selectedDay);
    if (!rawDay) return;
    const day = getEffectiveDay(rawDay, prev.settings.deloadMode);

    const now = new Date().toISOString();
    const newLogs: ExerciseLogEntry[] = [];

    day.exercises.forEach((pe) => {
      if (skippedSlotIds.includes(pe.slotId)) return;
      const recorded = setsBySlot[pe.slotId];
      if (!recorded) return;
      const doneSets = recorded.filter((s) => s.done);
      if (doneSets.length === 0) return;

      const ex = getExerciseById(pe.exerciseId);
      const maxWeight = Math.max(...doneSets.map((s) => s.weight));
      const totalVolume =
        Math.round(doneSets.reduce((sum, s) => sum + s.weight * s.reps, 0) * 10) / 10;
      const totalReps = doneSets.reduce((sum, s) => sum + s.reps, 0);

      newLogs.push({
        id: `${Date.now()}_${pe.slotId}`,
        date: now,
        dayNumber: day.dayNumber,
        exerciseId: ex.id,
        exerciseName: ex.name,
        unit: pe.unit,
        isWeighted: ex.isWeighted,
        sets: recorded,
        maxWeight,
        totalVolume,
        totalReps,
        targetMin: pe.targetMin,
        targetMax: pe.targetMax,
        deloadSession: prev.settings.deloadMode,
      });
    });

    const completed = prev.weekly.completedDays.includes(day.dayNumber)
      ? prev.weekly.completedDays
      : [...prev.weekly.completedDays, day.dayNumber].sort((a, b) => a - b);

    const nextState: AppState = {
      ...prev,
      history: [...prev.history, ...newLogs],
      weekly: { ...prev.weekly, completedDays: completed },
      draft: null,
    };

    setState(nextState);
    persistStateCloud(nextState, newLogs);

    const nextPending = ([1, 2, 3, 4, 5] as const).find(
      (d) => d !== day.dayNumber && !prev.weekly.completedDays.includes(d)
    );
    if (nextPending) setSelectedDay(nextPending);
    setView('plan');
    notify(
      newLogs.length > 0
        ? `Día ${day.dayNumber} completado. Se guardaron ${newLogs.length} ejercicios en tu historial.`
        : `Día ${day.dayNumber} marcado como completado.`
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const applySwapToSlot = (
    dayNumber: 1 | 2 | 3 | 4 | 5,
    slotId: string,
    newEx: ExerciseDefinition
  ) => {
    const prev = stateRef.current;
    if (!prev.plan || !prev.profile) return;
    const profile = prev.profile;
    const goalAdj = profile.goal === 'fuerza' ? 1 : profile.goal === 'perder_grasa' ? -1 : 0;
    const newWeight = newEx.isWeighted
      ? Math.min(10, Math.max(0, Math.round((newEx.baseWeight[profile.level] + goalAdj) * 2) / 2))
      : 0;

    const nextDays = prev.plan.days.map((d) => {
      if (d.dayNumber !== dayNumber) return d;
      return {
        ...d,
        exercises: d.exercises.map((pe) => {
          if (pe.slotId !== slotId) return pe;
          return {
            ...pe,
            exerciseId: newEx.id,
            unit: newEx.unit,
            suggestedWeight: newWeight,
            tempo: newEx.defaultTempo ?? pe.tempo,
          };
        }),
      };
    });

    let nextDraft = prev.draft;
    if (nextDraft && nextDraft.dayNumber === dayNumber) {
      const cleaned = { ...nextDraft.setsBySlot };
      delete cleaned[slotId];
      nextDraft = { ...nextDraft, setsBySlot: cleaned };
    }

    const nextState: AppState = {
      ...prev,
      plan: { ...prev.plan, days: nextDays },
      draft: nextDraft,
    };

    setState(nextState);
    persistStateCloud(nextState);
    notify(`Cambiado por ${newEx.name}.`);
  };

  const handleSwapSelect = (newEx: ExerciseDefinition) => {
    if (!swapCtx) return;
    applySwapToSlot(swapCtx.dayNumber, swapCtx.slotId, newEx);
    setSwapCtx(null);
  };

  const handleDirectSwap = (
    dayNumber: 1 | 2 | 3 | 4 | 5,
    slotId: string,
    newExerciseId: string
  ) => {
    const newEx = getExerciseById(newExerciseId);
    applySwapToSlot(dayNumber, slotId, newEx);
  };

  const handleUpdateSettings = (settings: AppSettings) => {
    const nextState: AppState = { ...stateRef.current, settings };
    setState(nextState);
    persistStateCloud(nextState);
  };

  const handleClearAll = () => {
    workoutMusic.stop();
    setMusicPlaying(false);
    clearAppState();
    setState(createDefaultState());
    setSelectedDay(1);
    setRetakingQuiz(false);
    setView('plan');
    notify('Datos locales eliminados.');
  };

  // Mostrar cuestionario si aún no hay perfil o si eligió repetirlo
  if (!state.profile || !state.plan || retakingQuiz) {
    return (
      <>
        <OnboardingFlow
          initialProfile={state.profile}
          initialStartDate={state.startDate}
          isRetake={retakingQuiz}
          onComplete={handleCompleteOnboarding}
          onCancel={retakingQuiz ? () => setRetakingQuiz(false) : undefined}
          onGoogleSignIn={!retakingQuiz ? handleGoogleSignIn : undefined}
          googleLoading={googleLoading}
        />
        {toast && (
          <div
            role="status"
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#192014] border border-[#B8F02E] px-4 py-2.5 text-xs sm:text-sm text-[#F4F6F8] shadow-xl max-w-[92vw]"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  const rawActiveDayObj =
    state.plan.days.find((d) => d.dayNumber === selectedDay) ?? state.plan.days[0];
  const activeDayObj = getEffectiveDay(rawActiveDayObj, state.settings.deloadMode);

  const swapDayObj = swapCtx
    ? state.plan.days.find((d) => d.dayNumber === swapCtx.dayNumber) ?? null
    : null;

  const todayReadinessLevel =
    state.readiness && state.readiness.date === getTodayIsoDate()
      ? state.readiness.level
      : null;

  // Modo entrenamiento a pantalla completa
  if (view === 'workout') {
    return (
      <>
        <WorkoutModeView
          day={activeDayObj}
          profile={state.profile}
          history={state.history}
          settings={state.settings}
          draft={state.draft}
          readinessLevel={todayReadinessLevel}
          onUpdateDraft={handleUpdateDraft}
          onExit={() => {
            setView('plan');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onFinishWorkout={handleFinishWorkout}
          onOpenSwap={(dayNumber, slotId, exerciseId) =>
            setSwapCtx({ dayNumber, slotId, exerciseId })
          }
          onDirectSwap={handleDirectSwap}
          musicPlaying={musicPlaying}
          onOpenMusic={() => setMusicOpen(true)}
          onPhaseChange={setWorkoutPhase}
        />

        <ExerciseSwapSheet
          open={Boolean(swapCtx)}
          currentExerciseId={swapCtx?.exerciseId ?? null}
          profile={state.profile}
          alreadyInDayIds={swapDayObj ? swapDayObj.exercises.map((e) => e.exerciseId) : []}
          onClose={() => setSwapCtx(null)}
          onSelect={handleSwapSelect}
        />

        <MusicSheet
          open={musicOpen}
          playing={musicPlaying}
          track={musicTrack}
          volume={musicVolume}
          phase={activeMusicPhase}
          phaseLabel={
            workoutPhase === 'warmup'
              ? 'Calentamiento'
              : workoutPhase === 'stretches'
                ? 'Estiramientos'
                : workoutPhase === 'rope'
                  ? 'Cuerda'
                  : 'Fuerza'
          }
          onClose={() => setMusicOpen(false)}
          onTogglePlay={handleToggleMusicPlay}
          onSelectTrack={handleSelectMusicTrack}
          onChangeVolume={handleChangeMusicVolume}
        />

        {toast && (
          <div
            role="status"
            className="fixed top-16 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#192014] border border-[#B8F02E] px-4 py-2.5 text-xs sm:text-sm text-[#F4F6F8] shadow-xl max-w-[92vw]"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E1012] text-[#F4F6F8] flex flex-col">
      {/* Barra superior: contrato de 3 zonas */}
      <header className="sticky top-0 z-30 bg-[#0E1012]/92 backdrop-blur-md border-b border-[#2A3038] pt-safe">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-6">
          {/* Zona 1: Wordmark */}
          <button
            type="button"
            onClick={() => setView('plan')}
            className="font-display text-2xl font-extrabold tracking-tight text-[#F4F6F8] whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2"
          >
            <span>Forja 5D</span>
            {authUser && (
              <Cloud
                className={`w-3.5 h-3.5 ${
                  syncStatus === 'error' ? 'text-[#F5B731]' : 'text-[#B8F02E]'
                }`}
                aria-label={syncStatus === 'synced' ? 'Sincronizado en la nube' : 'Cuenta conectada'}
              />
            )}
          </button>

          {/* Zona 2: Navegación de escritorio */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {(
              [
                ['plan', 'Plan'],
                ['progress', 'Progreso'],
                ['settings', 'Ajustes'],
              ] as [AppView, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setView(key);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`py-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  view === key
                    ? 'border-[#B8F02E] text-[#F4F6F8]'
                    : 'border-transparent text-[#9AA3AE] hover:text-[#F4F6F8]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zona 3: Música + Acción principal */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                triggerSoftTap(state.settings.vibrationEnabled);
                setMusicOpen(true);
              }}
              className={`min-h-[40px] px-3 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition whitespace-nowrap shrink-0 cursor-pointer ${
                musicPlaying
                  ? 'bg-[#1C2312] border-[#B8F02E] text-[#B8F02E]'
                  : 'bg-[#16191D] border-[#2A3038] text-[#F4F6F8] hover:border-[#3A424D]'
              }`}
              aria-label="Abrir música de entrenamiento"
            >
              <Music className="w-4 h-4 text-[#B8F02E]" />
              <span>{musicPlaying ? 'Sonando' : 'Música'}</span>
            </button>

            <button
              type="button"
              onClick={() => handleStartWorkout(selectedDay)}
              className="min-h-[40px] px-3.5 sm:px-4 rounded-xl bg-[#B8F02E] text-[#0E1012] text-xs sm:text-sm font-bold hover:bg-[#C8F84E] active:scale-[0.98] transition whitespace-nowrap shrink-0 cursor-pointer"
            >
              Entrenar D{selectedDay}
            </button>
          </div>
        </div>
      </header>

      {/* Aviso temporal */}
      {toast && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#192014] border border-[#B8F02E] px-4 py-2.5 text-xs sm:text-sm text-[#F4F6F8] shadow-xl max-w-[92vw]"
        >
          {toast}
        </div>
      )}

      {/* Contenido */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {view === 'plan' && (
          <WeeklyPlanView
            profile={state.profile}
            plan={state.plan}
            weekly={state.weekly}
            history={state.history}
            selectedDayNumber={selectedDay}
            hasDraftForDay={state.draft?.dayNumber === selectedDay}
            startDate={state.startDate}
            deloadMode={state.settings.deloadMode}
            readiness={state.readiness}
            onSelectDay={setSelectedDay}
            onStartWorkout={handleStartWorkout}
            onToggleComplete={handleToggleDayComplete}
            onResetWeek={handleResetWeek}
            onToggleDeload={handleToggleDeload}
            onSetReadiness={handleSetReadiness}
            onOpenSwap={(dayNumber, slotId, exerciseId) =>
              setSwapCtx({ dayNumber, slotId, exerciseId })
            }
          />
        )}

        {view === 'progress' && (
          <ProgressView
            plan={state.plan}
            profile={state.profile}
            weekly={state.weekly}
            history={state.history}
            startDate={state.startDate}
          />
        )}

        {view === 'settings' && (
          <SettingsView
            state={state}
            profile={state.profile}
            settings={state.settings}
            startDate={state.startDate}
            authUser={
              authUser
                ? {
                    uid: authUser.uid,
                    displayName: authUser.displayName,
                    email: authUser.email,
                  }
                : null
            }
            syncStatus={syncStatus}
            googleLoading={googleLoading}
            onGoogleSignIn={handleGoogleSignIn}
            onGoogleSignOut={handleGoogleSignOut}
            onManualSync={handleManualSync}
            onUpdateStartDate={handleUpdateStartDate}
            onUpdateSettings={handleUpdateSettings}
            onRetakeQuiz={() => {
              setRetakingQuiz(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onClearAll={handleClearAll}
            onNotify={notify}
            musicPlaying={musicPlaying}
            musicTrack={musicTrack}
            musicVolume={musicVolume}
            onToggleMusicPlay={handleToggleMusicPlay}
            onSelectMusicTrack={handleSelectMusicTrack}
            onChangeMusicVolume={handleChangeMusicVolume}
          />
        )}
      </main>

      {/* Barra inferior fija para celular (zona del pulgar) */}
      <nav
        aria-label="Navegación principal"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#0E1012]/95 backdrop-blur-md border-t border-[#2A3038] grid grid-cols-4 h-16 pb-safe"
      >
        <button
          type="button"
          onClick={() => {
            setView('plan');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            view === 'plan' ? 'text-[#B8F02E]' : 'text-[#9AA3AE]'
          }`}
        >
          <CalendarDays className="w-5 h-5" />
          Plan
        </button>

        <button
          type="button"
          onClick={() => handleStartWorkout(selectedDay)}
          className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-[#9AA3AE] active:text-[#B8F02E] cursor-pointer"
        >
          <Dumbbell className="w-5 h-5" />
          Entrenar
        </button>

        <button
          type="button"
          onClick={() => {
            setView('progress');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            view === 'progress' ? 'text-[#B8F02E]' : 'text-[#9AA3AE]'
          }`}
        >
          <LineChart className="w-5 h-5" />
          Progreso
        </button>

        <button
          type="button"
          onClick={() => {
            setView('settings');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            view === 'settings' ? 'text-[#B8F02E]' : 'text-[#9AA3AE]'
          }`}
        >
          <Settings className="w-5 h-5" />
          Ajustes
        </button>
      </nav>

      <ExerciseSwapSheet
        open={Boolean(swapCtx)}
        currentExerciseId={swapCtx?.exerciseId ?? null}
        profile={state.profile}
        alreadyInDayIds={swapDayObj ? swapDayObj.exercises.map((e) => e.exerciseId) : []}
        onClose={() => setSwapCtx(null)}
        onSelect={handleSwapSelect}
      />

      <MusicSheet
        open={musicOpen}
        playing={musicPlaying}
        track={musicTrack}
        volume={musicVolume}
        phase={activeMusicPhase}
        onClose={() => setMusicOpen(false)}
        onTogglePlay={handleToggleMusicPlay}
        onSelectTrack={handleSelectMusicTrack}
        onChangeVolume={handleChangeMusicVolume}
      />
    </div>
  );
}
