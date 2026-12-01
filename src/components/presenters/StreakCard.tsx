import {
  COMMON_TIMEZONES,
  getStreakMotivationMessage,
} from "@/services/streakMath";
import type { StreakSummary } from "@/types";
import StreakBadge, { FlameIcon } from "./StreakBadge";

interface StreakCardProps {
  streak: StreakSummary;
  onTimeZoneChange?: (timeZone: string) => void;
  updatingTimeZone?: boolean;
}

function getStatusBadge(status: StreakSummary["status"]) {
  switch (status) {
    case "completed_today":
      return {
        label: "Aktivitas Hari Ini Selesai",
        classes: "bg-emerald-100 text-emerald-900 border-emerald-700",
      };
    case "active_pending_today":
      return {
        label: "Aktivitas Hari Ini Menunggu",
        classes: "bg-de-gold-soft text-de-black border-de-black",
      };
    case "broken":
      return {
        label: "Streak Terputus",
        classes: "bg-red-100 text-de-red-dark border-de-red",
      };
    case "empty":
    default:
      return {
        label: "Belum Ada Streak",
        classes: "bg-gray-100 text-gray-700 border-gray-300",
      };
  }
}

export default function StreakCard({
  streak,
  onTimeZoneChange,
  updatingTimeZone = false,
}: StreakCardProps) {
  const statusBadge = getStatusBadge(streak.status);
  const motivation = getStreakMotivationMessage(streak);

  const timeZoneOptions = COMMON_TIMEZONES.some(
    (tz) => tz.value === streak.timezone
  )
    ? COMMON_TIMEZONES
    : [
        { value: streak.timezone, label: streak.timezone },
        ...COMMON_TIMEZONES,
      ];

  return (
    <div className="flex flex-col justify-between gap-5 rounded-xl border-2 border-de-black bg-[#FFFDF7] p-5 shadow-[4px_4px_0_#111111]">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={`flex h-16 w-16 items-center justify-center rounded-xl border-2 border-de-black ${
              streak.todayActivityDone
                ? "bg-de-gold text-de-red"
                : streak.currentStreak > 0
                  ? "bg-amber-100 text-amber-600"
                  : "bg-gray-100 text-gray-400"
            }`}
          >
            <FlameIcon
              active={streak.currentStreak > 0}
              className="h-9 w-9"
            />
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-gray-600">
              Daily Streak Saat Ini
            </p>
            <div className="mt-1 flex items-center gap-2.5">
              <span className="text-3xl font-black text-de-black">
                {streak.currentStreak} Hari
              </span>
              <StreakBadge
                currentStreak={streak.currentStreak}
                status={streak.status}
                compact
              />
            </div>
          </div>
        </div>

        <span
          className={`inline-block rounded-lg border px-3 py-1 text-xs font-bold ${statusBadge.classes}`}
        >
          {statusBadge.label}
        </span>
      </div>

      <p className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-de-black">
        {motivation}
      </p>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Streak Terpanjang
          </p>
          <p className="mt-1 text-xl font-black text-de-black">
            {streak.longestStreak} Hari
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
            Aktivitas Terakhir
          </p>
          <p className="mt-1 text-sm font-bold text-de-black">
            {streak.lastActivityDate ?? "Belum ada"}
          </p>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-3">
          <label
            htmlFor="streak-timezone-select"
            className="block text-[11px] font-bold uppercase tracking-wider text-gray-500"
          >
            Zona Waktu Lokal
          </label>
          {onTimeZoneChange ? (
            <select
              id="streak-timezone-select"
              value={streak.timezone}
              disabled={updatingTimeZone}
              onChange={(e) => onTimeZoneChange(e.target.value)}
              className="mt-1 w-full rounded border border-gray-300 bg-white px-2 py-1 text-xs font-semibold text-de-black outline-none focus:border-de-black disabled:opacity-60"
            >
              {timeZoneOptions.map((tz) => (
                <option key={tz.value} value={tz.value}>
                  {tz.label}
                </option>
              ))}
            </select>
          ) : (
            <p className="mt-1 text-xs font-semibold text-de-black">
              {streak.timezone}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
