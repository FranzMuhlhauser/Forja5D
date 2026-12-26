import { signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type {
  AppSettings,
  AppState,
  ExerciseLogEntry,
  ReadinessCheck,
  UserProfile,
  WeeklyState,
  WorkoutPlan,
} from '../types/fitness';
import { ensureMinGuidedBlocks, getTodayIsoDate, isValidIsoDate } from '../engine/routineEngine';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from './firebase';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 120);
  return cleaned || `log_${Date.now()}`;
}

function sanitizeProfile(profile: UserProfile | null, fallbackStart: string): UserProfile | null {
  if (!profile) return null;
  const startDate = isValidIsoDate(profile.startDate) ? profile.startDate : fallbackStart;
  return {
    level: profile.level,
    goal: profile.goal,
    sessionMinutes: profile.sessionMinutes,
    focusZone: profile.focusZone,
    injuries: profile.injuries.slice(0, 6),
    otherInjuryNote: (profile.otherInjuryNote ?? '').slice(0, 240),
    omitRopeForOther: Boolean(profile.omitRopeForOther),
    wheelExperience: profile.wheelExperience,
    ...(profile.injurySeverity ? { injurySeverity: profile.injurySeverity } : {}),
    startDate,
    updatedAt: (profile.updatedAt || new Date().toISOString()).slice(0, 40),
  };
}

function sanitizePlan(plan: WorkoutPlan | null): WorkoutPlan | null {
  if (!plan || !Array.isArray(plan.days) || plan.days.length !== 5) return null;
  return {
    createdAt: (plan.createdAt || new Date().toISOString()).slice(0, 40),
    safetyNotes: (plan.safetyNotes ?? []).slice(0, 10).map((n) => String(n).slice(0, 400)),
    days: plan.days,
  };
}

function sanitizeWeekly(weekly: WeeklyState): WeeklyState {
  const completedDays = Array.from(
    new Set(
      (weekly.completedDays ?? [])
        .map((n) => Math.trunc(Number(n)))
        .filter((n) => n >= 1 && n <= 5)
    )
  ).slice(0, 5);
  return {
    completedDays,
    completedWeeks: Math.max(0, Math.min(5000, Math.trunc(Number(weekly.completedWeeks || 0)))),
    lastResetAt: (weekly.lastResetAt || new Date().toISOString()).slice(0, 40),
  };
}

function sanitizeSettings(settings: AppSettings): AppSettings {
  return {
    soundEnabled: Boolean(settings.soundEnabled),
    vibrationEnabled: Boolean(settings.vibrationEnabled),
    deloadMode: Boolean(settings.deloadMode),
  };
}

function sanitizeReadiness(readiness: ReadinessCheck | null): ReadinessCheck | null {
  if (!readiness || !isValidIsoDate(readiness.date)) return null;
  if (!['bien', 'cansado', 'molestia'].includes(readiness.level)) return null;
  return { date: readiness.date, level: readiness.level };
}

function buildLogPayload(uid: string, entry: ExerciseLogEntry) {
  const safeSets = entry.sets.slice(0, 15).map((s) => ({
    weight: Math.max(0, Math.min(100, Number(s.weight) || 0)),
    reps: Math.max(0, Math.min(500, Math.round(Number(s.reps) || 0))),
    done: Boolean(s.done),
    ...(s.rir ? { rir: s.rir } : {}),
  }));
  return {
    ownerId: uid,
    date: (entry.date || new Date().toISOString()).slice(0, 40),
    dayNumber: Math.max(1, Math.min(5, Math.trunc(Number(entry.dayNumber) || 1))),
    exerciseId: entry.exerciseId.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 80),
    exerciseName: (entry.exerciseName || 'Ejercicio').slice(0, 120),
    unit: entry.unit === 'seg' ? 'seg' : 'reps',
    isWeighted: Boolean(entry.isWeighted),
    sets: safeSets.length > 0 ? safeSets : [{ weight: 0, reps: 0, done: false }],
    maxWeight: Math.max(0, Math.min(100, Number(entry.maxWeight) || 0)),
    totalVolume: Math.max(0, Math.min(100000, Number(entry.totalVolume) || 0)),
    totalReps: Math.max(0, Math.min(5000, Math.round(Number(entry.totalReps) || 0))),
    targetMin: Math.max(0, Math.min(300, Math.round(Number(entry.targetMin) || 0))),
    targetMax: Math.max(0, Math.min(300, Math.round(Number(entry.targetMax) || 0))),
    ...(typeof entry.deloadSession === 'boolean' ? { deloadSession: entry.deloadSession } : {}),
  };
}

