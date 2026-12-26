import type { AppState } from '../types/fitness';
import { ensureMinGuidedBlocks, getTodayIsoDate, isValidIsoDate } from '../engine/routineEngine';

const STORAGE_KEY = 'forja_5d_state_v1';

export function createDefaultState(): AppState {
  return {
    profile: null,
    plan: null,
    weekly: {
      completedDays: [],
      completedWeeks: 0,
      lastResetAt: new Date().toISOString(),
    },
    history: [],
    draft: null,
    settings: {
      soundEnabled: true,
      vibrationEnabled: true,
      deloadMode: false,
    },
    startDate: getTodayIsoDate(),
    readiness: null,
  };
}

export const DEFAULT_STATE: AppState = createDefaultState();

export function loadAppState(): AppState {
  const fallback = createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const startDate =
      typeof parsed.startDate === 'string' && isValidIsoDate(parsed.startDate)
        ? parsed.startDate
        : typeof parsed.profile?.startDate === 'string' && isValidIsoDate(parsed.profile.startDate)
          ? parsed.profile.startDate
          : fallback.startDate;

    const profile = parsed.profile
      ? {
          ...parsed.profile,
          startDate:
            typeof parsed.profile.startDate === 'string' && isValidIsoDate(parsed.profile.startDate)
              ? parsed.profile.startDate
              : startDate,
        }
      : null;

    const plan =
      parsed.plan && Array.isArray(parsed.plan.days)
        ? {
            ...parsed.plan,
            days: parsed.plan.days.map((d) => ensureMinGuidedBlocks(d, profile)),
          }
        : null;

    return {
      profile,
      plan,
      weekly: {
        completedDays: Array.isArray(parsed.weekly?.completedDays)
          ? parsed.weekly!.completedDays
          : [],
        completedWeeks:
          typeof parsed.weekly?.completedWeeks === 'number'
            ? parsed.weekly!.completedWeeks
            : 0,
        lastResetAt: parsed.weekly?.lastResetAt ?? fallback.weekly.lastResetAt,
      },
      history: Array.isArray(parsed.history) ? parsed.history : [],
      draft: parsed.draft ?? null,
      settings: {
        soundEnabled: parsed.settings?.soundEnabled ?? true,
        vibrationEnabled: parsed.settings?.vibrationEnabled ?? true,
        deloadMode: parsed.settings?.deloadMode ?? false,
      },
      startDate,
      readiness: parsed.readiness ?? null,
    };
  } catch {
    return fallback;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function clearAppState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}
