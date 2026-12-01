import Link from "next/link";
import type { Level, LevelProgressSummary } from "@/types";

interface LevelListProps {
  levels: Level[];
  lessonSummaries?: LevelProgressSummary[];
}

export default function LevelList({ levels, lessonSummaries }: LevelListProps) {
  return (
    <section className="border-b-2 border-de-black bg-[#FAF7F0]">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-de-red">
              Learning Path
            </p>
            <h2 className="mt-1.5 text-3xl font-black tracking-tight text-de-black">
              Jalur Belajar A1 &amp; A2
            </h2>
          </div>
          <Link
            href="/lessons"
            className="self-start rounded-lg border-2 border-de-black bg-white px-4 py-2 text-xs font-extrabold text-de-black shadow-[3px_3px_0_#111111] transition hover:bg-de-gold"
          >
            Semua Pelajaran →
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {levels.map((lv) => {
            const summary = lessonSummaries?.find(
              (item) => item.levelCode === lv.code
            );

            return (
              <article
                key={lv.code}
                className="flex flex-col justify-between rounded-xl border-2 border-de-black bg-white p-6 shadow-[5px_5px_0_#111111]"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-md border-2 border-de-black px-3 py-1 text-sm font-black ${
                          lv.code === "A1"
                            ? "bg-de-gold text-de-black"
                            : "bg-[#1D4ED8] text-white"
                        }`}
                      >
                        {lv.code}
                      </span>
                      <h3 className="text-xl font-black text-de-black">
                        {lv.title}
                      </h3>
                    </div>

                    {summary && (
                      <span
                        className={`rounded-md border border-de-black px-2.5 py-1 text-xs font-extrabold ${
                          !summary.unlocked
                            ? "bg-gray-200 text-gray-800"
                            : summary.completed
                              ? "bg-emerald-200 text-emerald-950"
                              : "bg-de-gold-soft text-de-black"
                        }`}
                      >
                        {!summary.unlocked
                          ? "Terkunci"
                          : summary.completed
                            ? "Selesai 100%"
                            : `${summary.completedUnitsCount}/${summary.totalUnits} Unit (${summary.percentage}%)`}
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-gray-700">
                    {lv.description}
                  </p>

                  {summary && (
                    <div className="mt-4">
                      <div className="h-3 w-full overflow-hidden rounded border border-de-black bg-gray-100">
                        <div
                          className={`h-full transition-all duration-300 ${
                            summary.completed
                              ? "bg-emerald-500"
                              : lv.code === "A1"
                                ? "bg-de-gold"
                                : "bg-[#1D4ED8]"
                          }`}
                          style={{ width: `${summary.percentage}%` }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    {lv.topics.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-de-black bg-[#FAF7F0] px-2.5 py-1 text-xs font-semibold text-de-black"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <Link
                    href={`/lessons?level=${lv.code}`}
                    className="inline-block rounded-lg border-2 border-de-black bg-de-gold px-4 py-2 text-xs font-black text-de-black shadow-[3px_3px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
                  >
                    Pelajari Level {lv.code} →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
