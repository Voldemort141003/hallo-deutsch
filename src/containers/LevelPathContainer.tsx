"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import FlagStripe from "@/components/common/FlagStripe";
import LessonHistoryList from "@/components/presenters/LessonHistoryList";
import LessonUnitPath from "@/components/presenters/LessonUnitPath";
import { lessonLevels } from "@/services/lessonData";
import { getLevelProgressSummary } from "@/services/lessonScoring";
import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  subscribeProgress,
} from "@/services/progressService";
import { LessonLevel } from "@/types";

interface LevelPathContainerProps {
  level: LessonLevel;
}

export default function LevelPathContainer({ level }: LevelPathContainerProps) {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const summary = getLevelProgressSummary(level, progress);
  const a1Level = lessonLevels.find((l) => l.code === "A1");
  const a1Summary = a1Level
    ? getLevelProgressSummary(a1Level, progress)
    : undefined;
  const otherLevel = lessonLevels.find((l) => l.code !== level.code);

  const levelHistory = progress.history.filter(
    (item) => item.levelCode === level.code
  );
  const totalQuestions = level.topics.reduce(
    (sum, topic) => sum + topic.questions.length,
    0
  );

  // Gerbang kunci Level A2 sampai A1 selesai
  if (!summary.unlocked) {
    return (
      <section className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <FlagStripe />
        <div className="p-6 text-center sm:p-10">
          <span className="inline-block rounded-full bg-gray-900 px-3.5 py-1 text-xs font-bold text-de-gold">
            Level {level.code} Terkunci
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-de-black md:text-4xl">
            Selesaikan Level A1 Terlebih Dahulu
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-gray-600">
            Untuk membuka Level {level.code} ({level.title}), selesaikan seluruh{" "}
            {a1Summary?.totalUnits ?? 6} unit pada Level A1 terlebih dahulu.
          </p>

          {a1Summary && (
            <div className="mx-auto mt-6 max-w-md rounded-xl bg-gray-50 p-4 text-left">
              <div className="flex items-center justify-between text-xs font-bold text-de-black">
                <span>
                  Progres A1: {a1Summary.completedUnitsCount}/
                  {a1Summary.totalUnits} unit
                </span>
                <span>{a1Summary.percentage}%</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-de-gold transition-all duration-300"
                  style={{ width: `${a1Summary.percentage}%` }}
                />
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              href="/lessons/a1"
              className="rounded-lg bg-de-red px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-de-red-dark"
            >
              Lanjutkan Level A1 →
            </Link>
            <Link
              href="/lessons"
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-de-black transition hover:border-de-black"
            >
              ← Kembali ke Daftar Level
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      {/* Banner Level & Progress Bar */}
      <section className="mt-6 overflow-hidden rounded-2xl bg-de-black text-white shadow-sm">
        <FlagStripe />
        <div className="p-6 sm:p-8 md:p-10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-lg bg-de-gold px-3 py-1 text-sm font-black text-de-black">
                {level.code}
              </span>
              <span className="rounded-full border border-emerald-400/50 px-3 py-0.5 text-xs font-semibold text-emerald-300">
                {summary.completed ? "Level Selesai (+100 XP)" : "Terbuka"}
              </span>
              <span className="text-sm text-gray-300">
                {level.topics.length} unit · {totalQuestions} soal
              </span>
            </div>

            <div className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-de-gold">
              Total XP Anda: {progress.totalXp} XP
            </div>
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight md:text-5xl">
            Level {level.code}:{" "}
            <span className="text-de-gold">{level.title}</span>
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-gray-300">
            {level.description}
          </p>

          {/* Progress Bar Level */}
          <div className="mt-6 max-w-xl rounded-xl bg-white/10 p-4">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span>
                Progres Level {level.code}: {summary.completedUnitsCount} /{" "}
                {summary.totalUnits} unit selesai
              </span>
              <span className="text-de-gold">{summary.percentage}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-de-gold transition-all duration-300"
                style={{ width: `${summary.percentage}%` }}
              />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href={`/lessons/${level.slug}/${level.topics[0].slug}?mode=practice`}
              className="rounded-lg bg-de-red px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-de-red-dark"
            >
              Mulai Latihan Unit 1 →
            </Link>
            <Link
              href="/lessons"
              className="rounded-lg border border-white/25 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-de-gold hover:text-de-gold"
            >
              ← Semua Level
            </Link>
            {otherLevel && (
              <Link
                href={`/lessons/${otherLevel.slug}`}
                className="rounded-lg border border-de-gold/60 px-5 py-2.5 text-sm font-semibold text-de-gold transition hover:bg-de-gold hover:text-de-black"
              >
                Lihat Level {otherLevel.code}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Learning Path Unit */}
      <section className="mt-12" aria-labelledby="learning-path">
        <div className="mb-6">
          <h2 id="learning-path" className="text-2xl font-bold text-de-black">
            Learning Path Level {level.code}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Pelajari materi singkat dan kerjakan latihan interaktif di setiap
            unit untuk meraih XP dan membuka Level A2.
          </p>
        </div>

        <LessonUnitPath level={level} completedUnits={progress.completedUnits} />
      </section>

      {/* Riwayat Level Ini */}
      <LessonHistoryList
        history={levelHistory}
        title={`Riwayat Latihan Level ${level.code}`}
      />
    </>
  );
}
