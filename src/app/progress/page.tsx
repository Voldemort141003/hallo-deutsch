import type { Metadata } from "next";
import Link from "next/link";
import ProgressDashboardContainer from "@/containers/ProgressDashboardContainer";
import { requirePageSession } from "@/lib/auth";
import { getUserProgressFromDb } from "@/services/serverProgressRepository";

export const metadata: Metadata = {
  title: "Progress Dashboard | Hallo Deutsch",
  description:
    "Pantau Daily Streak, total XP, Rank, progres unit Lessons A1 & A2, penguasaan kosakata Flashcards, performa Quiz, dan medal.",
};

export default async function ProgressPage() {
  const session = await requirePageSession("/progress");
  const initialProgress = await getUserProgressFromDb(session.user.id).catch(
    () => null
  );
  const displayName =
    session.user.name?.trim() || session.user.email || "Pelajar";

  return (
    <div className="min-h-screen bg-[#FAF7F0] pb-20 pt-10 md:pt-14">
      <div className="mx-auto max-w-6xl px-4">
        {/* 1. Page Header */}
        <header className="flex flex-col justify-between gap-6 rounded-xl border-2 border-de-black bg-[#FFFDF7] p-6 shadow-[6px_6px_0_#111111] md:flex-row md:items-end md:p-8">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-block rounded-md border-2 border-de-black bg-de-gold px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-de-black">
                Learning Analytics
              </span>
              <span className="inline-block rounded-md border border-de-black bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-bold text-[#1D4ED8]">
                {displayName}
              </span>
            </div>

            <h1 className="mt-3 text-3xl font-black tracking-tight text-de-black sm:text-4xl md:text-5xl">
              Your Learning Journey
            </h1>
            <p className="mt-2.5 max-w-prose text-sm leading-relaxed text-gray-700 sm:text-base">
              Setiap unit, kosakata, dan quiz membawamu lebih dekat ke kelancaran
              berbahasa Jerman. Pantau konsistensi harian, XP, dan pencapaianmu
              di sini.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/lessons"
              className="rounded-lg border-2 border-de-black bg-white px-4 py-2 text-xs font-extrabold text-de-black shadow-[3px_3px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-de-gold-soft hover:shadow-[2px_2px_0_#111111]"
            >
              Lessons
            </Link>
            <Link
              href="/flashcard"
              className="rounded-lg border-2 border-de-black bg-white px-4 py-2 text-xs font-extrabold text-de-black shadow-[3px_3px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-[#EFF6FF] hover:shadow-[2px_2px_0_#111111]"
            >
              Flashcard
            </Link>
            <Link
              href="/quiz"
              className="rounded-lg border-2 border-de-black bg-de-gold px-4 py-2 text-xs font-black text-de-black shadow-[3px_3px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
            >
              Mulai Quiz →
            </Link>
          </div>
        </header>

        <ProgressDashboardContainer
          initialUserId={session.user.id}
          initialProgress={initialProgress}
        />
      </div>
    </div>
  );
}
