import Link from "next/link";
import { getStreakMotivationMessage } from "@/services/streakMath";
import type { StreakSummary } from "@/types";
import StreakBadge from "./StreakBadge";

interface MotivationBannerProps {
  isAuthenticated: boolean;
  streak?: StreakSummary;
}

export default function MotivationBanner({
  isAuthenticated,
  streak,
}: MotivationBannerProps) {
  const message =
    isAuthenticated && streak
      ? getStreakMotivationMessage(streak)
      : "Bangun kebiasaan belajar 10 menit setiap hari. Selesaikan 1 unit lesson, kuasai 1 flashcard, atau tuntaskan quiz untuk menyalakan Daily Streak-mu.";

  return (
    <section className="bg-de-gold">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="flex flex-col justify-between gap-6 rounded-xl border-2 border-de-black bg-white p-6 shadow-[6px_6px_0_#111111] md:flex-row md:items-center md:p-8">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-md border border-de-black bg-[#1D4ED8] px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-white">
                Kebiasaan Harian
              </span>
              {isAuthenticated && streak && (
                <StreakBadge
                  currentStreak={streak.currentStreak}
                  status={streak.status}
                  compact
                />
              )}
            </div>

            <h2 className="mt-3 text-2xl font-black text-de-black sm:text-3xl">
              {isAuthenticated
                ? "Jaga Ritme Belajar Bahasa Jermanmu"
                : "Mulai Streak Bahasa Jerman Pertamamu"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-gray-700 sm:text-base">
              {message}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {isAuthenticated ? (
              <>
                <Link
                  href="/lessons"
                  className="rounded-lg border-2 border-de-black bg-de-gold px-5 py-3 text-sm font-black text-de-black shadow-[4px_4px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
                >
                  Latihan Sekarang →
                </Link>
                <Link
                  href="/progress"
                  className="rounded-lg border-2 border-de-black bg-white px-5 py-3 text-sm font-bold text-de-black shadow-[4px_4px_0_#111111] transition hover:bg-[#FAF7F0]"
                >
                  Lihat Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  className="rounded-lg border-2 border-de-black bg-[#1D4ED8] px-5 py-3 text-sm font-black text-white shadow-[4px_4px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
                >
                  Daftar Gratis →
                </Link>
                <Link
                  href="/login"
                  className="rounded-lg border-2 border-de-black bg-de-gold px-5 py-3 text-sm font-black text-de-black shadow-[4px_4px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
