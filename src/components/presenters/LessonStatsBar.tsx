"use client";

import { useState } from "react";
import { LevelProgressSummary } from "@/types";

interface LessonStatsBarProps {
  totalXp: number;
  summaries: LevelProgressSummary[];
  onResetProgress?: () => void;
}

export default function LessonStatsBar({
  totalXp,
  summaries,
  onResetProgress,
}: LessonStatsBarProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalUnits = summaries.reduce((sum, s) => sum + s.totalUnits, 0);
  const completedUnits = summaries.reduce(
    (sum, s) => sum + s.completedUnitsCount,
    0
  );
  const overallPercent =
    totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;
  const a2Summary = summaries.find((s) => s.levelCode === "A2");

  return (
    <section
      aria-label="Ringkasan progres belajar"
      className="rounded-xl border-2 border-de-black bg-white p-5 text-de-black shadow-[5px_5px_0_#111111] sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border-2 border-de-black bg-de-gold p-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-de-black">
            Total XP
          </p>
          <p className="mt-1 text-2xl font-black text-de-black">
            {totalXp} <span className="text-sm font-extrabold">XP</span>
          </p>
        </div>

        <div className="rounded-lg border-2 border-de-black bg-[#FAF7F0] p-4">
          <p className="text-xs font-extrabold uppercase tracking-wider text-gray-700">
            Unit Selesai
          </p>
          <p className="mt-1 text-2xl font-black text-de-black">
            {completedUnits}{" "}
            <span className="text-sm font-bold text-gray-600">
              / {totalUnits} unit
            </span>
          </p>
        </div>

        <div className="rounded-lg border-2 border-de-black bg-[#EFF6FF] p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
              Progres Total
            </p>
            <span className="text-xs font-black text-[#1D4ED8]">
              {overallPercent}%
            </span>
          </div>
          <div className="mt-2.5 h-3 w-full overflow-hidden rounded border border-de-black bg-white">
            <div
              className="h-full bg-emerald-500 transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg border-2 border-de-black bg-[#FAF7F0] p-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-gray-700">
              Status Level
            </p>
            <p className="mt-1 text-sm font-black text-de-black">
              A1 Terbuka ·{" "}
              <span
                className={
                  a2Summary?.unlocked ? "text-emerald-700" : "text-de-red"
                }
              >
                {a2Summary?.unlocked ? "A2 Terbuka" : "A2 Terkunci"}
              </span>
            </p>
          </div>

          {onResetProgress && totalXp > 0 && (
            <div className="mt-2">
              {confirmReset ? (
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      onResetProgress();
                      setConfirmReset(false);
                    }}
                    className="rounded border border-de-black bg-de-red px-2.5 py-1 font-bold text-white"
                  >
                    Ya, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="font-bold text-gray-700 hover:text-de-black"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="text-xs font-bold text-gray-600 underline-offset-2 hover:text-de-red hover:underline"
                >
                  Reset progres
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
