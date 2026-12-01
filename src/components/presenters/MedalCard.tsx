import { AchievementItem, MedalId } from "@/types";

interface MedalCardProps {
  medal: AchievementItem;
}

const medalTheme: Record<
  MedalId,
  { unlockedBg: string; iconBg: string; label: string }
> = {
  "first-step": {
    unlockedBg: "bg-[#FFF7D1]",
    iconBg: "bg-de-gold text-de-black",
    label: "1",
  },
  "word-collector": {
    unlockedBg: "bg-emerald-50",
    iconBg: "bg-emerald-500 text-white",
    label: "W",
  },
  "quiz-master": {
    unlockedBg: "bg-[#FFE4E6]",
    iconBg: "bg-de-red text-white",
    label: "Q",
  },
  "a1-graduate": {
    unlockedBg: "bg-[#EFF6FF]",
    iconBg: "bg-[#1D4ED8] text-white",
    label: "A1",
  },
  "german-explorer": {
    unlockedBg: "bg-de-gold",
    iconBg: "bg-de-black text-de-gold",
    label: "A2",
  },
};

function formatUnlockedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function MedalCard({ medal }: MedalCardProps) {
  const theme = medalTheme[medal.id];
  const percent =
    medal.targetValue > 0
      ? Math.min(100, Math.round((medal.currentValue / medal.targetValue) * 100))
      : 0;

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border-2 p-4 transition ${
        medal.unlocked
          ? `border-de-black ${theme.unlockedBg} shadow-[4px_4px_0_#111111]`
          : "border-gray-300 bg-white text-gray-700"
      }`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <span
            aria-hidden="true"
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border-2 border-de-black text-xs font-black ${
              medal.unlocked
                ? theme.iconBg
                : "border-gray-300 bg-gray-100 text-gray-500"
            }`}
          >
            {medal.unlocked ? theme.label : "🔒"}
          </span>

          <div className="flex flex-col items-end gap-1">
            <span
              className={`rounded border px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                medal.unlocked
                  ? "border-de-black bg-emerald-300 text-emerald-950"
                  : "border-gray-300 bg-gray-100 text-gray-600"
              }`}
            >
              {medal.unlocked ? "Terbuka" : "Terkunci"}
            </span>
            <span className="text-[11px] font-extrabold text-[#1D4ED8]">
              +{medal.bonusXp} XP
            </span>
          </div>
        </div>

        <h3 className="mt-3 text-base font-black text-de-black">
          {medal.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-gray-700">
          {medal.description}
        </p>
      </div>

      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between text-[11px] font-bold text-gray-700">
          <span>
            {medal.currentValue} / {medal.targetValue}
          </span>
          <span>{percent}%</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded border border-de-black bg-white">
          <div
            className={`h-full transition-all duration-300 ${
              medal.unlocked ? "bg-emerald-500" : "bg-[#1D4ED8]"
            }`}
            style={{ width: `${percent}%` }}
          />
        </div>

        {medal.unlocked && medal.unlockedAt && (
          <p className="mt-2 text-[11px] font-bold text-emerald-900">
            Diperoleh: {formatUnlockedDate(medal.unlockedAt)}
          </p>
        )}
      </div>
    </article>
  );
}
