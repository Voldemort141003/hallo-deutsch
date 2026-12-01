import type {
  DailyActivityItem,
  StreakActivityType,
  StreakCalendarDay,
  StreakStatus,
  StreakSummary,
} from "@/types";

export const DEFAULT_STREAK_TIMEZONE = "Asia/Jakarta";

export const COMMON_TIMEZONES: Array<{ value: string; label: string }> = [
  { value: "Asia/Jakarta", label: "WIB — Asia/Jakarta (UTC+7)" },
  { value: "Asia/Makassar", label: "WITA — Asia/Makassar (UTC+8)" },
  { value: "Asia/Jayapura", label: "WIT — Asia/Jayapura (UTC+9)" },
  { value: "Europe/Berlin", label: "CET — Europe/Berlin" },
  { value: "Europe/London", label: "GMT/BST — Europe/London" },
  { value: "America/New_York", label: "EST/EDT — America/New_York" },
  { value: "Asia/Tokyo", label: "JST — Asia/Tokyo (UTC+9)" },
  { value: "UTC", label: "UTC" },
];

const INDONESIAN_WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export function isValidIanaTimeZone(tz: unknown): tz is string {
  if (typeof tz !== "string") return false;
  const trimmed = tz.trim();
  if (!trimmed) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: trimmed });
    return true;
  } catch {
    return false;
  }
}

export function resolveTimeZone(
  preferred?: string | null,
  fallback?: string | null
): string {
  if (isValidIanaTimeZone(preferred)) return preferred.trim();
  if (isValidIanaTimeZone(fallback)) return fallback.trim();
  return DEFAULT_STREAK_TIMEZONE;
}

export function getLocalDateString(
  date: Date = new Date(),
  timeZone: string = DEFAULT_STREAK_TIMEZONE
): string {
  const safeTz = resolveTimeZone(timeZone);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: safeTz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function addDaysToDateString(
  dateStr: string,
  deltaDays: number
): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yy = utc.getUTCFullYear();
  const mm = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(utc.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function buildWeeklyCalendar(
  todayDate: string,
  activityMap: Map<string, DailyActivityItem>
): StreakCalendarDay[] {
  const days: StreakCalendarDay[] = [];

  for (let offset = -6; offset <= 0; offset++) {
    const dateStr = addDaysToDateString(todayDate, offset);
    const [y, m, d] = dateStr.split("-").map(Number);
    const weekdayIndex = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
    const record = activityMap.get(dateStr);

    days.push({
      date: dateStr,
      dayLabel: INDONESIAN_WEEKDAYS[weekdayIndex] ?? "",
      dayNumber: String(d).padStart(2, "0"),
      completed: Boolean(record),
      isToday: offset === 0,
      activityType: record?.activityType,
    });
  }

  return days;
}

export function computeStreakMetrics(
  activities: DailyActivityItem[],
  todayDate: string,
  timeZone: string,
  historicalLongest = 0
): StreakSummary {
  const safeTz = resolveTimeZone(timeZone);
  const byDate = new Map<string, DailyActivityItem>();

  for (const item of activities) {
    if (!item.activityDate) continue;
    if (!byDate.has(item.activityDate)) {
      byDate.set(item.activityDate, item);
    }
  }

  const ascDates = Array.from(byDate.keys()).sort((a, b) =>
    a.localeCompare(b)
  );

  // Longest streak scan across all recorded calendar dates
  let longestRun = 0;
  let running = 0;
  let prevDate: string | null = null;
  for (const dateStr of ascDates) {
    if (prevDate && addDaysToDateString(prevDate, 1) === dateStr) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > longestRun) {
      longestRun = running;
    }
    prevDate = dateStr;
  }

  const lastActivityDate =
    ascDates.length > 0 ? ascDates[ascDates.length - 1] : null;
  const todayActivityDone = byDate.has(todayDate);
  const yesterdayDate = addDaysToDateString(todayDate, -1);

  let currentStreak = 0;
  let status: StreakStatus = "empty";

  if (!lastActivityDate) {
    status = "empty";
    currentStreak = 0;
  } else if (
    lastActivityDate === todayDate ||
    lastActivityDate === yesterdayDate ||
    lastActivityDate > todayDate
  ) {
    let cursor = lastActivityDate;
    while (byDate.has(cursor)) {
      currentStreak += 1;
      cursor = addDaysToDateString(cursor, -1);
    }
    status = todayActivityDone ? "completed_today" : "active_pending_today";
  } else {
    currentStreak = 0;
    status = "broken";
  }

  const longestStreak = Math.max(longestRun, currentStreak, historicalLongest);
  const recentActivities = [...byDate.values()]
    .sort((a, b) => b.activityDate.localeCompare(a.activityDate))
    .slice(0, 30);

  return {
    currentStreak,
    longestStreak,
    lastActivityDate,
    todayActivityDone,
    todayDate,
    timezone: safeTz,
    status,
    recentActivities,
    weeklyCalendar: buildWeeklyCalendar(todayDate, byDate),
  };
}

export function createEmptyStreakSummary(
  timeZone: string = DEFAULT_STREAK_TIMEZONE,
  now: Date = new Date()
): StreakSummary {
  const safeTz = resolveTimeZone(timeZone);
  const todayDate = getLocalDateString(now, safeTz);
  return computeStreakMetrics([], todayDate, safeTz, 0);
}

export function getStreakMotivationMessage(summary: StreakSummary): string {
  switch (summary.status) {
    case "completed_today":
      if (summary.currentStreak >= 14) {
        return `Ausgezeichnet! ${summary.currentStreak} hari berturut-turut tanpa putus. Konsistensimu luar biasa!`;
      }
      if (summary.currentStreak >= 7) {
        return `Super! Streak ${summary.currentStreak} hari menyala! Target hari ini sudah aman terpenuhi.`;
      }
      if (summary.currentStreak >= 3) {
        return `Wunderbar! ${summary.currentStreak} hari beruntun tercapai. Pertahankan ritme belajarmu besok!`;
      }
      return "Bagus sekali! Aktivitas hari ini selesai dan streak harianmu aktif.";
    case "active_pending_today":
      return `Streak ${summary.currentStreak} harimu siap dilanjutkan! Selesaikan 1 lesson, flashcard, atau quiz hari ini agar tidak terputus.`;
    case "broken":
      return `Streak sempat berhenti (rekor terbaik: ${summary.longestStreak} hari). Mulai kembali hari ini dari 1 hari!`;
    case "empty":
    default:
      return "Mulai streak pertamamu hari ini dengan menyelesaikan 1 unit lesson, flashcard, atau quiz!";
  }
}

export function formatActivityTypeLabel(type?: StreakActivityType): string {
  switch (type) {
    case "lesson":
      return "Lesson";
    case "flashcard":
      return "Flashcard";
    case "quiz":
      return "Quiz";
    default:
      return "Aktivitas";
  }
}
