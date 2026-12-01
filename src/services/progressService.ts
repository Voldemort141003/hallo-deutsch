import {
  FlashcardHistoryItem,
  LessonLevel,
  LessonTopic,
  LevelCode,
  PracticeHistoryItem,
  QuizAnswerReview,
  QuizCategory,
  QuizHistoryItem,
  RankHistoryItem,
  RewardNotificationItem,
  StreakActivityType,
  StreakSummary,
  UnlockedAchievement,
  UserLessonProgress,
} from "@/types";
import { getVocabularyById } from "@/services/vocabularyService";
import { getUnitKey, lessonLevels } from "@/services/lessonData";
import {
  calculateScore,
  isLevelCompleted,
  XP_LEVEL_A1_BONUS,
  XP_LEVEL_A2_BONUS,
  XP_PER_FLASHCARD_MASTERED,
  XP_QUIZ_COMPLETE,
  XP_QUIZ_PERFECT_BONUS,
  XP_UNIT_COMPLETION_BONUS,
} from "@/services/lessonScoring";
import { evaluateAndUnlockAchievements } from "@/services/achievementService";
import { detectRankUp, getRankForXp } from "@/services/rankService";
import {
  pushRewardNotifications,
  triggerRankUpCelebration,
} from "@/services/rewardNotificationStore";
import { createLogger } from "@/lib/logger";
import {
  computeStreakMetrics,
  createEmptyStreakSummary,
  getLocalDateString,
  resolveTimeZone,
} from "@/services/streakMath";
import { grantXpTransaction, sumXpTransactions } from "@/services/xpService";

const DEFAULT_STORAGE_KEY = "hallo_deutsch_lesson_progress_v1";
const MIGRATION_FLAG_PREFIX = "hallo_deutsch_migrated_v1_";
const progressLogger = createLogger("client:progress-sync");

let activeUserId = "guest";
const syncQueueByUser = new Map<string, Promise<void>>();
const hydratedUsers = new Set<string>();

function resolveUserId(userId?: unknown): string {
  if (typeof userId === "string" && userId.trim().length > 0) {
    return userId.trim();
  }
  return activeUserId;
}

export function getActiveUserId(): string {
  return activeUserId;
}

export function getProgressStorageKey(userId?: unknown): string {
  const clean = resolveUserId(userId);
  if (!clean || clean === "guest") return DEFAULT_STORAGE_KEY;
  return `${DEFAULT_STORAGE_KEY}:${clean}`;
}

export function createEmptyProgress(): UserLessonProgress {
  return {
    totalXp: 0,
    xpTransactions: [],
    awardedQuestionIds: [],
    completedUnits: {},
    completedLevels: [],
    history: [],
    masteredFlashcardIds: [],
    awardedFlashcardIds: [],
    reviewFlashcardIds: [],
    flashcardHistory: [],
    quizHistory: [],
    recordedQuizAttemptIds: [],
    unlockedAchievements: {},
    rankHistory: [],
  };
}

const SERVER_SNAPSHOT: UserLessonProgress = createEmptyProgress();
let cachedStorageKey: string | undefined = undefined;
let cachedRaw: string | null | undefined = undefined;
let cachedSnapshot: UserLessonProgress = SERVER_SNAPSHOT;
const listeners = new Set<() => void>();

function notifyListeners(): void {
  listeners.forEach((listener) => listener());
}

export function getServerProgressSnapshot(): UserLessonProgress {
  return SERVER_SNAPSHOT;
}

export function getProgressSnapshot(): UserLessonProgress {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }

  try {
    const key = getProgressStorageKey(activeUserId);
    const raw = window.localStorage.getItem(key);
    if (key === cachedStorageKey && raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedStorageKey = key;
    cachedRaw = raw;
    cachedSnapshot = raw ? loadLessonProgress(activeUserId) : SERVER_SNAPSHOT;
    return cachedSnapshot;
  } catch {
    return SERVER_SNAPSHOT;
  }
}

