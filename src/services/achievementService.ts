import {
  AchievementItem,
  MedalDefinition,
  MedalId,
  UnlockedAchievement,
  UserLessonProgress,
} from "@/types";
import { lessonLevels } from "@/services/lessonData";
import { getLevelProgressSummary } from "@/services/lessonScoring";
import { grantXpTransaction } from "@/services/xpService";

export const MEDAL_DEFINITIONS: MedalDefinition[] = [
  {
    id: "first-step",
    title: "First Step",
    requirementText: "Menyelesaikan satu lesson pertama.",
    bonusXp: 10,
    targetValue: 1,
  },
  {
    id: "word-collector",
    title: "Word Collector",
    requirementText: "Menguasai 20 kosakata unik di Flashcards.",
    bonusXp: 25,
    targetValue: 20,
  },
  {
    id: "quiz-master",
    title: "Quiz Master",
    requirementText: "Menyelesaikan 5 quiz.",
    bonusXp: 30,
    targetValue: 5,
  },
  {
    id: "a1-graduate",
    title: "A1 Graduate",
    requirementText: "Menyelesaikan seluruh unit Level A1.",
    bonusXp: 100,
    targetValue:
      lessonLevels.find((lvl) => lvl.code === "A1")?.topics.length ?? 6,
  },
  {
    id: "german-explorer",
    title: "German Explorer",
    requirementText: "Menyelesaikan seluruh unit Level A2.",
    bonusXp: 150,
    targetValue:
      lessonLevels.find((lvl) => lvl.code === "A2")?.topics.length ?? 6,
  },
];

function getProgressValues(progress: UserLessonProgress) {
  const a1Level = lessonLevels.find((l) => l.code === "A1");
  const a2Level = lessonLevels.find((l) => l.code === "A2");

  const a1Summary = a1Level
    ? getLevelProgressSummary(a1Level, progress)
    : undefined;
  const a2Summary = a2Level
    ? getLevelProgressSummary(a2Level, progress)
    : undefined;

  const completedUnitsTotal = Object.values(progress.completedUnits).filter(
    (u) => u.completed
  ).length;
  const masteredVocabCount = new Set(progress.masteredFlashcardIds).size;
  const completedQuizzesCount = progress.quizHistory.length;

  return {
    completedUnitsTotal,
    masteredVocabCount,
    completedQuizzesCount,
    a1CompletedUnits: a1Summary?.completedUnitsCount ?? 0,
    a1TotalUnits: a1Summary?.totalUnits ?? 6,
    a1Completed: Boolean(a1Summary?.completed),
    a2CompletedUnits: a2Summary?.completedUnitsCount ?? 0,
    a2TotalUnits: a2Summary?.totalUnits ?? 6,
    a2Completed: Boolean(a2Summary?.completed),
  };
}

function getMetricForMedal(
  medalId: MedalId,
  values: ReturnType<typeof getProgressValues>
): { current: number; target: number; eligible: boolean } {
  switch (medalId) {
    case "first-step":
      return {
        current: Math.min(values.completedUnitsTotal, 1),
        target: 1,
        eligible: values.completedUnitsTotal >= 1,
      };
    case "word-collector":
      return {
        current: Math.min(values.masteredVocabCount, 20),
        target: 20,
        eligible: values.masteredVocabCount >= 20,
      };
    case "quiz-master":
      return {
        current: Math.min(values.completedQuizzesCount, 5),
        target: 5,
        eligible: values.completedQuizzesCount >= 5,
      };
    case "a1-graduate":
      return {
        current: values.a1CompletedUnits,
        target: values.a1TotalUnits,
        eligible: values.a1Completed,
      };
    case "german-explorer":
      return {
        current: values.a2CompletedUnits,
        target: values.a2TotalUnits,
        eligible: values.a2Completed,
      };
  }
}

export function getAchievementItems(
  progress: UserLessonProgress
): AchievementItem[] {
  const values = getProgressValues(progress);

  return MEDAL_DEFINITIONS.map((def) => {
    const metric = getMetricForMedal(def.id, values);
    const unlockedRecord = progress.unlockedAchievements[def.id];
    const unlocked = Boolean(unlockedRecord);

    return {
      id: def.id,
      title: def.title,
      description: def.requirementText,
      bonusXp: def.bonusXp,
      unlocked,
      unlockedAt: unlockedRecord?.unlockedAt,
      currentValue: unlocked ? metric.target : metric.current,
      targetValue: metric.target,
    };
  });
}

/**
 * Mengevaluasi seluruh achievement berdasarkan data aktivitas nyata.
 * Medal baru yang memenuhi syarat langsung dibuka dan bonus XP diberikan tepat satu kali via xpService.
 */
export function evaluateAndUnlockAchievements(
  progress: UserLessonProgress,
  nowIso?: string
): {
  progress: UserLessonProgress;
  newlyUnlocked: UnlockedAchievement[];
  bonusXpGranted: number;
} {
  const values = getProgressValues(progress);
  const timestamp = nowIso ?? new Date().toISOString();

  let working = progress;
  const newlyUnlocked: UnlockedAchievement[] = [];
  let bonusXpGranted = 0;

  for (const def of MEDAL_DEFINITIONS) {
    if (working.unlockedAchievements[def.id]) {
      continue;
    }

    const metric = getMetricForMedal(def.id, values);
    if (!metric.eligible) {
      continue;
    }

    const unlockedEntry: UnlockedAchievement = {
      id: def.id,
      title: def.title,
      bonusXp: def.bonusXp,
      unlockedAt: timestamp,
    };

    const xpResult = grantXpTransaction(working, {
      id: `achievement:${def.id}`,
      source: "achievement",
      amount: def.bonusXp,
      label: `Medal Terbuka: ${def.title}`,
      createdAt: timestamp,
    });

    working = {
      ...xpResult.progress,
      unlockedAchievements: {
        ...xpResult.progress.unlockedAchievements,
        [def.id]: unlockedEntry,
      },
    };

    newlyUnlocked.push(unlockedEntry);
    bonusXpGranted += xpResult.amount;
  }

  return {
    progress: working,
    newlyUnlocked,
    bonusXpGranted,
  };
}
