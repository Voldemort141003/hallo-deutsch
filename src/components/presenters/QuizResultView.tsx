import FlagStripe from "@/components/common/FlagStripe";
import { formatDurationLabel } from "@/services/quizScoring";
import { QuizAnswerReview, QuizHistoryItem } from "@/types";

interface QuizResultViewProps {
  entry: QuizHistoryItem;
  totalUserXp: number;
  reviews: QuizAnswerReview[];
  timedOut: boolean;
  onRetry: () => void;
  onBackToCenter: () => void;
}

export default function QuizResultView({
  entry,
  totalUserXp,
  reviews,
  timedOut,
  onRetry,
  onBackToCenter,
}: QuizResultViewProps) {
  return (
    <div className="space-y-8">
      {/* Ringkasan Hasil */}
      <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <FlagStripe />
        <div className="p-6 text-center sm:p-10">
          <span
            className={`inline-block rounded-full px-4 py-1 text-xs font-bold uppercase tracking-wider ${
              timedOut
                ? "bg-de-gold-soft text-de-black"
                : entry.score >= 70
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-red-100 text-red-800"
            }`}
          >
            {timedOut ? "Waktu Habis · Quiz Selesai" : "Quiz Selesai"}
          </span>

          <h1 className="mt-4 text-3xl font-extrabold text-de-black md:text-4xl">
            Hasil Quiz Level {entry.levelCode}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Kategori:{" "}
            <span className="font-semibold text-de-black">
              {entry.category === "All" ? "Semua Kategori" : entry.category}
            </span>{" "}
            · Durasi:{" "}
            <span className="font-semibold text-de-black">
              {formatDurationLabel(entry.durationSeconds)}
            </span>
          </p>

          {/* Kartu Metrik Utama */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Score Akhir
              </p>
              <p className="mt-1 text-4xl font-black text-de-black">
                {entry.score}
              </p>
              <p className="mt-1 text-xs text-gray-500">Skala 0–100</p>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                Jawaban Benar
              </p>
              <p className="mt-1 text-4xl font-black text-emerald-700">
                {entry.correctCount}
              </p>
              <p className="mt-1 text-xs text-emerald-700">
                dari {entry.totalQuestions} soal
              </p>
            </div>

            <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-de-red">
                Jawaban Salah
              </p>
              <p className="mt-1 text-4xl font-black text-de-red">
                {entry.wrongCount}
              </p>
              <p className="mt-1 text-xs text-red-700">
                dari {entry.totalQuestions} soal
              </p>
            </div>

            <div className="rounded-2xl bg-de-black p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                Total XP Anda
              </p>
              <p className="mt-1 text-4xl font-black text-de-gold">
                {totalUserXp}
              </p>
              <p className="mt-1 text-xs text-gray-300">
                XP sesi ini: +{entry.xpEarned} XP
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={onRetry}
              className="rounded-xl bg-de-red px-6 py-3 text-sm font-bold text-white transition hover:bg-de-red-dark"
            >
              Ulangi Quiz
            </button>
            <button
              type="button"
              onClick={onBackToCenter}
              className="rounded-xl border border-de-black px-6 py-3 text-sm font-bold text-de-black transition hover:bg-de-black hover:text-de-gold"
            >
              Kembali ke Quiz Center
            </button>
          </div>
        </div>
      </section>

      {/* Review Setiap Pertanyaan */}
      <section aria-labelledby="review-pertanyaan">
        <h2
          id="review-pertanyaan"
          className="mb-4 text-2xl font-bold text-de-black"
        >
          Review Setiap Pertanyaan
        </h2>

        <ol className="space-y-4">
          {reviews.map((item, idx) => (
            <li
              key={item.questionId}
              className={`rounded-2xl border-2 bg-white p-5 shadow-sm ${
                item.isCorrect ? "border-emerald-200" : "border-red-200"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-bold text-gray-700">
                    Soal {idx + 1}
                  </span>
                  <span className="rounded-full bg-de-gold-soft px-2.5 py-0.5 text-xs font-semibold text-de-black">
                    {item.category}
                  </span>
                </div>

                <span
                  className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                    item.isCorrect
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {item.isCorrect
                    ? `Benar (${item.pointsEarned} poin)`
                    : "Salah (0 poin)"}
                </span>
              </div>

              <h3 className="mt-3 text-base font-bold text-de-black">
                {item.question}
              </h3>

              <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <div className="rounded-lg bg-gray-50 p-3">
                  <span className="text-xs font-semibold uppercase text-gray-500">
                    Jawaban Anda:
                  </span>
                  <p
                    className={`mt-0.5 font-bold ${
                      item.isCorrect ? "text-emerald-700" : "text-de-red"
                    }`}
                  >
                    {item.userAnswer || "(Tidak terjawab)"}
                  </p>
                </div>

                <div className="rounded-lg bg-emerald-50/70 p-3">
                  <span className="text-xs font-semibold uppercase text-emerald-700">
                    Jawaban Benar:
                  </span>
                  <p className="mt-0.5 font-bold text-emerald-900">
                    {item.correctAnswer}
                  </p>
                </div>
              </div>

              <p className="mt-3 text-sm text-gray-600">{item.explanation}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
