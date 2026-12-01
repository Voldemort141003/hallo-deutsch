import { formatDurationLabel } from "@/services/quizScoring";
import { QuizHistoryItem } from "@/types";

interface QuizHistoryListProps {
  history: QuizHistoryItem[];
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function QuizHistoryList({ history }: QuizHistoryListProps) {
  const recent = history.slice(0, 6);

  return (
    <section aria-labelledby="riwayat-quiz">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="riwayat-quiz" className="text-2xl font-black text-de-black">
          Riwayat Quiz Terbaru
        </h2>
        <span className="rounded-md border border-de-black bg-white px-2.5 py-1 text-xs font-bold text-de-black">
          {history.length} percobaan tercatat
        </span>
      </div>

      {recent.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-300 bg-white p-6 text-center text-sm font-medium text-gray-600">
          Belum ada riwayat quiz. Pilih level dan kategori di Quiz Center untuk
          menguji kemampuanmu.
        </div>
      ) : (
        <ul className="space-y-3">
          {recent.map((item) => (
            <li
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-xl border-2 border-de-black bg-white p-4 shadow-[3px_3px_0_#111111] sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border border-de-black bg-de-gold px-2 py-0.5 text-xs font-black text-de-black">
                    {item.levelCode}
                  </span>
                  <span className="font-extrabold text-de-black">
                    {item.category === "All"
                      ? "Semua Kategori"
                      : item.category}
                  </span>
                  <span className="text-xs text-gray-400">·</span>
                  <span className="text-xs font-semibold text-gray-600">
                    {formatDate(item.completedAt)}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-gray-600">
                  {item.correctCount} benar · {item.wrongCount} salah · Durasi{" "}
                  {formatDurationLabel(item.durationSeconds)}
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <span
                  className={`rounded-md border border-de-black px-3 py-1 text-xs font-extrabold ${
                    item.score >= 80
                      ? "bg-emerald-200 text-emerald-950"
                      : item.score >= 50
                        ? "bg-de-gold-soft text-de-black"
                        : "bg-[#FFE4E6] text-de-red-dark"
                  }`}
                >
                  Score: {item.score}
                </span>
                <span className="rounded-md border border-de-black bg-de-black px-3 py-1 text-xs font-extrabold text-de-gold">
                  +{item.xpEarned} XP
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
