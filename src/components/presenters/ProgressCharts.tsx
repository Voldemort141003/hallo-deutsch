import { LevelProgressSummary } from "@/types";
import {
  FlashcardsSummary,
  QuizScorePoint,
  XpBreakdown,
  XpPoint,
} from "@/services/progressAnalytics";

interface ProgressChartsProps {
  xpBreakdown: XpBreakdown;
  xpSeries: XpPoint[];
  quizSeries: QuizScorePoint[];
  lessonSummaries: LevelProgressSummary[];
  flashcardsSummary: FlashcardsSummary;
}

export default function ProgressCharts({
  xpBreakdown,
  xpSeries,
  quizSeries,
  lessonSummaries,
  flashcardsSummary,
}: ProgressChartsProps) {
  const maxXp =
    xpSeries.length > 0 ? Math.max(...xpSeries.map((p) => p.xp), 10) : 10;

  const svgWidth = 420;
  const svgHeight = 160;
  const padX = 24;
  const padY = 18;
  const innerW = svgWidth - padX * 2;
  const innerH = svgHeight - padY * 2;

  const lineCoords = xpSeries.map((point, idx) => {
    const x =
      xpSeries.length === 1
        ? padX + innerW / 2
        : padX + (idx / (xpSeries.length - 1)) * innerW;
    const y = padY + innerH - (point.xp / maxXp) * innerH;
    return { x, y, ...point };
  });

  const polylinePoints = lineCoords.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPoints =
    lineCoords.length > 0
      ? `${lineCoords[0].x},${padY + innerH} ${polylinePoints} ${
          lineCoords[lineCoords.length - 1].x
        },${padY + innerH}`
      : "";

  const learningBars = [
    ...lessonSummaries.map((lvl) => ({
      label: `Lessons ${lvl.levelCode}`,
      detail: `${lvl.completedUnitsCount}/${lvl.totalUnits} unit`,
      percent: lvl.percentage,
      color: lvl.levelCode === "A1" ? "bg-de-gold" : "bg-[#1D4ED8]",
    })),
    {
      label: "Flashcards",
      detail: `${flashcardsSummary.mastered}/${flashcardsSummary.total} kata`,
      percent: flashcardsSummary.percentage,
      color: "bg-emerald-500",
    },
  ];

  return (
    <section aria-labelledby="grafik-progres" className="space-y-5">
      <div>
        <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
          Visualisasi Data
        </p>
        <h2
          id="grafik-progres"
          className="mt-0.5 text-2xl font-black text-de-black"
        >
          Grafik Perkembangan Belajar
        </h2>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Grafik 1: Perkembangan XP */}
        <article className="flex flex-col rounded-xl border-2 border-de-black bg-white p-5 shadow-[4px_4px_0_#111111]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-black text-de-black">
              Perkembangan XP
            </h3>
            <span className="rounded border border-de-black bg-de-gold px-2.5 py-0.5 text-xs font-extrabold text-de-black">
              {xpBreakdown.totalXp} XP
            </span>
          </div>

          {xpSeries.length === 0 ? (
            <div className="mt-5 flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-[#FAF7F0] p-6 text-center text-xs font-medium text-gray-600">
              Belum ada data perkembangan XP. Selesaikan unit, flashcard, atau
              quiz untuk melihat grafik.
            </div>
          ) : (
            <div className="mt-4 flex-1">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                role="img"
                aria-label="Grafik perkembangan XP kumulatif"
                className="h-44 w-full"
              >
                <line
                  x1={padX}
                  y1={padY + innerH}
                  x2={svgWidth - padX}
                  y2={padY + innerH}
                  stroke="#111111"
                  strokeWidth="1.5"
                />
                <line
                  x1={padX}
                  y1={padY}
                  x2={svgWidth - padX}
                  y2={padY}
                  stroke="#d1d5db"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
                {areaPoints && (
                  <polygon
                    points={areaPoints}
                    fill="#ffce00"
                    fillOpacity="0.28"
                  />
                )}
                <polyline
                  fill="none"
                  stroke="#1d4ed8"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={polylinePoints}
                />
                {lineCoords.map((pt, i) => (
                  <g key={`${pt.label}-${i}`}>
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r="4.5"
                      fill="#111111"
                      stroke="#ffce00"
                      strokeWidth="2"
                    />
                    <text
                      x={pt.x}
                      y={svgHeight - 3}
                      textAnchor="middle"
                      fontSize="10"
                      fill="#4b5563"
                    >
                      {pt.label}
                    </text>
                  </g>
                ))}
              </svg>

              <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-gray-700">
                <span>Lessons: {xpBreakdown.lessonsXp} XP</span>
                <span>·</span>
                <span>Flashcards: {xpBreakdown.flashcardsXp} XP</span>
                <span>·</span>
                <span>Quiz: {xpBreakdown.quizXp} XP</span>
                <span>·</span>
                <span>Medal: {xpBreakdown.achievementXp} XP</span>
              </div>
            </div>
          )}
        </article>

        {/* Grafik 2: Performa Quiz */}
        <article className="flex flex-col rounded-xl border-2 border-de-black bg-white p-5 shadow-[4px_4px_0_#111111]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-black text-de-black">Performa Quiz</h3>
            <span className="rounded border border-de-black bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-bold text-[#1D4ED8]">
              Skala 0–100
            </span>
          </div>

          {quizSeries.length === 0 ? (
            <div className="mt-5 flex flex-1 items-center justify-center rounded-lg border-2 border-dashed border-gray-300 bg-[#FAF7F0] p-6 text-center text-xs font-medium text-gray-600">
              Belum ada data quiz. Kerjakan minimal satu quiz untuk melihat
              grafik skor.
            </div>
          ) : (
            <div className="mt-4 flex flex-1 flex-col justify-end">
              <div className="flex h-40 items-end gap-2.5 border-b-2 border-de-black px-2 pb-1 pt-6">
                {quizSeries.map((pt, idx) => {
                  const barHeight = Math.max(8, pt.score);
                  return (
                    <div
                      key={`${pt.label}-${idx}`}
                      className="flex flex-1 flex-col items-center justify-end gap-1"
                      title={`${pt.category}: Score ${pt.score}`}
                    >
                      <span className="text-[11px] font-black text-de-black">
                        {pt.score}
                      </span>
                      <div
                        className={`w-full max-w-[34px] rounded-t border border-de-black transition-all duration-300 ${
                          pt.score >= 80
                            ? "bg-emerald-400"
                            : pt.score >= 50
                              ? "bg-de-gold"
                              : "bg-[#FFE4E6]"
                        }`}
                        style={{ height: `${barHeight}%` }}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-2.5 px-2">
                {quizSeries.map((pt, idx) => (
                  <span
                    key={`${pt.label}-lbl-${idx}`}
                    className="flex-1 text-center text-[11px] font-semibold text-gray-600"
                  >
                    {pt.label}
                  </span>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* Grafik 3: Progres Pembelajaran */}
        <article className="flex flex-col rounded-xl border-2 border-de-black bg-white p-5 shadow-[4px_4px_0_#111111]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-black text-de-black">
              Progres Pembelajaran
            </h3>
            <span className="rounded border border-de-black bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-950">
              Persentase
            </span>
          </div>

          <div className="mt-6 flex-1 space-y-5">
            {learningBars.map((bar) => (
              <div key={bar.label}>
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="font-extrabold text-de-black">
                    {bar.label}
                  </span>
                  <span className="font-bold text-gray-700">
                    {bar.detail} ({bar.percent}%)
                  </span>
                </div>
                <div className="h-3.5 w-full overflow-hidden rounded border border-de-black bg-gray-100">
                  <div
                    className={`h-full transition-all duration-300 ${bar.color}`}
                    style={{ width: `${bar.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </article>
      </div>
    </section>
  );
}
