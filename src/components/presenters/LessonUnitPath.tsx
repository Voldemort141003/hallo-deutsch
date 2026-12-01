import Link from "next/link";
import { getUnitKey } from "@/services/lessonData";
import { LessonLevel, UnitProgress } from "@/types";

interface LessonUnitPathProps {
  level: LessonLevel;
  completedUnits: Record<string, UnitProgress>;
  locked?: boolean;
}

export default function LessonUnitPath({
  level,
  completedUnits,
  locked = false,
}: LessonUnitPathProps) {
  const firstIncompleteIndex = level.topics.findIndex((topic) => {
    const key = getUnitKey(level.slug, topic.slug);
    return !completedUnits[key]?.completed;
  });

  return (
    <ol className="grid gap-4 md:grid-cols-2">
      {level.topics.map((topic, index) => {
        const key = getUnitKey(level.slug, topic.slug);
        const unitProgress = completedUnits[key];
        const isDone = !locked && Boolean(unitProgress?.completed);
        const isCurrent = !locked && index === firstIncompleteIndex;

        return (
          <li
            key={topic.slug}
            className={`flex flex-col justify-between rounded-xl border-2 border-de-black p-5 transition ${
              locked
                ? "bg-gray-100 text-gray-600"
                : isCurrent
                  ? "bg-[#FFFDF7] shadow-[4px_4px_0_#111111]"
                  : isDone
                    ? "bg-emerald-50 shadow-[3px_3px_0_#111111]"
                    : "bg-white shadow-[3px_3px_0_#111111]"
            }`}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-md border border-de-black text-xs font-black ${
                      locked
                        ? "bg-gray-300 text-gray-700"
                        : isDone
                          ? "bg-emerald-400 text-emerald-950"
                          : isCurrent
                            ? "bg-de-gold text-de-black"
                            : "bg-de-black text-white"
                    }`}
                  >
                    {locked ? "🔒" : isDone ? "✓" : index + 1}
                  </span>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-gray-700">
                    Unit {index + 1}
                  </span>
                </div>

                {locked ? (
                  <span className="rounded border border-de-black bg-gray-200 px-2 py-0.5 text-[11px] font-bold text-gray-700">
                    Terkunci
                  </span>
                ) : isDone ? (
                  <span className="rounded border border-de-black bg-emerald-200 px-2 py-0.5 text-[11px] font-extrabold text-emerald-950">
                    Selesai · Score {unitProgress.bestScore}
                  </span>
                ) : isCurrent ? (
                  <span className="rounded border border-de-black bg-de-gold px-2 py-0.5 text-[11px] font-extrabold text-de-black">
                    Berikutnya
                  </span>
                ) : (
                  <span className="rounded border border-gray-300 bg-gray-100 px-2 py-0.5 text-[11px] font-bold text-gray-700">
                    Terbuka
                  </span>
                )}
              </div>

              <h4 className="mt-3 text-lg font-black text-de-black">
                {topic.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-gray-700">
                {topic.description}
              </p>

              <p className="mt-2.5 text-[11px] font-bold text-gray-600">
                {topic.vocabulary.length} kosakata · {topic.questions.length}{" "}
                soal
                {unitProgress && !locked
                  ? ` · Score terakhir ${unitProgress.lastScore} (${unitProgress.attempts}x)`
                  : ""}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-gray-200 pt-3">
              {locked ? (
                <span className="text-xs font-bold text-gray-500">
                  Selesaikan Level A1 untuk membuka unit ini
                </span>
              ) : (
                <>
                  <Link
                    href={`/lessons/${level.slug}/${topic.slug}?mode=practice`}
                    className={`rounded-lg border-2 border-de-black px-3.5 py-1.5 text-xs font-black transition ${
                      isDone
                        ? "bg-white text-de-black hover:bg-de-gold"
                        : "bg-de-gold text-de-black shadow-[2px_2px_0_#111111] hover:translate-x-[1px] hover:translate-y-[1px]"
                    }`}
                  >
                    {isDone ? "Ulangi Latihan" : "Mulai Latihan →"}
                  </Link>
                  <Link
                    href={`/lessons/${level.slug}/${topic.slug}`}
                    className="rounded-lg border border-de-black bg-white px-3 py-1.5 text-xs font-bold text-de-black hover:bg-[#FAF7F0]"
                  >
                    Materi Singkat
                  </Link>
                </>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