export function subscribeProgress(listener: () => void): () => void {
  listeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      listeners.delete(listener);
    };
  }

  const handleStorage = (event: StorageEvent) => {
    const activeKey = getProgressStorageKey(activeUserId);
    if (event.key === activeKey || event.key === null) {
      cachedRaw = undefined;
      cachedStorageKey = undefined;
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function hasMeaningfulProgress(progress: UserLessonProgress): boolean {
  return (
    progress.totalXp > 0 ||
    Object.keys(progress.completedUnits).length > 0 ||
    progress.masteredFlashcardIds.length > 0 ||
    progress.reviewFlashcardIds.length > 0 ||
    progress.quizHistory.length > 0 ||
    progress.history.length > 0
  );
}

function enqueueServerSync(
  userId: string,
  task: () => Promise<void>
): Promise<void> {
  const prev = syncQueueByUser.get(userId) ?? Promise.resolve();
  const next = prev
    .catch(() => undefined)
    .then(task)
    .catch((err) => {
      progressLogger.warn("Progress server sync failed", {
        error: err instanceof Error ? err.message : "Sync failed",
      });
    });
  syncQueueByUser.set(userId, next);
  return next;
}

export function getClientTimeZone(): string {
  if (typeof window === "undefined") {
    return resolveTimeZone();
  }
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return resolveTimeZone(resolved);
  } catch {
    return resolveTimeZone();
  }
}

function applyOptimisticStreak(
  progress: UserLessonProgress,
  activityType: StreakActivityType,
  nowIso: string
): UserLessonProgress {
  const now = new Date(nowIso);
  const tz = resolveTimeZone(progress.streak?.timezone, getClientTimeZone());
  const todayDate = getLocalDateString(now, tz);
  const existing = progress.streak?.recentActivities ?? [];
  const nextActivities = existing.some((a) => a.activityDate === todayDate)
    ? existing
    : [
        {
          id: `optimistic-${todayDate}`,
          activityDate: todayDate,
          activityType,
          timezone: tz,
          createdAt: nowIso,
        },
        ...existing,
      ];

  const nextStreak = computeStreakMetrics(
    nextActivities,
    todayDate,
    tz,
    progress.streak?.longestStreak ?? 0
  );

  return {
    ...progress,
    streak: nextStreak,
  };
}

export async function syncAuthenticatedProgress(
  userId: string
): Promise<void> {
  if (typeof window === "undefined" || !userId || userId === "guest") return;

  return enqueueServerSync(userId, async () => {
    const browserTz = getClientTimeZone();
    await fetch("/api/streak", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timeZone: browserTz, onlyIfDefault: true }),
    }).catch(() => undefined);

    const migrationKey = `${MIGRATION_FLAG_PREFIX}${userId}`;
    const alreadyMigrated = window.localStorage.getItem(migrationKey) === "1";

    if (!alreadyMigrated) {
      const guestProgress = loadLessonProgress("guest");
      if (hasMeaningfulProgress(guestProgress)) {
        const importRes = await fetch("/api/progress/import-local", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-user-timezone": browserTz,
          },
          body: JSON.stringify({ progress: guestProgress }),
        });

        if (importRes.ok) {
          const data = (await importRes.json()) as {
            progress?: UserLessonProgress;
          };
          window.localStorage.setItem(migrationKey, "1");
          if (data.progress) {
            saveLessonProgress(data.progress, userId);
          }
          return;
        }
      } else {
        window.localStorage.setItem(migrationKey, "1");
      }
    }

    const res = await fetch("/api/progress", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { progress?: UserLessonProgress };
      if (data.progress) {
        saveLessonProgress(data.progress, userId);
      }
    }
  });
}

export function setActiveUserSession(userId: string | null | undefined): void {
  const next = userId?.trim() ? userId.trim() : "guest";
  const changed = next !== activeUserId;

  if (changed) {
    activeUserId = next;
    cachedRaw = undefined;
    cachedStorageKey = undefined;
    notifyListeners();
  }

  if (next !== "guest" && typeof window !== "undefined") {
    if (!hydratedUsers.has(next) || changed) {
      hydratedUsers.add(next);
      void syncAuthenticatedProgress(next);
    }
  }
}

