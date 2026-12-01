import {
  AchievementItem,
  ActivityTimelineItem,
  LevelProgressSummary,
  UserLessonProgress,
} from "@/types";
import { getAchievementItems } from "@/services/achievementService";
import { getAllVocabulary } from "@/services/vocabularyService";
import { lessonLevels } from "@/services/lessonData";
import { getLevelProgressSummary } from "@/services/lessonScoring";
import { getXpSourceTotals, XpSourceTotals } from "@/services/xpService";

export type XpBreakdown = XpSourceTotals;

export interface FlashcardsSummary {
  total: number;
  mastered: number;
  unmastered: number;
  reviewCount: number;
  percentage: number;
}

export interface QuizPerformanceSummary {
  totalQuizzes: number;
  averageScore: number;
  bestScore: number;
  totalCorrect: number;
  totalWrong: number;
}

export interface XpPoint {
  label: string;
  xp: number;
}

export interface QuizScorePoint {
  label: string;
  score: number;
  category: string;
}

export function calculateXpBreakdown(progress: UserLessonProgress): XpBreakdown {
  return getXpSourceTotals(progress);
}

export function calculateLessonsSummaries(
  progress: UserLessonProgress
): LevelProgressSummary[] {
  return lessonLevels.map((lvl) => getLevelProgressSummary(lvl, progress));
}

export function calculateFlashcardsSummary(
  progress: UserLessonProgress
): FlashcardsSummary {
  const total = getAllVocabulary().length;
  const mastered = progress.masteredFlashcardIds.length;
  const unmastered = Math.max(0, total - mastered);
  const percentage = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return {
    total,
    mastered,
    unmastered,
    reviewCount: progress.reviewFlashcardIds.length,
    percentage,
  };
}

export function calculateQuizPerformance(
  progress: UserLessonProgress
): QuizPerformanceSummary {
  const history = progress.quizHistory;
  const totalQuizzes = history.length;

  if (totalQuizzes === 0) {
    return {
      totalQuizzes: 0,
      averageScore: 0,
      bestScore: 0,
      totalCorrect: 0,
      totalWrong: 0,
    };
  }

  const totalScore = history.reduce((sum, item) => sum + item.score, 0);
  const bestScore = Math.max(...history.map((item) => item.score));
  const totalCorrect = history.reduce((sum, item) => sum + item.correctCount, 0);
  const totalWrong = history.reduce((sum, item) => sum + item.wrongCount, 0);

  return {
    totalQuizzes,
    averageScore: Math.round(totalScore / totalQuizzes),
    bestScore,
    totalCorrect,
    totalWrong,
  };
}

export function buildActivityTimeline(
  progress: UserLessonProgress
): ActivityTimelineItem[] {
  const lessonEvents: ActivityTimelineItem[] = progress.history.map((item) => ({
    id: `lesson-${item.id}`,
    type: "lesson",
    title: `Lesson selesai: ${item.topicTitle}`,
    subtitle: `Level ${item.levelCode} · Score ${item.score} (${item.correctCount}/${item.totalQuestions} benar)`,
    xpEarned: item.xpEarned,
    completedAt: item.completedAt,
  }));

  const flashcardEvents: ActivityTimelineItem[] = progress.flashcardHistory.map(
    (item) => ({
      id: `flashcard-${item.id}`,
      type: "flashcard",
      title: `Kosakata dikuasai: ${item.label}`,
      subtitle: `${item.levelCode} · ${item.category}`,
      xpEarned: item.xpEarned,
      completedAt: item.completedAt,
    })
  );

  const quizEvents: ActivityTimelineItem[] = progress.quizHistory.map((item) => ({
    id: `quiz-${item.id}`,
    type: "quiz",
    title: `Quiz selesai: ${item.levelCode} (${
      item.category === "All" ? "Semua Kategori" : item.category
    })`,
    subtitle: `Score ${item.score} · ${item.correctCount} benar, ${item.wrongCount} salah`,
    xpEarned: item.xpEarned,
    completedAt: item.completedAt,
  }));

  const achievementEvents: ActivityTimelineItem[] = progress.xpTransactions
    .filter((tx) => tx.source === "achievement")
    .map((tx) => ({
      id: `ach-${tx.id}`,
      type: "achievement",
      title: tx.label,
      subtitle: "Bonus XP Achievement",
      xpEarned: tx.amount,
      completedAt: tx.createdAt,
    }));

  const rankEvents: ActivityTimelineItem[] = progress.rankHistory.map(
    (item) => ({
      id: `rank-${item.id}`,
      type: "rank",
      title: `Rank Up: ${item.fromRank} → ${item.toRank}`,
      subtitle: `Total XP mencapai ${item.totalXp} XP`,
      xpEarned: 0,
      completedAt: item.changedAt,
    })
  );

  return [
    ...lessonEvents,
    ...flashcardEvents,
    ...quizEvents,
    ...achievementEvents,
    ...rankEvents,
  ].sort(
    (a, b) =>
      new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime()
  );
}

export function buildAchievements(
  progress: UserLessonProgress
): AchievementItem[] {
  return getAchievementItems(progress);
}

export function buildXpProgressionSeries(
  progress: UserLessonProgress
): XpPoint[] {
  if (progress.xpTransactions.length === 0) {
    return [];
  }

  const chronological = [...progress.xpTransactions].reverse().slice(-10);
  const sumInWindow = chronological.reduce((sum, tx) => sum + tx.amount, 0);
  const baselineXp = Math.max(0, progress.totalXp - sumInWindow);

  let runningXp = baselineXp;
  const points: XpPoint[] = [{ label: "Awal", xp: baselineXp }];

  chronological.forEach((tx, index) => {
    runningXp += tx.amount;
    points.push({
      label: `#${index + 1}`,
      xp: runningXp,
    });
  });

  return points;
}

export function buildQuizScoreSeries(
  progress: UserLessonProgress
): QuizScorePoint[] {
  return [...progress.quizHistory]
    .reverse()
    .slice(-8)
    .map((item, idx) => ({
      label: `Q${idx + 1}`,
      score: item.score,
      category:
        item.category === "All"
          ? `${item.levelCode} All`
          : `${item.levelCode} ${item.category}`,
    }));
}
