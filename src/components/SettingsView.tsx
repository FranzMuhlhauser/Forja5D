import {
  Bell,
  Calendar,
  Cloud,
  CloudOff,
  Download,
  LogOut,
  Music,
  Pause,
  Play,
  RefreshCw,
  Trash2,
  Vibrate,
  Volume2,
} from 'lucide-react';
import { useState } from 'react';
import { INJURY_LABELS } from '../data/exercises';
import { getRoutineWeekNumber } from '../engine/routineEngine';
import type { AppSettings, AppState, UserProfile } from '../types/fitness';
import { triggerTimerAlert } from '../utils/alerts';
import { downloadStandaloneHtml } from '../utils/exportStandaloneHtml';
import { MUSIC_TRACK_META, type MusicTrack } from '../utils/workoutMusic';

interface AuthUserSummary {
  uid: string;
  displayName: string | null;
  email: string | null;
}

interface SettingsViewProps {
  state: AppState;
  profile: UserProfile;
  settings: AppSettings;
  startDate: string;
  authUser: AuthUserSummary | null;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  googleLoading: boolean;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
  onManualSync: () => void;
  onUpdateStartDate: (isoDate: string) => void;
  onUpdateSettings: (next: AppSettings) => void;
  onRetakeQuiz: () => void;
  onClearAll: () => void;
  onNotify: (msg: string) => void;
  musicPlaying: boolean;
  musicTrack: MusicTrack;
  musicVolume: number;
  onToggleMusicPlay: () => void;
  onSelectMusicTrack: (track: MusicTrack) => void;
  onChangeMusicVolume: (volume: number) => void;
}

const LEVEL_MAP = { principiante: 'Principiante', intermedio: 'Intermedio', avanzado: 'Avanzado' };
const GOAL_MAP = { tonificar: 'Tonificar', fuerza: 'Ganar fuerza', perder_grasa: 'Perder grasa' };
const WHEEL_MAP = { ninguna: 'Ninguna', algo: 'Algo', bastante: 'Bastante' };

