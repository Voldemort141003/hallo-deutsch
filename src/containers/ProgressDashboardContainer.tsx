"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import AchievementSection from "@/components/presenters/AchievementSection";
import LessonHistoryList from "@/components/presenters/LessonHistoryList";
import ProgressActivityTimeline from "@/components/presenters/ProgressActivityTimeline";
import ProgressCharts from "@/components/presenters/ProgressCharts";
import QuizHistoryList from "@/components/presenters/QuizHistoryList";
import RankCard from "@/components/presenters/RankCard";
import StreakSummary from "@/components/presenters/StreakSummary";
import { getUnitKey, lessonLevels } from "@/services/lessonData";
import {
  buildAchievements,
  buildActivityTimeline,
  buildQuizScoreSeries,
  buildXpProgressionSeries,
  calculateFlashcardsSummary,
  calculateLessonsSummaries,
  calculateQuizPerformance,
  calculateXpBreakdown,
} from "@/services/progressAnalytics";
import {
  createEmptyProgress,
  getActiveUserId,
  getProgressSnapshot,
  getServerProgressSnapshot,
  subscribeProgress,
  syncAuthenticatedProgress,
} from "@/services/progressService";
import { getRankStatus } from "@/services/rankService";
import type { UserLessonProgress } from "@/types";

interface ProgressDashboardContainerProps {
  initialUserId?: string;
  initialProgress?: UserLessonProgress | null;
}

