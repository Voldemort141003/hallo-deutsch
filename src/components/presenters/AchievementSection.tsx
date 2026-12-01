import MedalCard from "@/components/presenters/MedalCard";
import { AchievementItem } from "@/types";

interface AchievementSectionProps {
  achievements: AchievementItem[];
}

export default function AchievementSection({
  achievements,
}: AchievementSectionProps) {
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <section aria-labelledby="medal-collection">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
            Pencapaian
          </p>
          <h2
            id="medal-collection"
            className="mt-0.5 text-2xl font-black text-de-black"
          >
            Achievements &amp; Medals
          </h2>
          <p className="mt-1 text-sm text-gray-700">
            Selesaikan target belajar untuk membuka medal dan meraih bonus XP
            otomatis.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg border-2 border-de-black bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-950">
            {unlockedCount} Terbuka
          </span>
          <span className="rounded-lg border-2 border-de-black bg-white px-3 py-1 text-xs font-extrabold text-gray-700">
            {achievements.length - unlockedCount} Terkunci
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {achievements.map((medal) => (
          <MedalCard key={medal.id} medal={medal} />
        ))}
      </div>
    </section>
  );
}
