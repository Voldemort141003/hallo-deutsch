"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import FeatureList from "@/components/presenters/FeatureList";
import Hero from "@/components/presenters/Hero";
import LevelList from "@/components/presenters/LevelList";
import MotivationBanner from "@/components/presenters/MotivationBanner";
import RankEmblemImage from "@/components/presenters/RankEmblemImage";
import StreakBadge from "@/components/presenters/StreakBadge";
import { features, levels } from "@/services/homeData";
import {
  calculateFlashcardsSummary,
  calculateLessonsSummaries,
} from "@/services/progressAnalytics";
import {
  createEmptyProgress,
  getActiveUserId,
  getProgressSnapshot,
  getServerProgressSnapshot,
  subscribeProgress,
} from "@/services/progressService";
import { getRankStatus } from "@/services/rankService";
import { createEmptyStreakSummary } from "@/services/streakMath";
import type { UserLessonProgress } from "@/types";

interface HomeUser {
  id: string;
  name: string;
  email: string;
}

interface HomeContainerProps {
  initialUser: HomeUser | null;
  initialProgress: UserLessonProgress | null;
}

export default function HomeContainer({
  initialUser,
  initialProgress,
}: HomeContainerProps) {
  const clientSnapshot = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  // Use authoritative server-fetched progress for the initial SSR/hydrated render,
  // and reactively reflect client mutations once synced for the authenticated user.
  const activeProgress: UserLessonProgress | null = initialUser
    ? getActiveUserId() === initialUser.id &&
      (clientSnapshot.totalXp > 0 ||
        Boolean(clientSnapshot.streak?.lastActivityDate) ||
        Object.keys(clientSnapshot.completedUnits).length > 0)
      ? clientSnapshot
      : (initialProgress ?? createEmptyProgress())
    : null;

  const isAuthenticated = Boolean(initialUser && activeProgress);
  const streak =
    activeProgress?.streak ?? createEmptyStreakSummary("Asia/Jakarta");
  const rankStatus = getRankStatus(activeProgress?.totalXp ?? 0);
  const lessonSummaries = activeProgress
    ? calculateLessonsSummaries(activeProgress)
    : undefined;
  const flashcardSummary = activeProgress
    ? calculateFlashcardsSummary(activeProgress)
    : null;

  const totalCompletedUnits =
    lessonSummaries?.reduce((acc, s) => acc + s.completedUnitsCount, 0) ?? 0;
  const totalLessonUnits =
    lessonSummaries?.reduce((acc, s) => acc + s.totalUnits, 0) ?? 0;
  const overallLessonPct =
    totalLessonUnits > 0
      ? Math.round((totalCompletedUnits / totalLessonUnits) * 100)
      : 0;

  return (
    <>
      <Hero userName={initialUser?.name ?? null} />

      {/* Learning Progress Section */}
      <section className="border-b-2 border-de-black bg-white">
        <div className="mx-auto max-w-6xl px-4 py-12">
          {isAuthenticated && activeProgress ? (
            <div className="rounded-xl border-2 border-de-black bg-[#FAF7F0] p-6 shadow-[6px_6px_0_#111111]">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-de-black pb-4">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                    Ringkasan Progres Pribadi
                  </p>
                  <h2 className="mt-1 text-2xl font-black text-de-black">
                    Statistik Belajar Kamu Hari Ini
                  </h2>
                </div>

                <Link
                  href="/progress"
                  className="rounded-lg border-2 border-de-black bg-de-gold px-4 py-2 text-xs font-black text-de-black shadow-[3px_3px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
                >
                  Lanjutkan Belajar →
                </Link>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* 1. Current Streak */}
                <div className="rounded-xl border-2 border-de-black bg-white p-4 shadow-[3px_3px_0_#111111]">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-gray-600">
                    Daily Streak
                  </p>
                  <div className="mt-2">
                    <StreakBadge
                      currentStreak={streak.currentStreak}
                      status={streak.status}
                    />
                  </div>
                  <p className="mt-2 text-xs font-semibold text-gray-700">
                    Rekor terbaik: {streak.longestStreak} hari ·{" "}
                    {streak.todayActivityDone
                      ? "Hari ini selesai"
                      : "Belum latihan hari ini"}
                  </p>
                </div>

                {/* 2. Total XP */}
                <div className="rounded-xl border-2 border-de-black bg-de-gold p-4 shadow-[3px_3px_0_#111111]">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-de-black">
                    Total XP
                  </p>
                  <p className="mt-2 text-3xl font-black text-de-black">
                    {activeProgress.totalXp}{" "}
                    <span className="text-sm font-extrabold">XP</span>
                  </p>
                  <p className="mt-2 text-xs font-bold text-de-black">
                    {flashcardSummary?.mastered ?? 0} kosakata dikuasai
                  </p>
                </div>

                {/* 3. Current Rank */}
                <div className="flex items-center gap-3 rounded-xl border-2 border-de-black bg-white p-4 shadow-[3px_3px_0_#111111]">
                  <RankEmblemImage
                    rank={rankStatus.currentRank}
                    sizeClass="h-14 w-14"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-gray-600">
                      Rank Saat Ini
                    </p>
                    <p className="truncate text-lg font-black text-de-black">
                      {rankStatus.currentRank.name}
                    </p>
                    <p className="text-xs font-semibold text-[#1D4ED8]">
                      {rankStatus.isMaxRank
                        ? "Rank Tertinggi"
                        : `${rankStatus.xpNeededForNext} XP ke ${rankStatus.nextRank?.name}`}
                    </p>
                  </div>
                </div>

                {/* 4. Overall Learning Progress */}
                <div className="rounded-xl border-2 border-de-black bg-white p-4 shadow-[3px_3px_0_#111111]">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-gray-600">
                    Progres Lessons
                  </p>
                  <p className="mt-2 text-2xl font-black text-de-black">
                    {overallLessonPct}%
                    <span className="ml-2 text-xs font-bold text-gray-600">
                      ({totalCompletedUnits}/{totalLessonUnits} Unit)
                    </span>
                  </p>
                  <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded border border-de-black bg-gray-100">
                    <div
                      className="h-full bg-emerald-500 transition-all duration-300"
                      style={{ width: `${overallLessonPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col justify-between gap-6 rounded-xl border-2 border-de-black bg-[#FAF7F0] p-6 shadow-[6px_6px_0_#111111] md:flex-row md:items-center">
              <div className="max-w-2xl">
                <span className="inline-block rounded-md border border-de-black bg-emerald-200 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-emerald-950">
                  Akun &amp; Sinkronisasi Progres
                </span>
                <h2 className="mt-3 text-2xl font-black text-de-black">
                  Simpan Daily Streak, XP, dan Rank Kamu Secara Pribadi
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-700">
                  Masuk atau buat akun gratis untuk membuka Flashcards CEFR
                  A1–C2, Quiz Interaktif, serta Progress Dashboard lengkap dengan
                  pelacakan Daily Streak sesuai zona waktumu.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  href="/register"
                  className="rounded-lg border-2 border-de-black bg-[#1D4ED8] px-5 py-3 text-sm font-black text-white shadow-[4px_4px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
                >
                  Daftar Akun
                </Link>
                <Link
                  href="/login"
                  className="rounded-lg border-2 border-de-black bg-de-gold px-5 py-3 text-sm font-black text-de-black shadow-[4px_4px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
                >
                  Login
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <FeatureList features={features} />
      <LevelList levels={levels} lessonSummaries={lessonSummaries} />
      <MotivationBanner isAuthenticated={isAuthenticated} streak={streak} />
    </>
  );
}
