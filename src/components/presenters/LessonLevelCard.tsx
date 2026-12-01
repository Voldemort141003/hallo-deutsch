import Link from "next/link";
import { LessonLevel, LevelProgressSummary } from "@/types";

interface LessonLevelCardProps {
  level: LessonLevel;
  summary?: LevelProgressSummary;
  unlockRequirementText?: string;
  milestoneNumber?: number;
}

function getLevelStatusLabel(
  isUnlocked: boolean,
  isCompleted: boolean,
  completedCount: number
): { label: string; classes: string } {
  if (!isUnlocked) {
    return {
      label: "Locked",
      classes: "bg-gray-200 text-gray-800 border-de-black",
    };
  }
  if (isCompleted) {
    return {
      label: "Completed",
      classes: "bg-emerald-300 text-emerald-950 border-de-black",
    };
  }
  if (completedCount > 0) {
    return {
      label: "In Progress",
      classes: "bg-de-gold text-de-black border-de-black",
    };
  }
  return {
    label: "Available",
    classes: "bg-white text-[#1D4ED8] border-de-black",
  };
}

export default function LessonLevelCard({
  level,
  summary,
  unlockRequirementText,
  milestoneNumber,
}: LessonLevelCardProps) {
  const isUnlocked = summary ? summary.unlocked : level.code === "A1";
  const completedCount = summary?.completedUnitsCount ?? 0;
  const totalUnits = summary?.totalUnits ?? level.topics.length;
  const percentage = summary?.percentage ?? 0;
  const isCompleted = summary?.completed ?? false;
  const status = getLevelStatusLabel(isUnlocked, isCompleted, completedCount);

  const surfaceTone = !isUnlocked
    ? "bg-gray-100 text-gray-800"
    : level.code === "A1"
      ? "bg-[#FFF7D1] text-de-black"
      : level.code === "A2"
        ? "bg-[#EFF6FF] text-de-black"
        : "bg-emerald-50 text-de-black";

  const codeTone = !isUnlocked
    ? "bg-gray-300 text-gray-800"
    : level.code === "A1"
      ? "bg-de-gold text-de-black"
      : "bg-[#1D4ED8] text-white";

  const progressFill = isCompleted
    ? "bg-emerald-500"
    : level.code === "A1"
      ? "bg-de-gold"
      : "bg-[#1D4ED8]";

  return (
    <article
      className={`rounded-xl border-2 border-de-black p-6 shadow-[5px_5px_0_#111111] ${surfaceTone}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          {typeof milestoneNumber === "number" && (
            <span className="flex h-10 w-10 items-center justify-center rounded-lg border-2 border-de-black bg-white text-xs font-black text-de-black">
              {String(milestoneNumber).padStart(2, "0")}
            </span>
          )}
          <span
            className={`rounded-lg border-2 border-de-black px-3.5 py-1.5 text-xl font-black tracking-tight ${codeTone}`}
          >
            {level.code}
          </span>
          <div>
            <h3 className="text-xl font-black text-de-black sm:text-2xl">
              {level.title}
            </h3>
            <p className="text-xs font-bold text-gray-700">
              {completedCount} dari {totalUnits} unit selesai · {totalUnits}{" "}
              unit tersedia
            </p>
          </div>
        </div>

        <span
          className={`rounded-md border-2 px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${status.classes}`}
        >
          {status.label}
        </span>
      </div>

      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-800">
        {level.description}
      </p>

      {/* Progress Bar Level */}
      <div className="mt-5 rounded-lg border-2 border-de-black bg-white p-3.5">
        <div className="mb-1.5 flex items-center justify-between text-xs font-extrabold text-de-black">
          <span>Progres Level {level.code}</span>
          <span>{percentage}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded border border-de-black bg-gray-100">
          <div
            className={`h-full transition-all duration-300 ${progressFill}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {!isUnlocked && (
        <div className="mt-4 rounded-lg border-2 border-de-black bg-white px-4 py-3 text-xs text-gray-800">
          <p className="font-black text-de-black">
            Syarat membuka Level {level.code}:
          </p>
          <p className="mt-0.5 font-medium">
            {unlockRequirementText ??
              "Selesaikan seluruh unit pada Level A1 terlebih dahulu."}
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-xs font-bold text-gray-700">
          {level.topics.length} unit pembelajaran interaktif
        </span>

        {isUnlocked ? (
          <Link
            href={`/lessons/${level.slug}`}
            className="rounded-lg border-2 border-de-black bg-de-gold px-4 py-2 text-xs font-black text-de-black shadow-[3px_3px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
          >
            {isCompleted
              ? `Review Level ${level.code} →`
              : completedCount > 0
                ? `Lanjutkan Level ${level.code} →`
                : `Mulai Level ${level.code} →`}
          </Link>
        ) : (
          <Link
            href="/lessons/a1"
            className="rounded-lg border-2 border-de-black bg-white px-4 py-2 text-xs font-black text-de-black shadow-[3px_3px_0_#111111] transition hover:bg-de-gold"
          >
            Selesaikan Level A1 →
          </Link>
        )}
      </div>
    </article>
  );
}
