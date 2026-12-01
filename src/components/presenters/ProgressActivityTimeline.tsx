import { ActivityTimelineItem, ActivityType } from "@/types";

interface ProgressActivityTimelineProps {
  items: ActivityTimelineItem[];
  limit?: number;
}

const typeMeta: Record<
  ActivityType,
  { label: string; badgeClass: string; dotClass: string }
> = {
  lesson: {
    label: "Lesson Completed",
    badgeClass: "bg-de-gold text-de-black",
    dotClass: "bg-de-gold",
  },
  flashcard: {
    label: "Flashcard Mastered",
    badgeClass: "bg-emerald-200 text-emerald-950",
    dotClass: "bg-emerald-500",
  },
  quiz: {
    label: "Quiz Completed",
    badgeClass: "bg-[#EFF6FF] text-[#1D4ED8]",
    dotClass: "bg-[#1D4ED8]",
  },
  achievement: {
    label: "Medal Unlocked",
    badgeClass: "bg-[#FFE4E6] text-de-red-dark",
    dotClass: "bg-de-red",
  },
  rank: {
    label: "Rank Up",
    badgeClass: "bg-de-black text-de-gold",
    dotClass: "bg-de-black",
  },
};

function formatActivityTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function ProgressActivityTimeline({
  items,
  limit = 15,
}: ProgressActivityTimelineProps) {
  const displayed = items.slice(0, limit);

  return (
    <section aria-labelledby="aktivitas-terbaru">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#1D4ED8]">
            Linimasa Belajar
          </p>
          <h2
            id="aktivitas-terbaru"
            className="mt-0.5 text-2xl font-black text-de-black"
          >
            Activity &amp; XP History
          </h2>
          <p className="mt-1 text-sm text-gray-700">
            Catatan aktivitas belajar terbaru, perolehan XP, medal, dan
            kenaikan rank.
          </p>
        </div>
        <span className="rounded-md border border-de-black bg-white px-3 py-1 text-xs font-bold text-de-black">
          {items.length} aktivitas
        </span>
      </div>

      {displayed.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-gray-300 bg-white p-8 text-center text-sm font-medium text-gray-600">
          Belum ada aktivitas belajar yang tercatat. Mulai belajar melalui
          Lessons, Flashcard, atau Quiz untuk melihat riwayat aktivitas dan XP.
        </div>
      ) : (
        <ol className="relative space-y-4 before:absolute before:bottom-4 before:left-3 before:top-4 before:w-0.5 before:bg-de-black">
          {displayed.map((item) => {
            const meta = typeMeta[item.type];
            return (
              <li key={item.id} className="relative pl-9">
                <span
                  aria-hidden="true"
                  className={`absolute left-1 top-5 h-4 w-4 rounded-full border-2 border-de-black ${meta.dotClass}`}
                />

                <div className="flex flex-col justify-between gap-3 rounded-xl border-2 border-de-black bg-white p-4 shadow-[3px_3px_0_#111111] sm:flex-row sm:items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded border border-de-black px-2 py-0.5 text-[11px] font-extrabold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                      <span className="text-xs font-semibold text-gray-600">
                        {formatActivityTime(item.completedAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-black text-de-black">
                      {item.title}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-gray-700">
                      {item.subtitle}
                    </p>
                  </div>

                  {item.type === "rank" ? (
                    <span className="self-start rounded-md border border-de-black bg-de-gold px-3 py-1 text-xs font-black text-de-black sm:self-center">
                      Rank Naik
                    </span>
                  ) : (
                    <span className="self-start rounded-md border border-de-black bg-de-black px-3 py-1 text-xs font-black text-de-gold sm:self-center">
                      +{item.xpEarned} XP
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