export async function refreshStreakFromServer(): Promise<StreakSummary> {
  const res = await fetch("/api/streak", { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Gagal memuat data streak harian.");
  }
  const data = (await res.json()) as { streak: StreakSummary };
  const targetUserId = activeUserId;
  const current = loadLessonProgress(targetUserId);
  saveLessonProgress({ ...current, streak: data.streak }, targetUserId);
  return data.streak;
}

export async function updatePreferredTimeZone(
  timeZone: string
): Promise<StreakSummary> {
  const res = await fetch("/api/streak", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ timeZone, onlyIfDefault: false }),
  });
  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as {
      error?: string;
    };
    throw new Error(errBody.error || "Gagal menyimpan zona waktu.");
  }
  const data = (await res.json()) as { streak: StreakSummary };
  const targetUserId = activeUserId;
  const current = loadLessonProgress(targetUserId);
  saveLessonProgress({ ...current, streak: data.streak }, targetUserId);
  return data.streak;
}

function postProgressMutation(
  userId: string,
  url: string,
  payload?: unknown
): void {
  if (typeof window === "undefined" || !userId || userId === "guest") return;

  void enqueueServerSync(userId, async () => {
    const headers: Record<string, string> = {
      "x-user-timezone": getClientTimeZone(),
    };
    if (payload) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: payload ? JSON.stringify(payload) : undefined,
    });
    if (res.ok) {
      const data = (await res.json()) as { progress?: UserLessonProgress };
      if (data.progress) {
        saveLessonProgress(data.progress, userId);
      }
    }
  });
}

function migrateLegacyProgress(base: UserLessonProgress): UserLessonProgress {
  let working = { ...base, xpTransactions: [...base.xpTransactions] };

  for (const unit of Object.values(working.completedUnits)) {
    if (!unit.completed) continue;
    const topicTitle =
      lessonLevels
        .find((l) => l.code === unit.levelCode)
        ?.topics.find((t) => t.slug === unit.topicSlug)?.title ??
      unit.topicSlug;

    working = grantXpTransaction(working, {
      id: `lesson-unit:${unit.unitKey}`,
      source: "lesson",
      amount: XP_UNIT_COMPLETION_BONUS,
      label: `Menyelesaikan Unit: ${topicTitle} (${unit.levelCode})`,
      createdAt: unit.lastCompletedAt,
    }).progress;
  }

  for (const levelCode of working.completedLevels) {
    const bonus =
      levelCode === "A2" ? XP_LEVEL_A2_BONUS : XP_LEVEL_A1_BONUS;
    working = grantXpTransaction(working, {
      id: `lesson-level:${levelCode}`,
      source: "lesson",
      amount: bonus,
      label: `Menyelesaikan Level ${levelCode}`,
    }).progress;
  }

  for (const cardId of working.awardedFlashcardIds) {
    const card = getVocabularyById(cardId);
    const label = card
      ? `${card.article ? `${card.article} ` : ""}${card.german}`
      : cardId;
    working = grantXpTransaction(working, {
      id: `flashcard:${cardId}`,
      source: "flashcard",
      amount: XP_PER_FLASHCARD_MASTERED,
      label: `Menguasai Kosakata: ${label}`,
    }).progress;
  }

  for (const quiz of working.quizHistory) {
    working = grantXpTransaction(working, {
      id: `quiz-complete:${quiz.attemptId}`,
      source: "quiz",
      amount: XP_QUIZ_COMPLETE,
      label: `Menyelesaikan Quiz ${quiz.levelCode}`,
      createdAt: quiz.completedAt,
    }).progress;

    if (quiz.score === 100) {
      working = grantXpTransaction(working, {
        id: `quiz-perfect:${quiz.attemptId}`,
        source: "quiz",
        amount: XP_QUIZ_PERFECT_BONUS,
        label: `Bonus Nilai 100 Quiz ${quiz.levelCode}`,
        createdAt: quiz.completedAt,
      }).progress;
    }
  }

  const evaluated = evaluateAndUnlockAchievements(working);
  return evaluated.progress;
}

