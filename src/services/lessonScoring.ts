import {
  LessonLevel,
  LessonQuestion,
  LevelCode,
  LevelProgressSummary,
  UserLessonProgress,
} from "@/types";
import { getUnitKey, lessonLevels } from "@/services/lessonData";

export const XP_PER_CORRECT_ANSWER = 10;
export const XP_UNIT_COMPLETION_BONUS = 20;
export const XP_LEVEL_A1_BONUS = 100;
export const XP_LEVEL_A2_BONUS = 150;
export const XP_LEVEL_COMPLETION_BONUS = XP_LEVEL_A1_BONUS;
export const XP_PER_FLASHCARD_MASTERED = 5;
export const XP_QUIZ_COMPLETE = 10;
export const XP_QUIZ_PERFECT_BONUS = 20;

export function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[.,!?;:"'“”‘’]/g, "")
    .replace(/\s+/g, " ");
}

export function validateQuestionAnswer(
  question: LessonQuestion,
  userAnswer: string
): boolean {
  if (!userAnswer.trim()) return false;

  if (question.type === "matching") {
    return userAnswer === "MATCHED_CLEAN";
  }

  if (question.type === "translate") {
    const normalizedInput = normalizeAnswer(userAnswer);
    const candidates = [
      question.correctAnswer,
      ...(question.acceptedAnswers ?? []),
    ];
    return candidates.some((ans) => normalizeAnswer(ans) === normalizedInput);
  }

  return normalizeAnswer(userAnswer) === normalizeAnswer(question.correctAnswer);
}

export function calculateScore(
  correctCount: number,
  totalQuestions: number
): number {
  if (totalQuestions <= 0) return 0;
  return Math.round((correctCount / totalQuestions) * 100);
}

export function isLevelCompleted(
  level: LessonLevel,
  progress: UserLessonProgress
): boolean {
  if (level.topics.length === 0) return false;
  return level.topics.every((topic) => {
    const key = getUnitKey(level.slug, topic.slug);
    return Boolean(progress.completedUnits[key]?.completed);
  });
}

export function isLevelUnlocked(
  levelCode: LevelCode,
  progress: UserLessonProgress
): boolean {
  if (levelCode === "A1") return true;
  const a1Level = lessonLevels.find((l) => l.code === "A1");
  if (!a1Level) return true;
  return isLevelCompleted(a1Level, progress);
}

export function getLevelProgressSummary(
  level: LessonLevel,
  progress: UserLessonProgress
): LevelProgressSummary {
  const totalUnits = level.topics.length;
  const completedUnitsCount = level.topics.filter((topic) => {
    const key = getUnitKey(level.slug, topic.slug);
    return Boolean(progress.completedUnits[key]?.completed);
  }).length;

  const percentage =
    totalUnits > 0 ? Math.round((completedUnitsCount / totalUnits) * 100) : 0;

  return {
    levelCode: level.code,
    totalUnits,
    completedUnitsCount,
    percentage,
    unlocked: isLevelUnlocked(level.code, progress),
    completed: totalUnits > 0 && completedUnitsCount === totalUnits,
  };
}
