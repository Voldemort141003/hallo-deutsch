"use client";

import { useState } from "react";
import {
  formatActivityTypeLabel,
} from "@/services/streakMath";
import {
  refreshStreakFromServer,
  updatePreferredTimeZone,
} from "@/services/progressService";
import type { StreakSummary as StreakSummaryData } from "@/types";
import StreakCalendar from "./StreakCalendar";
import StreakCard from "./StreakCard";

interface StreakSummaryProps {
  streak?: StreakSummaryData;
}

export default function StreakSummary({ streak }: StreakSummaryProps) {
  const [loading, setLoading] = useState(false);
  const [updatingTz, setUpdatingTz] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRefresh() {
    setLoading(true);
    setError(null);
    try {
      await refreshStreakFromServer();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal memuat data streak."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleTimeZoneChange(nextTz: string) {
    setUpdatingTz(true);
    setError(null);
    try {
      await updatePreferredTimeZone(nextTz);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui zona waktu streak."
      );
    } finally {
      setUpdatingTz(false);
    }
  }

  return (
    <section aria-labelledby="daily-streak-section" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2
          id="daily-streak-section"
          className="text-2xl font-bold text-de-black"
        >
          Daily Streak &amp; Kebiasaan Belajar
        </h2>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-bold text-de-black transition hover:border-de-black disabled:opacity-60"
        >
          {loading ? "Menyinkronkan..." : "Segarkan Streak"}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={handleRefresh}
            className="rounded-md bg-de-red px-3 py-1 text-xs font-bold text-white"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {!streak ? (
        <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-600">
          Memuat data Daily Streak...
        </div>
      ) : (
        <div className="space-y-4">
          <StreakCard
            streak={streak}
            onTimeZoneChange={handleTimeZoneChange}
            updatingTimeZone={updatingTz}
          />
          <StreakCalendar
            days={streak.weeklyCalendar}
            timeZone={streak.timezone}
          />
          {streak.recentActivities.length > 0 && (
            <div className="rounded-xl border border-gray-200 bg-white p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-gray-500">
                Riwayat Hari Aktif Terbaru
              </p>
              <div className="flex flex-wrap gap-2">
                {streak.recentActivities.slice(0, 7).map((item) => (
                  <span
                    key={item.id}
                    className="inline-flex items-center gap-1.5 rounded-md border border-de-black bg-de-gold-soft px-2.5 py-1 text-xs font-semibold text-de-black"
                  >
                    <span>{item.activityDate}</span>
                    <span className="text-de-red">·</span>
                    <span>{formatActivityTypeLabel(item.activityType)}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