export function SettingsView({
  state,
  profile,
  settings,
  startDate,
  authUser,
  syncStatus,
  googleLoading,
  onGoogleSignIn,
  onGoogleSignOut,
  onManualSync,
  onUpdateStartDate,
  onUpdateSettings,
  onRetakeQuiz,
  onClearAll,
  onNotify,
  musicPlaying,
  musicTrack,
  musicVolume,
  onToggleMusicPlay,
  onSelectMusicTrack,
  onChangeMusicVolume,
}: SettingsViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const routineWeek = getRoutineWeekNumber(startDate);

  const handleDownload = () => {
    downloadStandaloneHtml(state);
    onNotify('Archivo forja-5d.html descargado. Ábrelo desde tu celular sin servidor.');
  };

  const handleTestAlert = () => {
    triggerTimerAlert(settings.soundEnabled, settings.vibrationEnabled);
    onNotify('Alerta de temporizador probada.');
  };

  const injurySummary = profile.injuries
    .map((k) =>
      k === 'otra' && profile.otherInjuryNote.trim()
        ? `Otra (${profile.otherInjuryNote.trim()})`
        : INJURY_LABELS[k]
    )
    .join(', ');

  return (
    <div className="space-y-6 animate-enter max-w-3xl">
      <div>
        <p className="text-xs text-[#9AA3AE]">Preferencias y respaldo local</p>
        <h1 className="font-display text-4xl sm:text-5xl font-extrabold leading-none tracking-tight text-[#F4F6F8] mt-1">
          Ajustes
        </h1>
      </div>

      {/* Cuenta de Google y sincronización en la nube */}
      <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#B8F02E] flex items-center gap-1.5">
              {authUser ? <Cloud className="w-3.5 h-3.5" /> : <CloudOff className="w-3.5 h-3.5 text-[#9AA3AE]" />}
              {authUser ? 'Respaldo en la nube activo' : 'Respaldo en la nube opcional'}
            </p>
            <h2 className="font-display text-3xl font-bold text-[#F4F6F8] leading-tight">
              Cuenta de Google
            </h2>
            <p className="text-sm text-[#9AA3AE] leading-relaxed">
              {authUser
                ? `Conectado como ${authUser.displayName ?? authUser.email ?? 'usuario'}${authUser.email ? ` (${authUser.email})` : ''}. Tu rutina e historial se sincronizan automáticamente.`
                : 'Inicia sesión con tu cuenta de Google para guardar tu progreso en la nube y no perder tus marcas al cambiar de celular.'}
            </p>
          </div>
          {authUser && (
            <span className="text-xs text-[#9AA3AE] whitespace-nowrap shrink-0">
              {syncStatus === 'syncing'
                ? 'Sincronizando...'
                : syncStatus === 'error'
                  ? 'Sin sincronizar'
                  : 'Al día'}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!authUser ? (
            <button
              type="button"
              disabled={googleLoading}
              onClick={onGoogleSignIn}
              className="w-full sm:w-auto min-h-[50px] px-6 rounded-2xl bg-[#B8F02E] text-[#0E1012] font-bold text-sm flex items-center justify-center gap-2 hover:bg-[#C8F84E] disabled:opacity-50 cursor-pointer"
            >
              {googleLoading ? 'Conectando...' : 'Entrar con Google'}
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={syncStatus === 'syncing'}
                onClick={onManualSync}
                className="min-h-[46px] px-4 rounded-xl bg-[#1F242A] border border-[#2A3038] text-sm font-semibold text-[#F4F6F8] hover:border-[#B8F02E] flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 text-[#B8F02E] ${syncStatus === 'syncing' ? 'animate-spin' : ''}`} />
                Sincronizar ahora
              </button>
              <button
                type="button"
                onClick={onGoogleSignOut}
                className="min-h-[46px] px-4 rounded-xl bg-[#1F242A] border border-[#2A3038] text-sm font-medium text-[#9AA3AE] hover:text-[#F4F6F8] flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </div>

      {/* Fecha de inicio y descarga */}
      <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F4F6F8] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#B8F02E]" />
              Fecha de inicio y descarga
            </h2>
            <p className="text-xs text-[#9AA3AE] mt-0.5">
              Actualmente cursas la Semana {routineWeek} desde esta fecha.
            </p>
          </div>
          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) {
                onUpdateStartDate(e.target.value);
              }
            }}
            aria-label="Fecha de inicio de la rutina"
            className="min-h-[46px] rounded-xl bg-[#0E1012] border border-[#2A3038] px-3.5 text-sm text-[#F4F6F8] focus:outline-none focus:border-[#B8F02E] [color-scheme:dark]"
          />
        </div>

        <label className="pt-3 border-t border-[#2A3038] flex items-center justify-between gap-4 cursor-pointer">
          <span>
            <span className="block text-sm font-medium text-[#F4F6F8]">Semana de descarga (deload)</span>
            <span className="block text-xs text-[#9AA3AE]">
              Reduce 1 serie (mínimo 2) y 20% del peso sugerido. Recomendado cada 4–6 semanas.
            </span>
          </span>
          <input
            type="checkbox"
            checked={settings.deloadMode}
            onChange={(e) =>
              onUpdateSettings({ ...settings, deloadMode: e.target.checked })
            }
            className="h-5 w-5 accent-[#B8F02E] shrink-0"
          />
        </label>
      </div>

      {/* Descarga HTML único (destacada) */}
      <div className="rounded-3xl bg-[#192014] border border-[#5D7920] p-5 sm:p-6 space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-[#B8F02E]">Portabilidad sin servidor</p>
          <h2 className="font-display text-3xl font-bold text-[#F4F6F8] leading-tight">
            Descargar HTML único
          </h2>
          <p className="text-sm text-[#D7DBE0] leading-relaxed">
            Obtén un solo archivo <span className="font-mono text-[#F4F6F8]">forja-5d.html</span> con CSS y JavaScript integrados, tu rutina actual, historial y todas las funciones offline en el navegador (la sincronización con Google funciona en esta app web).
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          className="w-full sm:w-auto min-h-[54px] px-6 rounded-2xl bg-[#B8F02E] text-[#0E1012] font-bold text-base flex items-center justify-center gap-2 hover:bg-[#C8F84E] active:scale-[0.98] transition cursor-pointer"
        >
          <Download className="w-5 h-5" />
          Descargar forja-5d.html
        </button>
      </div>

      {/* Perfil y repetir cuestionario */}
      <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F4F6F8]">Tu perfil actual</h2>
            <p className="text-xs text-[#9AA3AE] mt-0.5">
              Puedes repetir las preguntas sin borrar tu historial de marcas.
            </p>
          </div>
          <button
            type="button"
            onClick={onRetakeQuiz}
            className="min-h-[48px] px-4 rounded-xl bg-[#1F242A] border border-[#2A3038] text-sm font-semibold text-[#F4F6F8] hover:border-[#B8F02E] flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4 text-[#B8F02E]" />
            Repetir preguntas
          </button>
        </div>

        <dl className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-3 border-t border-[#2A3038] text-sm">
          <div>
            <dt className="text-xs text-[#9AA3AE]">Nivel</dt>
            <dd className="font-semibold text-[#F4F6F8] mt-0.5">{LEVEL_MAP[profile.level]}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#9AA3AE]">Objetivo</dt>
            <dd className="font-semibold text-[#F4F6F8] mt-0.5">{GOAL_MAP[profile.goal]}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#9AA3AE]">Tiempo / sesión</dt>
            <dd className="font-semibold text-[#F4F6F8] mt-0.5 tabular-nums">{profile.sessionMinutes} min</dd>
          </div>
          <div>
            <dt className="text-xs text-[#9AA3AE]">Rueda abdominal</dt>
            <dd className="font-semibold text-[#F4F6F8] mt-0.5">{WHEEL_MAP[profile.wheelExperience]}</dd>
          </div>
          <div className="col-span-2">
            <dt className="text-xs text-[#9AA3AE]">Molestias / lesiones</dt>
            <dd className="font-semibold text-[#F4F6F8] mt-0.5">{injurySummary}</dd>
          </div>
        </dl>
      </div>

      {/* Música de entrenamiento */}
      <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#B8F02E] flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5" />
              Audio integrado · Sin conexión
            </p>
            <h2 className="font-display text-2xl font-bold text-[#F4F6F8] mt-0.5">
              Música de entrenamiento
            </h2>
          </div>
          <button
            type="button"
            onClick={onToggleMusicPlay}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0 ${
              musicPlaying
                ? 'bg-[#1C2312] border border-[#B8F02E] text-[#B8F02E]'
                : 'bg-[#B8F02E] text-[#0E1012] hover:bg-[#C8F84E]'
            }`}
          >
            {musicPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current" />
                Pausar música
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                Probar música
              </>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {(['auto', 'chill', 'fuerza', 'calma'] as MusicTrack[]).map((t) => {
            const active = musicTrack === t;
            return (
              <button
                key={t}
                type="button"
                onClick={() => onSelectMusicTrack(t)}
                className={`text-left rounded-xl border p-3 transition cursor-pointer ${
                  active
                    ? 'bg-[#1C2312] border-[#B8F02E]'
                    : 'bg-[#0E1012] border-[#2A3038] hover:border-[#3A424D]'
                }`}
              >
                <p className={`text-sm font-bold ${active ? 'text-[#B8F02E]' : 'text-[#F4F6F8]'}`}>
                  {MUSIC_TRACK_META[t].label}
                </p>
                <p className="text-[11px] text-[#9AA3AE] leading-snug mt-0.5">
                  {MUSIC_TRACK_META[t].desc}
                </p>
              </button>
            );
          })}
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#9AA3AE] inline-flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-[#B8F02E]" />
              Volumen
            </span>
            <span className="font-mono-nums font-semibold text-[#F4F6F8]">
              {Math.round(musicVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(musicVolume * 100)}
            onChange={(e) => onChangeMusicVolume(Number(e.target.value) / 100)}
            className="w-full accent-[#B8F02E] cursor-pointer"
            aria-label="Volumen de la música"
          />
        </div>
      </div>

      {/* Sonido y vibración */}
      <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-bold text-[#F4F6F8]">Alertas de temporizador</h2>
          <button
            type="button"
            onClick={handleTestAlert}
            className="min-h-[40px] px-3 rounded-lg bg-[#1F242A] border border-[#2A3038] text-xs font-medium text-[#9AA3AE] hover:text-[#F4F6F8] cursor-pointer"
          >
            Probar alerta
          </button>
        </div>

        <div className="divide-y divide-[#2A3038]">
          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <span className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-[#B8F02E]" />
              <span>
                <span className="block text-sm font-medium text-[#F4F6F8]">Sonido al finalizar</span>
                <span className="block text-xs text-[#9AA3AE]">Tono breve generado en el navegador</span>
              </span>
            </span>
            <input
              type="checkbox"
              checked={settings.soundEnabled}
              onChange={(e) =>
                onUpdateSettings({ ...settings, soundEnabled: e.target.checked })
              }
              className="h-5 w-5 accent-[#B8F02E]"
            />
          </label>

          <label className="py-3 flex items-center justify-between gap-4 cursor-pointer">
            <span className="flex items-center gap-3">
              <Vibrate className="w-4 h-4 text-[#B8F02E]" />
              <span>
                <span className="block text-sm font-medium text-[#F4F6F8]">Vibración al finalizar</span>
                <span className="block text-xs text-[#9AA3AE]">Disponible en celulares compatibles</span>
              </span>
            </span>
            <input
              type="checkbox"
              checked={settings.vibrationEnabled}
              onChange={(e) =>
                onUpdateSettings({ ...settings, vibrationEnabled: e.target.checked })
              }
              className="h-5 w-5 accent-[#B8F02E]"
            />
          </label>
        </div>
      </div>

      {/* Zona de borrado */}
      <div className="rounded-3xl bg-[#16191D] border border-[#2A3038] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="font-semibold text-sm text-[#F4F6F8]">Borrar todos los datos locales</p>
          <p className="text-xs text-[#9AA3AE] mt-0.5">
            Elimina rutina, semanas completadas e historial ({state.history.length} registros).
          </p>
        </div>

        {!confirmClear ? (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="min-h-[46px] px-4 rounded-xl bg-[#1F242A] border border-[#2A3038] text-xs font-semibold text-[#F26457] hover:border-[#F26457]/60 flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Trash2 className="w-4 h-4" />
            Borrar todo
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setConfirmClear(false);
                onClearAll();
              }}
              className="min-h-[46px] px-4 rounded-xl bg-[#F26457] text-[#0E1012] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              Sí, borrar todo
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="min-h-[46px] px-3 rounded-xl bg-[#1F242A] text-xs text-[#9AA3AE] cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
