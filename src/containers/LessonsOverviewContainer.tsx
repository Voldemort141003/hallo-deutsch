"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import LessonHistoryList from "@/components/presenters/LessonHistoryList";
import LessonLevelCard from "@/components/presenters/LessonLevelCard";
import LessonStatsBar from "@/components/presenters/LessonStatsBar";
import LessonUnitPath from "@/components/presenters/LessonUnitPath";
import { lessonLevels } from "@/services/lessonData";
import { getLevelProgressSummary } from "@/services/lessonScoring";
import {
  getActiveUserId,
  getProgressSnapshot,
  getServerProgressSnapshot,
  resetLessonProgress,
  subscribeProgress,
} from "@/services/progressService";
import { LessonLevel, UserLessonProgress } from "@/types";

interface LessonsOverviewContainerProps {
  selectedLevel?: LessonLevel;
  invalidLevelParam?: string;
  initialUserId?: string | null;
  initialProgress?: UserLessonProgress | null;
}

export default function LessonsOverviewContainer({
  selectedLevel,
  invalidLevelParam,
  initialUserId,
  initialProgress,
}: LessonsOverviewContainerProps) {
  const clientSnapshot = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const hasSyncedClient =
    initialUserId && getActiveUserId() === initialUserId
      ? clientSnapshot.totalXp > 0 ||
        Object.keys(clientSnapshot.completedUnits).length > 0 ||
        clientSnapshot.history.length > 0
      : !initialUserId;

  const progress =
    hasSyncedClient || !initialProgress ? clientSnapshot : initialProgress;

  const summaries = lessonLevels.map((lvl) =>
    getLevelProgressSummary(lvl, progress)
  );
  const summaryByCode = Object.fromEntries(
    summaries.map((s) => [s.levelCode, s])
  );
  const a1Summary = summaryByCode["A1"];

  const displayedLevels = selectedLevel ? [selectedLevel] : lessonLevels;

  return (
    <>
      <div className="mt-8">
        <LessonStatsBar
          totalXp={progress.totalXp}
          summaries={summaries}
          onResetProgress={resetLessonProgress}
        />
      </div>

      {/* Filter Level (?level=A1 | ?level=A2) */}
      <nav
        aria-label="Filter level pelajaran"
        className="mt-8 flex flex-wrap items-center gap-2.5"
      >
        <Link
          href="/lessons"
          className={`rounded-lg border-2 border-de-black px-4 py-2 text-xs font-extrabold transition ${
            !selectedLevel
              ? "bg-de-gold text-de-black shadow-[3px_3px_0_#111111]"
              : "bg-white text-de-black hover:bg-[#FFF7D1]"
          }`}
        >
          Semua Level
        </Link>
        {lessonLevels.map((lvl) => {
          const isActive = selectedLevel?.code === lvl.code;
          const isUnlocked = summaryByCode[lvl.code]?.unlocked ?? true;
          return (
            <Link
              key={lvl.code}
              href={`/lessons?level=${lvl.code}`}
              className={`rounded-lg border-2 border-de-black px-4 py-2 text-xs font-extrabold transition ${
                isActive
                  ? "bg-de-gold text-de-black shadow-[3px_3px_0_#111111]"
                  : "bg-white text-de-black hover:bg-[#EFF6FF]"
              }`}
            >
              Level {lvl.code} · {lvl.title}
              {!isUnlocked ? " (Terkunci)" : ""}
            </Link>
          );
        })}
      </nav>

      {invalidLevelParam && (
        <div
          role="status"
          className="mt-6 rounded-xl border-2 border-de-black bg-[#FFF7D1] px-4 py-3 text-sm font-medium text-de-black"
        >
          Level{" "}
          <span className="font-bold">&ldquo;{invalidLevelParam}&rdquo;</span>{" "}
          tidak ditemukan. Menampilkan seluruh milestone belajar yang tersedia.
        </div>
      )}

      {/* Connected Vertical Learning Journey Roadmap */}
      <section aria-labelledby="learning-roadmap-heading" className="mt-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#1D4ED8]">
              Learning Roadmap
            </p>
            <h2
              id="learning-roadmap-heading"
              className="mt-1 text-2xl font-black text-de-black sm:text-3xl"
            >
              Milestone &amp; Daftar Unit
            </h2>
          </div>
          <span className="text-xs font-bold text-gray-700">
            Selesaikan seluruh unit A1 untuk membuka Level A2
          </span>
        </div>

        <div className="relative space-y-6 md:pl-10 md:before:absolute md:before:bottom-8 md:before:left-4 md:before:top-8 md:before:w-0.5 md:before:bg-de-black">
          {displayedLevels.map((lvl, idx) => {
            const summary = summaryByCode[lvl.code];
            const isUnlocked = summary?.unlocked ?? lvl.code === "A1";
            const milestoneNum =
              lessonLevels.findIndex((x) => x.code === lvl.code) + 1;

            return (
              <div key={lvl.code} className="relative">
                {/* Timeline node on desktop/tablet */}
                <span
                  aria-hidden="true"
                  className={`hidden md:absolute md:-left-10 md:top-7 md:flex md:h-8 md:w-8 md:items-center md:justify-center md:rounded-full md:border-2 md:border-de-black md:text-xs md:font-black ${
                    summary?.completed
                      ? "bg-emerald-400 text-emerald-950"
                      : isUnlocked
                        ? "bg-de-gold text-de-black"
                        : "bg-gray-300 text-gray-700"
                  }`}
                >
                  {summary?.completed ? "✓" : milestoneNum}
                </span>

                <div className="space-y-4">
                  <LessonLevelCard
                    level={lvl}
                    summary={summary}
                    milestoneNumber={milestoneNum}
                    unlockRequirementText={
                      lvl.code === "A2" && a1Summary
                        ? `Selesaikan seluruh unit A1 untuk membuka Level A2 (${a1Summary.completedUnitsCount}/${a1Summary.totalUnits} unit selesai).`
                        : undefined
                    }
                  />

                  <LessonUnitPath
                    level={lvl}
                    completedUnits={progress.completedUnits}
                    locked={!isUnlocked}
                  />
                </div>

                {/* Directional step connector between milestones */}
                {idx < displayedLevels.length - 1 && (
                  <div className="mt-6 flex items-center justify-center md:justify-start">
                    <span className="inline-flex items-center gap-2 rounded-lg border-2 border-de-black bg-white px-3.5 py-1.5 text-xs font-black text-de-black shadow-[2px_2px_0_#111111]">
                      <span>↓</span>
                      <span>
                        Lanjut ke Milestone{" "}
                        {String(milestoneNum + 1).padStart(2, "0")}
                      </span>
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Riwayat Latihan */}
      <div className="mt-14">
        <LessonHistoryList history={progress.history} />
      </div>
    </>
  );
}