export function loadLessonProgress(userId?: unknown): UserLessonProgress {
  if (typeof window === "undefined") {
    return createEmptyProgress();
  }

  try {
    const resolved = resolveUserId(userId);
    const raw = window.localStorage.getItem(getProgressStorageKey(resolved));
    if (!raw) return createEmptyProgress();

    const parsed = JSON.parse(raw) as Partial<UserLessonProgress>;
    const hasTransactionsField = Array.isArray(parsed.xpTransactions);
    const transactions = hasTransactionsField ? parsed.xpTransactions! : [];

    const base: UserLessonProgress = {
      totalXp: hasTransactionsField
        ? sumXpTransactions(transactions)
        : typeof parsed.totalXp === "number"
          ? parsed.totalXp
          : 0,
      xpTransactions: transactions,
      awardedQuestionIds: Array.isArray(parsed.awardedQuestionIds)
        ? parsed.awardedQuestionIds
        : [],
      completedUnits:
        parsed.completedUnits && typeof parsed.completedUnits === "object"
          ? parsed.completedUnits
          : {},
      completedLevels: Array.isArray(parsed.completedLevels)
        ? parsed.completedLevels
        : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      masteredFlashcardIds: Array.isArray(parsed.masteredFlashcardIds)
        ? parsed.masteredFlashcardIds
        : [],
      awardedFlashcardIds: Array.isArray(parsed.awardedFlashcardIds)
        ? parsed.awardedFlashcardIds
        : [],
      reviewFlashcardIds: Array.isArray(parsed.reviewFlashcardIds)
        ? parsed.reviewFlashcardIds
        : [],
      flashcardHistory: Array.isArray(parsed.flashcardHistory)
        ? parsed.flashcardHistory
        : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      recordedQuizAttemptIds: Array.isArray(parsed.recordedQuizAttemptIds)
        ? parsed.recordedQuizAttemptIds
        : [],
      unlockedAchievements:
        parsed.unlockedAchievements &&
        typeof parsed.unlockedAchievements === "object"
          ? parsed.unlockedAchievements
          : {},
      rankHistory: Array.isArray(parsed.rankHistory) ? parsed.rankHistory : [],
      streak:
        parsed.streak && typeof parsed.streak === "object"
          ? parsed.streak
          : createEmptyStreakSummary(getClientTimeZone()),
    };

    if (!hasTransactionsField) {
      return migrateLegacyProgress(base);
    }

    return base;
  } catch {
    return createEmptyProgress();
  }
}

export function saveLessonProgress(
  progress: UserLessonProgress,
  userId?: unknown
): void {
  if (typeof window === "undefined") return;
  try {
    const resolved = resolveUserId(userId);
    const normalized: UserLessonProgress = {
      ...progress,
      totalXp: sumXpTransactions(progress.xpTransactions),
    };
    const serialized = JSON.stringify(normalized);
    const key = getProgressStorageKey(resolved);
    window.localStorage.setItem(key, serialized);
    if (key === getProgressStorageKey(activeUserId)) {
      cachedStorageKey = key;
      cachedRaw = serialized;
      cachedSnapshot = normalized;
      notifyListeners();
    }
  } catch {
    // Abaikan jika storage penuh atau diblokir oleh mode privat
  }
}

export function resetLessonProgress(userId?: unknown): UserLessonProgress {
  const resolved = resolveUserId(userId);
  const empty = createEmptyProgress();
  saveLessonProgress(empty, resolved);
  if (resolved !== "guest") {
    postProgressMutation(resolved, "/api/progress/reset");
  }
  return empty;
}

