import { LevelCode, QuizCategory, QuizQuestion } from "@/types";
import { quizQuestions } from "@/services/quizData";
import { normalizeAnswer } from "@/services/lessonScoring";

export type QuizCategoryFilter = "All" | QuizCategory;

export const quizTimerOptions = [
  { label: "Tanpa Timer", seconds: 0 },
  { label: "2 Menit", seconds: 120 },
  { label: "5 Menit", seconds: 300 },
  { label: "10 Menit", seconds: 600 },
];

export function getFilteredQuizQuestions(
  level: LevelCode,
  category: QuizCategoryFilter
): QuizQuestion[] {
  return quizQuestions.filter((q) => {
    if (q.level !== level) return false;
    if (category !== "All" && q.category !== category) return false;
    return true;
  });
}

export function validateQuizAnswer(
  question: QuizQuestion,
  selectedAnswer: string
): boolean {
  if (!selectedAnswer.trim()) return false;
  return normalizeAnswer(selectedAnswer) === normalizeAnswer(question.correctAnswer);
}

export function formatSecondsClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatDurationLabel(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  if (mins === 0) return `${secs} detik`;
  if (secs === 0) return `${mins} menit`;
  return `${mins} menit ${secs} detik`;
}