export async function signInWithGoogle() {
  const cred = await signInWithPopup(auth, googleProvider);
  return cred.user;
}

export async function signOutFromGoogle() {
  await signOut(auth);
}

export interface CloudLoadedData {
  exists: boolean;
  startDate: string;
  profile: UserProfile | null;
  plan: WorkoutPlan | null;
  weekly: WeeklyState | null;
  settings: AppSettings | null;
  readiness: ReadinessCheck | null;
  history: ExerciseLogEntry[];
}

export async function fetchUserCloudData(uid: string): Promise<CloudLoadedData> {
  const userPath = `users/${uid}`;
  let snap;
  try {
    snap = await getDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  if (!snap.exists()) {
    return {
      exists: false,
      startDate: getTodayIsoDate(),
      profile: null,
      plan: null,
      weekly: null,
      settings: null,
      readiness: null,
      history: [],
    };
  }

  const data = snap.data();
  const logsPath = `users/${uid}/logs`;
  let logsSnap;
  try {
    const q = query(
      collection(db, 'users', uid, 'logs'),
      where('ownerId', '==', uid),
      orderBy('date', 'desc'),
      limit(200)
    );
    logsSnap = await getDocs(q);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, logsPath);
  }

  const history: ExerciseLogEntry[] = [];
  logsSnap.forEach((d) => {
    const item = d.data();
    history.push({
      id: d.id,
      date: String(item.date ?? ''),
      dayNumber: (item.dayNumber ?? 1) as 1 | 2 | 3 | 4 | 5,
      exerciseId: String(item.exerciseId ?? ''),
      exerciseName: String(item.exerciseName ?? ''),
      unit: item.unit === 'seg' ? 'seg' : 'reps',
      isWeighted: Boolean(item.isWeighted),
      sets: Array.isArray(item.sets) ? item.sets : [],
      maxWeight: Number(item.maxWeight ?? 0),
      totalVolume: Number(item.totalVolume ?? 0),
      totalReps: Number(item.totalReps ?? 0),
      targetMin: Number(item.targetMin ?? 0),
      targetMax: Number(item.targetMax ?? 0),
      ...(typeof item.deloadSession === 'boolean' ? { deloadSession: item.deloadSession } : {}),
    });
  });

  // Sort ascending chronologically to match local history order
  history.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return {
    exists: true,
    startDate:
      typeof data.startDate === 'string' && isValidIsoDate(data.startDate)
        ? data.startDate
        : getTodayIsoDate(),
    profile: (data.profile as UserProfile | null) ?? null,
    plan: (data.plan as WorkoutPlan | null) ?? null,
    weekly: (data.weekly as WeeklyState | null) ?? null,
    settings: (data.settings as AppSettings | null) ?? null,
    readiness: (data.readiness as ReadinessCheck | null) ?? null,
    history,
  };
}