function finalizeGamification(
  previousXp: number,
  workingProgress: UserLessonProgress,
  nowIso: string,
  primaryNotice: RewardNotificationItem | null,
  targetUserId: string
): {
  progress: UserLessonProgress;
  newlyUnlocked: UnlockedAchievement[];
  achievementBonusXp: number;
  rankUp: RankHistoryItem | null;
} {
  const evaluated = evaluateAndUnlockAchievements(workingProgress, nowIso);
  let finalProgress = evaluated.progress;

  const rankUp = detectRankUp(previousXp, finalProgress.totalXp, nowIso);
  if (rankUp) {
    finalProgress = {
      ...finalProgress,
      rankHistory: [rankUp, ...finalProgress.rankHistory].slice(0, 30),
    };
  }

  saveLessonProgress(finalProgress, targetUserId);

  const toasts: RewardNotificationItem[] = [];
  if (primaryNotice) {
    toasts.push(primaryNotice);
  }

  for (const medal of evaluated.newlyUnlocked) {
    toasts.push({
      id: `toast-medal-${medal.id}`,
      kind: "achievement",
      title: `Achievement Unlocked: ${medal.title}!`,
      subtitle: `+${medal.bonusXp} Bonus XP!`,
      xpAmount: medal.bonusXp,
    });
  }

  if (rankUp) {
    triggerRankUpCelebration({
      id: rankUp.id,
      fromRank: rankUp.fromRank,
      rank: getRankForXp(finalProgress.totalXp),
      totalXp: finalProgress.totalXp,
    });
  }

  if (toasts.length > 0) {
    pushRewardNotifications(toasts);
  }

  return {
    progress: finalProgress,
    newlyUnlocked: evaluated.newlyUnlocked,
    achievementBonusXp: evaluated.bonusXpGranted,
    rankUp,
  };
}

export interface RecordAttemptInput {
  level: LessonLevel;
  topic: LessonTopic;
  correctQuestionIds: string[];
  totalQuestions: number;
}

export interface RecordAttemptResult {
  progress: UserLessonProgress;
  score: number;
  unitXpEarned: number;
  levelBonusXp: number;
  achievementBonusXp: number;
  totalXpEarned: number;
  newlyUnlocked: UnlockedAchievement[];
  rankUp: RankHistoryItem | null;
  historyEntry: PracticeHistoryItem;
}

/**
 * Menyimpan hasil penyelesaian unit lesson.
 * Aturan XP: +20 XP saat unit selesai pertama kali, +100 XP selesai Level A1, +150 XP selesai Level A2.
 */
