import type { StreakStatus } from "@/types";

interface StreakBadgeProps {
  currentStreak: number;
  status: StreakStatus;
  compact?: boolean;
}

export function FlameIcon({
  active,
  className = "h-5 w-5",
}: {
  active: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={active ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M12 2c.7 3.2-.8 5.2-2.4 7-.9 1-1.6 2.1-1.6 3.5a4 4 0 0 0 8 0c0-1.6-.9-3-2-4.2-.4-.4-.6-1-.5-1.6.2-1.4-.3-3.1-1.5-4.7Z" />
      <path d="M12 11.5c1.1 1.1 1.5 2.1 1.5 3a1.5 1.5 0 0 1-3 0c0-.9.5-1.9 1.5-3Z" />
    </svg>
  );
}

export default function StreakBadge({
  currentStreak,
  status,
  compact = false,
}: StreakBadgeProps) {
  const isCompletedToday = status === "completed_today";
  const isPendingToday = status === "active_pending_today";

  const toneClasses = isCompletedToday
    ? "border-de-black bg-de-gold text-de-black shadow-[2px_2px_0_#111111]"
    : isPendingToday
      ? "border-de-black bg-amber-100 text-de-black"
      : "border-gray-300 bg-gray-100 text-gray-700";

  const flameColor = isCompletedToday
    ? "text-de-red"
    : isPendingToday
      ? "text-amber-600"
      : "text-gray-400";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg border-2 font-extrabold ${
        compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"
      } ${toneClasses}`}
    >
      <FlameIcon
        active={isCompletedToday || isPendingToday}
        className={`${compact ? "h-4 w-4" : "h-4.5 w-4.5"} ${flameColor}`}
      />
      <span>{currentStreak} Hari</span>
    </span>
  );
}