export default function ProgressDashboardContainer({
  initialUserId,
  initialProgress,
}: ProgressDashboardContainerProps) {
  const [refreshing, setRefreshing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const clientSnapshot = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const hasSyncedClient =
    Boolean(initialUserId) &&
    getActiveUserId() === initialUserId &&
    (clientSnapshot.totalXp > 0 ||
      Boolean(clientSnapshot.streak?.lastActivityDate) ||
      Object.keys(clientSnapshot.completedUnits).length > 0 ||
      clientSnapshot.masteredFlashcardIds.length > 0 ||
      clientSnapshot.quizHistory.length > 0);

  const progress: UserLessonProgress = hasSyncedClient
    ? clientSnapshot
    : (initialProgress ?? clientSnapshot ?? createEmptyProgress());

  const isLoading = !initialProgress && refreshing;

  const xpBreakdown = calculateXpBreakdown(progress);
  const rankStatus = getRankStatus(xpBreakdown.totalXp);
  const lessonSummaries = calculateLessonsSummaries(progress);
  const flashcardsSummary = calculateFlashcardsSummary(progress);
  const quizPerformance = calculateQuizPerformance(progress);
  const timeline = buildActivityTimeline(progress);
  const achievements = buildAchievements(progress);
  const xpSeries = buildXpProgressionSeries(progress);
  const quizSeries = buildQuizScoreSeries(progress);

  const completedLessonsCount = lessonSummaries.reduce(
    (sum, s) => sum + s.completedUnitsCount,
    0
  );
  const totalLessonsCount = lessonSummaries.reduce(
    (sum, s) => sum + s.totalUnits,
    0
  );

  // Determine the next actionable unlocked lesson unit for Continue Learning CTA
  let continueHref = "/lessons";
  let continueLabel = "Lanjutkan Belajar →";
  for (const lvl of lessonLevels) {
    const summary = lessonSummaries.find((s) => s.levelCode === lvl.code);
    if (!summary?.unlocked) continue;
    const nextTopic = lvl.topics.find((topic) => {
      const key = getUnitKey(lvl.slug, topic.slug);
      return !progress.completedUnits[key]?.completed;
    });
    if (nextTopic) {
      continueHref = `/lessons/${lvl.slug}/${nextTopic.slug}`;
      continueLabel = `Lanjutkan: ${lvl.code} · ${nextTopic.title} →`;
      break;
    }
  }

  const hasAnyActivity =
    xpBreakdown.totalXp > 0 ||
    timeline.length > 0 ||
    flashcardsSummary.mastered > 0 ||
    quizPerformance.totalQuizzes > 0 ||
    (progress.streak?.currentStreak ?? 0) > 0;

  async function handleRetrySync() {
    if (!initialUserId) return;
    setRefreshing(true);
    setSyncError(null);
    try {
      await syncAuthenticatedProgress(initialUserId);
    } catch {
      setSyncError("Gagal menyegarkan progres dari server. Silakan coba lagi.");
    } finally {
      setRefreshing(false);
    }
  }

  if (isLoading) {
    return (
      <div className="mt-8 space-y-6" aria-busy="true" aria-label="Memuat progres">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-xl border-2 border-de-black bg-white p-4"
            />
          ))}
        </div>
        <div className="h-56 animate-pulse rounded-xl border-2 border-de-black bg-white" />
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-12">
      {/* Error fallback banner */}
      {syncError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-de-black bg-[#FFE4E6] px-4 py-3 text-sm font-semibold text-de-red-dark"
        >
          <span>{syncError}</span>
          <button
            type="button"
            onClick={handleRetrySync}
            disabled={refreshing}
            className="rounded-lg border-2 border-de-black bg-white px-3 py-1 text-xs font-extrabold text-de-black"
          >
            {refreshing ? "Menyegarkan..." : "Coba Lagi"}
          </button>
        </div>
      )}

      {/* 8. Empty State Onboarding */}
      {!hasAnyActivity && (
        <div className="rounded-xl border-2 border-de-black bg-[#FFF7D1] p-6 text-de-black shadow-[5px_5px_0_#111111]">
          <span className="inline-block rounded border border-de-black bg-white px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider">
            Selamat Datang
          </span>
          <h2 className="mt-3 text-xl font-black sm:text-2xl">
            Belum Ada Progres Belajar Tercatat
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-gray-800">
            Mulai langkah pertamamu melalui Lessons, Flashcard, atau Quiz untuk
            menyalakan Daily Streak, mengumpulkan XP, naik Rank dari Anfänger ke
            Deutschmeister, dan membuka koleksi Medal.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/lessons"
              className="rounded-lg border-2 border-de-black bg-de-gold px-4 py-2 text-xs font-black text-de-black shadow-[3px_3px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
            >
              Mulai Lessons →
            </Link>
            <Link
              href="/flashcard"
              className="rounded-lg border-2 border-de-black bg-[#1D4ED8] px-4 py-2 text-xs font-black text-white shadow-[3px_3px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
            >
              Coba Flashcard →
            </Link>
            <Link
              href="/quiz"
              className="rounded-lg border-2 border-de-black bg-white px-4 py-2 text-xs font-black text-de-black shadow-[3px_3px_0_#111111] transition hover:bg-gray-50"
            >
              Kerjakan Quiz →
            </Link>
          </div>
        </div>
      )}

      {/* 2. Overview Statistics (6 Metrics) */}
      <section aria-labelledby="overview-stats">
        <h2
          id="overview-stats"
          className="mb-4 text-xs font-extrabold uppercase tracking-widest text-[#1D4ED8]"
        >
          Overview Statistics
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-xl border-2 border-de-black bg-de-gold p-4 shadow-[3px_3px_0_#111111]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-de-black">
              Current Streak
            </p>
            <p className="mt-1.5 text-2xl font-black text-de-black">
              {progress.streak?.currentStreak ?? 0}{" "}
              <span className="text-xs font-bold">Hari</span>
            </p>
          </div>

          <div className="rounded-xl border-2 border-de-black bg-white p-4 shadow-[3px_3px_0_#111111]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-600">
              Longest Streak
            </p>
            <p className="mt-1.5 text-2xl font-black text-de-black">
              {progress.streak?.longestStreak ?? 0}{" "}
              <span className="text-xs font-bold">Hari</span>
            </p>
          </div>

          <div className="rounded-xl border-2 border-de-black bg-[#EFF6FF] p-4 shadow-[3px_3px_0_#111111]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8]">
              Total XP
            </p>
            <p className="mt-1.5 text-2xl font-black text-de-black">
              {xpBreakdown.totalXp}{" "}
              <span className="text-xs font-bold">XP</span>
            </p>
          </div>

          <div className="rounded-xl border-2 border-de-black bg-white p-4 shadow-[3px_3px_0_#111111]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-gray-600">
              Current Rank
            </p>
            <p className="mt-1.5 truncate text-lg font-black text-de-black">
              {rankStatus.currentRank.name}
            </p>
          </div>

          <div className="rounded-xl border-2 border-de-black bg-emerald-50 p-4 shadow-[3px_3px_0_#111111]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
              Completed Lessons
            </p>
            <p className="mt-1.5 text-2xl font-black text-emerald-950">
              {completedLessonsCount}
              <span className="text-xs font-bold text-emerald-800">
                /{totalLessonsCount}
              </span>
            </p>
          </div>

          <div className="rounded-xl border-2 border-de-black bg-[#FFE4E6] p-4 shadow-[3px_3px_0_#111111]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-de-red-dark">
              Completed Quizzes
            </p>
            <p className="mt-1.5 text-2xl font-black text-de-black">
              {quizPerformance.totalQuizzes}
            </p>
          </div>
        </div>
      </section>

      {/* 3. Daily Streak Section */}
      <StreakSummary streak={progress.streak} />

      {/* 4. XP and Rank Progress */}
      <div className="space-y-6">
        <RankCard status={rankStatus} />

        <section aria-labelledby="xp-overview">
          <h2
            id="xp-overview"
            className="mb-4 text-xl font-black text-de-black"
          >
            Rincian Sumber XP
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-xl border-2 border-de-black bg-de-black p-4 text-white shadow-[3px_3px_0_#FFCE00]">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-300">
                Total XP
              </p>
              <p className="mt-1 text-3xl font-black text-de-gold">
                {xpBreakdown.totalXp}{" "}
                <span className="text-xs font-bold text-white">XP</span>
              </p>
            </div>

            <div className="rounded-xl border-2 border-de-black bg-[#FFF7D1] p-4 shadow-[3px_3px_0_#111111]">
              <p className="text-xs font-extrabold uppercase tracking-wider text-de-black">
                XP Lessons
              </p>
              <p className="mt-1 text-2xl font-black text-de-black">
                {xpBreakdown.lessonsXp}{" "}
                <span className="text-xs font-bold text-gray-700">XP</span>
              </p>
            </div>

            <div className="rounded-xl border-2 border-de-black bg-emerald-50 p-4 shadow-[3px_3px_0_#111111]">
              <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                XP Flashcards
              </p>
              <p className="mt-1 text-2xl font-black text-emerald-900">
                {xpBreakdown.flashcardsXp}{" "}
                <span className="text-xs font-bold text-emerald-800">XP</span>
              </p>
            </div>

            <div className="rounded-xl border-2 border-de-black bg-[#EFF6FF] p-4 shadow-[3px_3px_0_#111111]">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
                XP Quiz
              </p>
              <p className="mt-1 text-2xl font-black text-[#1D4ED8]">
                {xpBreakdown.quizXp}{" "}
                <span className="text-xs font-bold">XP</span>
              </p>
            </div>

            <div className="rounded-xl border-2 border-de-black bg-[#FFE4E6] p-4 shadow-[3px_3px_0_#111111]">
              <p className="text-xs font-extrabold uppercase tracking-wider text-de-red-dark">
                XP Achievement
              </p>
              <p className="mt-1 text-2xl font-black text-de-red-dark">
                {xpBreakdown.achievementXp}{" "}
                <span className="text-xs font-bold">XP</span>
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 5. Learning Progress (Lessons A1 & A2 + Continue Learning + Flashcards & Quiz) */}
      <section aria-labelledby="lessons-progress" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
              Kurikulum A1 &amp; A2
            </p>
            <h2
              id="lessons-progress"
              className="mt-0.5 text-2xl font-black text-de-black"
            >
              Learning Progress
            </h2>
          </div>

          <Link
            href={continueHref}
            className="rounded-lg border-2 border-de-black bg-de-gold px-4 py-2 text-xs font-black text-de-black shadow-[3px_3px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
          >
            {continueLabel}
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {lessonLevels.map((lvl) => {
            const summary = lessonSummaries.find(
              (s) => s.levelCode === lvl.code
            );
            const isUnlocked = summary?.unlocked ?? lvl.code === "A1";
            const completedCount = summary?.completedUnitsCount ?? 0;
            const totalUnits = summary?.totalUnits ?? lvl.topics.length;
            const percentage = summary?.percentage ?? 0;

            return (
              <article
                key={lvl.code}
                className={`rounded-xl border-2 border-de-black p-6 shadow-[4px_4px_0_#111111] ${
                  !isUnlocked
                    ? "bg-gray-100"
                    : lvl.code === "A1"
                      ? "bg-[#FFFDF7]"
                      : "bg-[#F8FAFF]"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`rounded-md border border-de-black px-2.5 py-1 text-xs font-black ${
                          lvl.code === "A1"
                            ? "bg-de-gold text-de-black"
                            : "bg-[#1D4ED8] text-white"
                        }`}
                      >
                        {lvl.code}
                      </span>
                      <h3 className="text-lg font-black text-de-black">
                        {lvl.title}
                      </h3>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-gray-700">
                      {completedCount} dari {totalUnits} unit selesai
                    </p>
                  </div>

                  <span
                    className={`rounded-md border border-de-black px-2.5 py-1 text-xs font-extrabold ${
                      !isUnlocked
                        ? "bg-gray-300 text-gray-800"
                        : summary?.completed
                          ? "bg-emerald-200 text-emerald-950"
                          : "bg-de-gold text-de-black"
                    }`}
                  >
                    {!isUnlocked
                      ? "Terkunci"
                      : summary?.completed
                        ? "Selesai 100%"
                        : "Terbuka"}
                  </span>
                </div>

                {/* Progress Bar Level */}
                <div className="mt-4">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-de-black">
                    <span>Penyelesaian Level {lvl.code}</span>
                    <span>{percentage}%</span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded border border-de-black bg-white">
                    <div
                      className={`h-full transition-all duration-300 ${
                        summary?.completed
                          ? "bg-emerald-500"
                          : lvl.code === "A1"
                            ? "bg-de-gold"
                            : "bg-[#1D4ED8]"
                      }`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                {/* Status Per Unit */}
                <ul className="mt-5 grid gap-2 sm:grid-cols-2">
                  {lvl.topics.map((topic, idx) => {
                    const key = getUnitKey(lvl.slug, topic.slug);
                    const unitProg = progress.completedUnits[key];
                    const unitDone = Boolean(unitProg?.completed);

                    if (!isUnlocked) {
                      return (
                        <li
                          key={topic.slug}
                          className="flex items-center justify-between rounded-lg border border-gray-300 bg-white/70 px-3 py-2 text-xs text-gray-500"
                        >
                          <span className="truncate font-semibold">
                            {idx + 1}. {topic.title}
                          </span>
                          <span className="ml-2 shrink-0 font-bold">
                            Terkunci
                          </span>
                        </li>
                      );
                    }

                    return (
                      <li key={topic.slug}>
                        <Link
                          href={`/lessons/${lvl.slug}/${topic.slug}`}
                          className={`flex items-center justify-between rounded-lg border-2 px-3 py-2 text-xs transition ${
                            unitDone
                              ? "border-de-black bg-emerald-100 text-emerald-950 hover:bg-emerald-200"
                              : "border-de-black bg-white text-de-black hover:bg-de-gold-soft"
                          }`}
                        >
                          <span className="truncate font-bold">
                            {unitDone ? "✓ " : `${idx + 1}. `}
                            {topic.title}
                          </span>
                          <span className="ml-2 shrink-0 font-black">
                            {unitDone
                              ? `Score ${unitProg.bestScore}`
                              : "Mulai"}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>

        {/* Flashcards & Quiz Summary */}
        <div className="grid gap-6 lg:grid-cols-2">
          <article
            aria-labelledby="flashcards-progress"
            className="flex flex-col justify-between rounded-xl border-2 border-de-black bg-white p-6 shadow-[4px_4px_0_#111111]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3
                  id="flashcards-progress"
                  className="text-xl font-black text-de-black"
                >
                  Flashcards Progress
                </h3>
                <Link
                  href="/flashcard"
                  className="rounded border border-de-black bg-[#EFF6FF] px-2.5 py-1 text-xs font-extrabold text-[#1D4ED8] hover:bg-de-gold hover:text-de-black"
                >
                  Buka Flashcard →
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div className="rounded-lg border-2 border-de-black bg-[#FAF7F0] p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-gray-600">
                    Total Kata
                  </p>
                  <p className="mt-1 text-2xl font-black text-de-black">
                    {flashcardsSummary.total}
                  </p>
                </div>
                <div className="rounded-lg border-2 border-de-black bg-emerald-100 p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-emerald-900">
                    Dikuasai
                  </p>
                  <p className="mt-1 text-2xl font-black text-emerald-950">
                    {flashcardsSummary.mastered}
                  </p>
                </div>
                <div className="rounded-lg border-2 border-de-black bg-[#FFE4E6] p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-de-red-dark">
                    Belum Hafal
                  </p>
                  <p className="mt-1 text-2xl font-black text-de-red-dark">
                    {flashcardsSummary.unmastered}
                  </p>
                </div>
              </div>

              <div className="mt-5">
                <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-de-black">
                  <span>Persentase Penguasaan Kosakata</span>
                  <span>{flashcardsSummary.percentage}%</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded border border-de-black bg-gray-100">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${flashcardsSummary.percentage}%` }}
                  />
                </div>
                <p className="mt-2 text-xs font-medium text-gray-600">
                  Kartu ditandai perlu diulang:{" "}
                  <strong className="font-black text-de-black">
                    {flashcardsSummary.reviewCount}
                  </strong>
                </p>
              </div>
            </div>
          </article>

          <article
            aria-labelledby="quiz-performance"
            className="flex flex-col justify-between rounded-xl border-2 border-de-black bg-white p-6 shadow-[4px_4px_0_#111111]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3
                  id="quiz-performance"
                  className="text-xl font-black text-de-black"
                >
                  Quiz Performance
                </h3>
                <Link
                  href="/quiz"
                  className="rounded border border-de-black bg-de-gold px-2.5 py-1 text-xs font-extrabold text-de-black hover:bg-[#EFF6FF]"
                >
                  Buka Quiz Center →
                </Link>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-lg border-2 border-de-black bg-[#FAF7F0] p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-gray-600">
                    Quiz Selesai
                  </p>
                  <p className="mt-1 text-2xl font-black text-de-black">
                    {quizPerformance.totalQuizzes}
                  </p>
                </div>
                <div className="rounded-lg border-2 border-de-black bg-[#FFF7D1] p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-de-black">
                    Rata-rata
                  </p>
                  <p className="mt-1 text-2xl font-black text-de-black">
                    {quizPerformance.averageScore}
                  </p>
                </div>
                <div className="rounded-lg border-2 border-de-black bg-emerald-100 p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-emerald-900">
                    Tertinggi
                  </p>
                  <p className="mt-1 text-2xl font-black text-emerald-950">
                    {quizPerformance.bestScore}
                  </p>
                </div>
                <div className="rounded-lg border-2 border-de-black bg-white p-3 text-center">
                  <p className="text-[11px] font-bold uppercase text-gray-600">
                    Benar / Salah
                  </p>
                  <p className="mt-1 text-lg font-black text-de-black">
                    <span className="text-emerald-700">
                      {quizPerformance.totalCorrect}
                    </span>{" "}
                    /{" "}
                    <span className="text-de-red">
                      {quizPerformance.totalWrong}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-5 text-xs font-medium text-gray-600">
              Akumulasi seluruh jawaban quiz:{" "}
              <strong className="font-black text-emerald-800">
                {quizPerformance.totalCorrect} benar
              </strong>{" "}
              dan{" "}
              <strong className="font-black text-de-red">
                {quizPerformance.totalWrong} salah
              </strong>
              .
            </p>
          </article>
        </div>
      </section>

      {/* Grafik Perkembangan */}
      <ProgressCharts
        xpBreakdown={xpBreakdown}
        xpSeries={xpSeries}
        quizSeries={quizSeries}
        lessonSummaries={lessonSummaries}
        flashcardsSummary={flashcardsSummary}
      />

      {/* 6. Learning Activity: Recent Lessons & Quizzes + Activity & XP Timeline */}
      <div className="grid gap-8 lg:grid-cols-2">
        <LessonHistoryList history={progress.history} limit={5} />
        <QuizHistoryList history={progress.quizHistory} />
      </div>

      <ProgressActivityTimeline items={timeline} />

      {/* 7. Achievements and Medals */}
      <AchievementSection achievements={achievements} />
    </div>
  );
}