export function recordUnitAttempt(
  input: RecordAttemptInput
): RecordAttemptResult {
  const targetUserId = activeUserId;
  const current = loadLessonProgress(targetUserId);
  const previousXp = current.totalXp;
  const unitKey = getUnitKey(input.level.slug, input.topic.slug);
  const score = calculateScore(
    input.correctQuestionIds.length,
    input.totalQuestions
  );
  const now = new Date().toISOString();

  const existingUnit = current.completedUnits[unitKey];
  const updatedUnits = {
    ...current.completedUnits,
    [unitKey]: {
      unitKey,
      levelCode: input.level.code,
      topicSlug: input.topic.slug,
      completed: true,
      bestScore: existingUnit ? Math.max(existingUnit.bestScore, score) : score,
      lastScore: score,
      attempts: existingUnit ? existingUnit.attempts + 1 : 1,
      lastCompletedAt: now,
    },
  };

  let working: UserLessonProgress = {
    ...current,
    completedUnits: updatedUnits,
  };

  // +20 XP menyelesaikan satu unit lesson (hanya 1x per unit)
  const unitTx = grantXpTransaction(working, {
    id: `lesson-unit:${unitKey}`,
    source: "lesson",
    amount: XP_UNIT_COMPLETION_BONUS,
    label: `Menyelesaikan Unit: ${input.topic.title} (${input.level.code})`,
    createdAt: now,
  });
  working = unitTx.progress;
  const unitXpEarned = unitTx.amount;

  // Bonus menyelesaikan seluruh unit pada level (A1 = +100 XP, A2 = +150 XP)
  const wasLevelCompleted = working.completedLevels.includes(input.level.code);
  const isNowLevelCompleted = isLevelCompleted(input.level, working);
  let levelBonusXp = 0;

  if (!wasLevelCompleted && isNowLevelCompleted) {
    const bonusAmount =
      input.level.code === "A2" ? XP_LEVEL_A2_BONUS : XP_LEVEL_A1_BONUS;
    const levelTx = grantXpTransaction(working, {
      id: `lesson-level:${input.level.code}`,
      source: "lesson",
      amount: bonusAmount,
      label: `Menyelesaikan Level ${input.level.code}`,
      createdAt: now,
    });
    working = levelTx.progress;
    levelBonusXp = levelTx.amount;
    working = {
      ...working,
      completedLevels: [...working.completedLevels, input.level.code],
    };
  }

  const activityXp = unitXpEarned + levelBonusXp;

  const historyEntry: PracticeHistoryItem = {
    id: `${unitKey}-${Date.now()}`,
    unitKey,
    levelCode: input.level.code,
    topicSlug: input.topic.slug,
    topicTitle: input.topic.title,
    score,
    correctCount: input.correctQuestionIds.length,
    totalQuestions: input.totalQuestions,
    xpEarned: activityXp,
    unitBonusXp: unitXpEarned,
    levelBonusXp,
    completedAt: now,
  };

  working = {
    ...working,
    history: [historyEntry, ...working.history].slice(0, 30),
  };

  const primaryNotice: RewardNotificationItem | null =
    activityXp > 0
      ? {
          id: `toast-lesson-${unitKey}-${Date.now()}`,
          kind: "xp",
          title: `+${unitXpEarned} XP — Lesson Completed!`,
          subtitle:
            levelBonusXp > 0
              ? `Bonus selesai Level ${input.level.code}: +${levelBonusXp} XP`
              : `${input.topic.title} (${input.level.code})`,
          xpAmount: activityXp,
        }
      : null;

  const finalized = finalizeGamification(
    previousXp,
    applyOptimisticStreak(working, "lesson", now),
    now,
    primaryNotice,
    targetUserId
  );

  if (targetUserId !== "guest") {
    postProgressMutation(targetUserId, "/api/progress/lesson", {
      levelSlug: input.level.slug,
      topicSlug: input.topic.slug,
      correctCount: input.correctQuestionIds.length,
      totalQuestions: input.totalQuestions,
    });
  }

  return {
    progress: finalized.progress,
    score,
    unitXpEarned,
    levelBonusXp,
    achievementBonusXp: finalized.achievementBonusXp,
    totalXpEarned: activityXp + finalized.achievementBonusXp,
    newlyUnlocked: finalized.newlyUnlocked,
    rankUp: finalized.rankUp,
    historyEntry,
  };
}

export interface FlashcardActionResult {
  progress: UserLessonProgress;
  xpEarned: number;
  achievementBonusXp: number;
  newlyMastered: boolean;
  newlyUnlocked: UnlockedAchievement[];
  rankUp: RankHistoryItem | null;
}

/**
 * Menandai kosakata sebagai "Sudah Tahu".
 * +5 XP hanya diberikan satu kali per kosakata unik.
 */
