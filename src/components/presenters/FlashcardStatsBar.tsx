interface FlashcardStatsBarProps {
  totalXp: number;
  masteredCount: number;
  totalFlashcards: number;
  reviewCount: number;
}

export default function FlashcardStatsBar({
  totalXp,
  masteredCount,
  totalFlashcards,
  reviewCount,
}: FlashcardStatsBarProps) {
  const masteryPercent =
    totalFlashcards > 0
      ? Math.round((masteredCount / totalFlashcards) * 100)
      : 0;

  return (
    <section
      aria-label="Ringkasan progres flashcard"
      className="rounded-2xl border border-gray-200 bg-de-black p-5 text-white shadow-sm sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Total XP
          </p>
          <p className="mt-1 text-2xl font-black text-de-gold">
            {totalXp} <span className="text-sm font-bold text-white">XP</span>
          </p>
        </div>

        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Kosakata Dikuasai
          </p>
          <p className="mt-1 text-2xl font-black text-white">
            {masteredCount}{" "}
            <span className="text-sm font-semibold text-gray-400">
              / {totalFlashcards} kata
            </span>
          </p>
        </div>

        <div className="rounded-xl bg-white/5 p-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
            Perlu Diulang
          </p>
          <p className="mt-1 text-2xl font-black text-red-400">
            {reviewCount}{" "}
            <span className="text-sm font-semibold text-gray-400">kartu</span>
          </p>
        </div>

        <div className="rounded-xl bg-white/5 p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
              Penguasaan
            </p>
            <span className="text-xs font-bold text-de-gold">
              {masteryPercent}%
            </span>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-de-gold transition-all duration-300"
              style={{ width: `${masteryPercent}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
