import Link from "next/link";
import { PracticeHistoryItem } from "@/types";

interface LessonHistoryListProps {
  history: PracticeHistoryItem[];
  title?: string;
  limit?: number;
}

function formatHistoryDate(iso: string): string {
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

export default function LessonHistoryList({
  history,
  title = "Riwayat Lessons Terbaru",
  limit = 6,
}: LessonHistoryListProps) {
  const items = history.slice(0, limit);

  return (
    <section aria-labelledby="riwayat-latihan">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="riwayat-latihan" className="text-2xl font-black text-de-black">
          {title}
        </h2>
        <span className="rounded-md border border-de-black bg-white px-2.5 py-1 text-xs font-bold text-de-black">
          {history.length} sesi tercatat
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-300 bg-white p-6 text-center text-sm font-medium text-gray-600">
          Belum ada riwayat lesson. Pilih salah satu unit untuk mulai
          mengumpulkan XP dan Score.
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-xl border-2 border-de-black bg-white p-4 shadow-[3px_3px_0_#111111] sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded border border-de-black bg-de-gold px-2 py-0.5 text-xs font-black text-de-black">
                    {item.levelCode}
                  </span>
                  <Link
                    href={`/lessons/${item.levelCode.toLowerCase()}/${item.topicSlug}`}
                    className="font-extrabold text-de-black hover:text-[#1D4ED8] hover:underline"
                  >
                    {item.topicTitle}
                  </Link>
                  <span className="text-xs text-gray-400">·</span>
                  <span className="text-xs font-semibold text-gray-600">
                    {formatHistoryDate(item.completedAt)}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-gray-600">
                  Benar {item.correctCount} dari {item.totalQuestions} soal
                  {item.unitBonusXp > 0 &&
                    ` · Bonus Unit +${item.unitBonusXp} XP`}
                  {item.levelBonusXp > 0 &&
                    ` · Bonus Level +${item.levelBonusXp} XP`}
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
                <span className="rounded-md border border-de-black bg-de-black px-3 py-1 text-xs font-black text-de-gold">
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
