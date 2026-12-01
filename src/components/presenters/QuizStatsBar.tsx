import { QuizHistoryItem } from "@/types";

interface QuizStatsBarProps {
  totalXp: number;
  quizHistory: QuizHistoryItem[];
}

export default function QuizStatsBar({
  totalXp,
  quizHistory,
}: QuizStatsBarProps) {
  const attemptsCount = quizHistory.length;
  const bestScore =
    attemptsCount > 0 ? Math.max(...quizHistory.map((h) => h.score)) : 0;
  const avgScore =
    attemptsCount > 0
      ? Math.round(
          quizHistory.reduce((sum, h) => sum + h.score, 0) / attemptsCount
        )
      : 0;

  return (
    <section
      aria-label="Ringkasan statistik quiz"
      className="rounded-2xl border border-gray-200 bg-de-black p-5 text-white shadow-sm sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Total XP
          </p>
          <p className="mt-1 text-2xl font-black text-de-gold">
            {totalXp} <span className="text-sm font-bold text-white">XP</span>
          </p>
        </div>

        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Quiz Diselesaikan
          </p>
          <p className="mt-1 text-2xl font-black text-white">
            {attemptsCount}{" "}
            <span className="text-sm font-semibold text-gray-400">sesi</span>
          </p>
        </div>

        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Score Terbaik
          </p>
          <p className="mt-1 text-2xl font-black text-emerald-400">
            {bestScore}
            <span className="text-sm font-semibold text-gray-400"> / 100</span>
          </p>
        </div>

        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Rata-rata Score
          </p>
          <p className="mt-1 text-2xl font-black text-white">
            {avgScore}
            <span className="text-sm font-semibold text-gray-400"> / 100</span>
          </p>
        </div>
      </div>
    </section>
  );
}
