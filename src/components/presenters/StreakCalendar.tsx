import { formatActivityTypeLabel } from "@/services/streakMath";
import type { StreakCalendarDay } from "@/types";
import { FlameIcon } from "./StreakBadge";

interface StreakCalendarProps {
  days: StreakCalendarDay[];
  timeZone: string;
}

export default function StreakCalendar({ days, timeZone }: StreakCalendarProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-de-black">
          Kalender Aktivitas 7 Hari Terakhir
        </h3>
        <span className="text-xs font-medium text-gray-500">
          Zona waktu: {timeZone}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-2">
        {days.map((day) => {
          const title = day.completed
            ? `${day.date}: Selesai (${formatActivityTypeLabel(day.activityType)})`
            : `${day.date}: Belum ada aktivitas selesai`;

          return (
            <div
              key={day.date}
              title={title}
              className={`flex flex-col items-center justify-between rounded-lg border-2 px-1.5 py-2.5 text-center transition ${
                day.completed
                  ? "border-de-black bg-de-gold text-de-black shadow-[2px_2px_0_#111111]"
                  : day.isToday
                    ? "border-de-red bg-white text-de-black"
                    : "border-gray-200 bg-white text-gray-500"
              }`}
            >
              <span className="text-[11px] font-bold uppercase tracking-wide">
                {day.dayLabel}
              </span>
              <div className="my-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/80">
                {day.completed ? (
                  <FlameIcon active className="h-4.5 w-4.5 text-de-red" />
                ) : (
                  <span className="text-xs font-bold text-gray-400">
                    {day.isToday ? "•" : "–"}
                  </span>
                )}
              </div>
              <span className="text-[11px] font-semibold">{day.dayNumber}</span>
              {day.isToday && (
                <span className="mt-1 rounded bg-de-black px-1.5 py-0.5 text-[9px] font-bold uppercase text-de-gold">
                  Hari Ini
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