export function markFlashcardMastered(
  cardId: string,
  userId?: unknown
): FlashcardActionResult {
  const targetUserId = resolveUserId(userId);
  const current = loadLessonProgress(targetUserId);
  const previousXp = current.totalXp;
  const now = new Date().toISOString();

  const alreadyMastered = current.masteredFlashcardIds.includes(cardId);
  const alreadyAwarded = current.awardedFlashcardIds.includes(cardId);
  const card = getVocabularyById(cardId);
  const cardLabel = card
    ? `${card.article ? `${card.article} ` : ""}${card.german}`
    : cardId;

  const nextMastered = alreadyMastered
    ? current.masteredFlashcardIds
    : [...current.masteredFlashcardIds, cardId];
  const nextAwarded = alreadyAwarded
    ? current.awardedFlashcardIds
    : [...current.awardedFlashcardIds, cardId];
  const nextReview = current.reviewFlashcardIds.filter((id) => id !== cardId);

  let working: UserLessonProgress = {
    ...current,
    masteredFlashcardIds: nextMastered,
    awardedFlashcardIds: nextAwarded,
    reviewFlashcardIds: nextReview,
  };

  let xpEarned = 0;
  if (!alreadyAwarded) {
    const fcTx = grantXpTransaction(working, {
      id: `flashcard:${cardId}`,
      source: "flashcard",
      amount: XP_PER_FLASHCARD_MASTERED,
      label: `Menguasai Kosakata: ${cardLabel}`,
      createdAt: now,
    });
    working = fcTx.progress;
    xpEarned = fcTx.amount;
  }

  if (!alreadyMastered && card) {
    const entry: FlashcardHistoryItem = {
      id: `fc-${cardId}-${Date.now()}`,
      cardId,
      label: cardLabel,
      category: card.category,
      levelCode: card.level,
      xpEarned,
      completedAt: now,
    };
    working = {
      ...working,
      flashcardHistory: [entry, ...working.flashcardHistory].slice(0, 30),
    };
  }

  const primaryNotice: RewardNotificationItem | null =
    xpEarned > 0
      ? {
          id: `toast-fc-${cardId}-${Date.now()}`,
          kind: "xp",
          title: `+${xpEarned} XP — New Vocabulary Mastered!`,
          subtitle: cardLabel,
          xpAmount: xpEarned,
        }
      : null;

  const finalized = finalizeGamification(
    previousXp,
    applyOptimisticStreak(working, "flashcard", now),
    now,
    primaryNotice,
    targetUserId
  );

  if (targetUserId !== "guest") {
    postProgressMutation(targetUserId, "/api/progress/flashcard", {
      cardId,
      action: "mastered",
    });
  }

  return {
    progress: finalized.progress,
    xpEarned,
    achievementBonusXp: finalized.achievementBonusXp,
    newlyMastered: !alreadyMastered,
    newlyUnlocked: finalized.newlyUnlocked,
    rankUp: finalized.rankUp,
  };
}

/**
 * Menandai kosakata sebagai "Belum Tahu" agar masuk daftar ulang.
 */
export function markFlashcardForReview(
  cardId: string,
  userId?: unknown
): UserLessonProgress {
  const targetUserId = resolveUserId(userId);
  const current = loadLessonProgress(targetUserId);
  const nextMastered = current.masteredFlashcardIds.filter(
    (id) => id !== cardId
  );
  const nextReview = current.reviewFlashcardIds.includes(cardId)
    ? current.reviewFlashcardIds
    : [...current.reviewFlashcardIds, cardId];

  const nextProgress: UserLessonProgress = {
    ...current,
    masteredFlashcardIds: nextMastered,
    reviewFlashcardIds: nextReview,
  };

  saveLessonProgress(nextProgress, targetUserId);
  if (targetUserId !== "guest") {
    postProgressMutation(targetUserId, "/api/progress/flashcard", {
      cardId,
      action: "review",
    });
  }
  return nextProgress;
}

export interface RecordQuizAttemptInput {
  attemptId: string;
  levelCode: LevelCode;
  category: QuizCategory | "All";
  reviews: QuizAnswerReview[];
  durationSeconds: number;
  completed?: boolean;
}

export interface RecordQuizAttemptResult {
  progress: UserLessonProgress;
  entry: QuizHistoryItem;
  alreadyRecorded: boolean;
  achievementBonusXp: number;
  newlyUnlocked: UnlockedAchievement[];
  rankUp: RankHistoryItem | null;
}

/**
 * Menyimpan hasil percobaan Quiz dan menambahkan XP sesuai aturan:
 * +10 XP saat quiz selesai (completed = true) + Bonus +20 XP jika nilai = 100.
 * Menggunakan attemptId agar satu percobaan quiz tidak pernah mendapat XP ganda.
 */