export async function saveUserStateToCloud(
  uid: string,
  state: AppState,
  isNewDoc: boolean
): Promise<void> {
  const userPath = `users/${uid}`;
  const startDate = isValidIsoDate(state.startDate) ? state.startDate : getTodayIsoDate();
  const payload = {
    ownerId: uid,
    startDate,
    profile: sanitizeProfile(state.profile, startDate),
    plan: sanitizePlan(state.plan),
    weekly: sanitizeWeekly(state.weekly),
    settings: sanitizeSettings(state.settings),
    readiness: sanitizeReadiness(state.readiness),
  };

  try {
    const ref = doc(db, 'users', uid);
    if (isNewDoc) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        profile: payload.profile,
        plan: payload.plan,
        startDate: payload.startDate,
        weekly: payload.weekly,
        settings: payload.settings,
        readiness: payload.readiness,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNewDoc ? OperationType.CREATE : OperationType.UPDATE, userPath);
  }
}

export async function uploadLogsBatchToCloud(
  uid: string,
  entries: ExerciseLogEntry[]
): Promise<void> {
  if (entries.length === 0) return;
  const logsPath = `users/${uid}/logs`;
  const chunkSize = 400;
  for (let i = 0; i < entries.length; i += chunkSize) {
    const chunk = entries.slice(i, i + chunkSize);
    const batch = writeBatch(db);
    for (const entry of chunk) {
      const logId = sanitizeId(entry.id);
      const ref = doc(db, 'users', uid, 'logs', logId);
      batch.set(ref, {
        ...buildLogPayload(uid, entry),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, logsPath);
    }
  }
}

export function mergeHistoryEntries(
  localHistory: ExerciseLogEntry[],
  cloudHistory: ExerciseLogEntry[]
): { merged: ExerciseLogEntry[]; onlyInLocal: ExerciseLogEntry[] } {
  const cloudIds = new Set(cloudHistory.map((h) => sanitizeId(h.id)));
  const map = new Map<string, ExerciseLogEntry>();
  for (const h of cloudHistory) {
    map.set(sanitizeId(h.id), h);
  }
  const onlyInLocal: ExerciseLogEntry[] = [];
  for (const h of localHistory) {
    const key = sanitizeId(h.id);
    if (!cloudIds.has(key)) {
      onlyInLocal.push(h);
      map.set(key, h);
    }
  }
  const merged = Array.from(map.values()).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  return { merged, onlyInLocal };
}

export async function syncLocalAndCloudOnSignIn(
  uid: string,
  localState: AppState
): Promise<AppState> {
  const cloud = await fetchUserCloudData(uid);

  if (!cloud.exists) {
    // Upload local state + logs to seed this user's cloud storage
    await saveUserStateToCloud(uid, localState, true);
    if (localState.history.length > 0) {
      await uploadLogsBatchToCloud(uid, localState.history);
    }
    return localState;
  }

  const { merged, onlyInLocal } = mergeHistoryEntries(localState.history, cloud.history);
  if (onlyInLocal.length > 0) {
    await uploadLogsBatchToCloud(uid, onlyInLocal);
  }

  const shouldUseCloudPlan = Boolean(cloud.plan && cloud.profile);
  const resolvedProfile = shouldUseCloudPlan ? cloud.profile : localState.profile;
  const rawPlan = shouldUseCloudPlan ? cloud.plan : localState.plan;
  const normalizedPlan =
    rawPlan && Array.isArray(rawPlan.days)
      ? {
          ...rawPlan,
          days: rawPlan.days.map((d) => ensureMinGuidedBlocks(d, resolvedProfile)),
        }
      : rawPlan;
  const nextState: AppState = {
    profile: resolvedProfile,
    plan: normalizedPlan,
    weekly: cloud.weekly ?? localState.weekly,
    settings: cloud.settings ?? localState.settings,
    readiness: cloud.readiness ?? localState.readiness,
    startDate: shouldUseCloudPlan ? cloud.startDate : localState.startDate,
    history: merged,
    draft: localState.draft,
  };

  if (!shouldUseCloudPlan && localState.plan && localState.profile) {
    await saveUserStateToCloud(uid, nextState, false);
  }

  return nextState;
}
