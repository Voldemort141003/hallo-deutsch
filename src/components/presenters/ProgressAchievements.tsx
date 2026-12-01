import { AchievementItem } from "@/types";

interface ProgressAchievementsProps {
  achievements: AchievementItem[];
}

export default function ProgressAchievements({
  achievements,
}: ProgressAchievementsProps) {
  const unlockedCount = achievements.filter((a) => a.unlocked).length;

  return (
    <section aria-labelledby="pencapaian-belajar">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="pencapaian-belajar"
            className="text-2xl font-bold text-de-black"
          >
            Achievement
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Pencapaian terbuka secara otomatis berdasarkan progres belajarmu.
          </p>
        </div>
        <span className="rounded-full bg-de-black px-3.5 py-1 text-xs font-bold text-de-gold">
          {unlockedCount} / {achievements.length} terbuka
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {achievements.map((item) => {
          const percent =
            item.targetValue > 0
              ? Math.round((item.currentValue / item.targetValue) * 100)
              : 0;

          return (
            <article
              key={item.id}
              className={`flex flex-col justify-between rounded-2xl border-2 p-5 transition ${
                item.unlocked
                  ? "border-de-gold bg-de-gold-soft/70 shadow-sm"
                  : "border-gray-200 bg-white"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-black ${
                      item.unlocked
                        ? "bg-de-black text-de-gold"
                        : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {item.unlocked ? "★" : "○"}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      item.unlocked
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {item.unlocked ? "Terbuka" : "Terkunci"}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-extrabold text-de-black">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  {item.description}
                </p>
              </div>

              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-gray-600">
                  <span>
                    {item.currentValue} / {item.targetValue}
                  </span>
                  <span>{percent}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-black/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      item.unlocked ? "bg-emerald-600" : "bg-de-red"
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