export function recordQuizAttempt(
  input: RecordQuizAttemptInput
): RecordQuizAttemptResult {
  const targetUserId = activeUserId;
  const current = loadLessonProgress(targetUserId);
  const previousXp = current.totalXp;
  const now = new Date().toISOString();
  const isCompleted = input.completed !== false;

  if (current.recordedQuizAttemptIds.includes(input.attemptId)) {
    const existing = current.quizHistory.find(
      (item) => item.attemptId === input.attemptId
    );
    const totalQuestions = input.reviews.length;
    const correctCount = input.reviews.filter((r) => r.isCorrect).length;
    const fallbackEntry: QuizHistoryItem = existing ?? {
      id: input.attemptId,
      attemptId: input.attemptId,
      levelCode: input.levelCode,
      category: input.category,
      score: calculateScore(correctCount, totalQuestions),
      correctCount,
      wrongCount: totalQuestions - correctCount,
      totalQuestions,
      xpEarned: 0,
      durationSeconds: input.durationSeconds,
      completedAt: now,
    };

    return {
      progress: current,
      entry: fallbackEntry,
      alreadyRecorded: true,
      achievementBonusXp: 0,
      newlyUnlocked: [],
      rankUp: null,
    };
  }

  const totalQuestions = input.reviews.length;
  const correctCount = input.reviews.filter((r) => r.isCorrect).length;
  const wrongCount = totalQuestions - correctCount;
  const score = calculateScore(correctCount, totalQuestions);

  let working: UserLessonProgress = {
    ...current,
    recordedQuizAttemptIds: [...current.recordedQuizAttemptIds, input.attemptId],
  };

  let xpEarned = 0;

  if (isCompleted && totalQuestions > 0) {
    const completeTx = grantXpTransaction(working, {
      id: `quiz-complete:${input.attemptId}`,
      source: "quiz",
      amount: XP_QUIZ_COMPLETE,
      label: `Menyelesaikan Quiz ${input.levelCode} (${
        input.category === "All" ? "Semua Kategori" : input.category
      })`,
      createdAt: now,
    });
    working = completeTx.progress;
    xpEarned += completeTx.amount;

    if (score === 100) {
      const perfectTx = grantXpTransaction(working, {
        id: `quiz-perfect:${input.attemptId}`,
        source: "quiz",
        amount: XP_QUIZ_PERFECT_BONUS,
        label: `Bonus Nilai 100 Quiz ${input.levelCode}`,
        createdAt: now,
      });
      working = perfectTx.progress;
      xpEarned += perfectTx.amount;
    }
  }

  const entry: QuizHistoryItem = {
    id: `quiz-${input.attemptId}`,
    attemptId: input.attemptId,
    levelCode: input.levelCode,
    category: input.category,
    score,
    correctCount,
    wrongCount,
    totalQuestions,
    xpEarned,
    durationSeconds: Math.max(0, Math.round(input.durationSeconds)),
    completedAt: now,
  };

  // Hanya quiz yang berhasil diselesaikan tercatat ke riwayat quiz penyelesaian
  if (isCompleted) {
    working = {
      ...working,
      quizHistory: [entry, ...working.quizHistory].slice(0, 30),
    };
  } else {
    // Tetap simpan recordedQuizAttemptIds agar attempt yang kedaluwarsa tidak bisa diklaim ulang
    saveLessonProgress(working, targetUserId);
    return {
      progress: working,
      entry,
      alreadyRecorded: false,
      achievementBonusXp: 0,
      newlyUnlocked: [],
      rankUp: null,
    };
  }

  const primaryNotice: RewardNotificationItem | null =
    xpEarned > 0
      ? {
          id: `toast-quiz-${input.attemptId}`,
          kind: "xp",
          title:
            score === 100
              ? `+${xpEarned} XP — Perfect Quiz Score!`
              : `+${xpEarned} XP — Quiz Completed!`,
          subtitle: `Level ${input.levelCode} · Score ${score}/100`,
          xpAmount: xpEarned,
        }
      : null;

  const workingWithStreak =
    correctCount > 0 ? applyOptimisticStreak(working, "quiz", now) : working;

  const finalized = finalizeGamification(
    previousXp,
    workingWithStreak,
    now,
    primaryNotice,
    targetUserId
  );

  if (targetUserId !== "guest") {
    postProgressMutation(targetUserId, "/api/progress/quiz", {
      attemptId: input.attemptId,
      levelCode: input.levelCode,
      category: input.category,
      reviews: input.reviews,
      durationSeconds: input.durationSeconds,
      completed: isCompleted,
    });
  }

  return {
    progress: finalized.progress,
    entry,
    alreadyRecorded: false,
    achievementBonusXp: finalized.achievementBonusXp,
    newlyUnlocked: finalized.newlyUnlocked,
    rankUp: finalized.rankUp,
  };
}
