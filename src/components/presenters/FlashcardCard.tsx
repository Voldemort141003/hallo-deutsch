"use client";

import FlagStripe from "@/components/common/FlagStripe";
import { FlashcardItem, GermanArticle } from "@/types";

interface FlashcardCardProps {
  card: FlashcardItem;
  flipped: boolean;
  isMastered: boolean;
  needsReview: boolean;
  onToggleFlip: () => void;
}

const articleStyle: Record<GermanArticle, string> = {
  der: "bg-de-black text-de-gold",
  die: "bg-de-red text-white",
  das: "bg-de-gold text-de-black",
};

export default function FlashcardCard({
  card,
  flipped,
  isMastered,
  needsReview,
  onToggleFlip,
}: FlashcardCardProps) {
  const statusBadge = isMastered ? (
    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
      ✓ Dikuasai
    </span>
  ) : needsReview ? (
    <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
      Perlu Diulang
    </span>
  ) : (
    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
      Kartu Baru
    </span>
  );

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onToggleFlip}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggleFlip();
        }
      }}
      aria-pressed={flipped}
      aria-label={
        flipped
          ? `Sisi belakang: arti ${card.indonesian}. Tekan Enter atau Spasi untuk kembali ke kata Jerman.`
          : `Sisi depan: ${card.article ? `${card.article} ` : ""}${card.german}. Tekan Enter atau Spasi untuk melihat arti.`
      }
      className="flashcard-scene group block w-full cursor-pointer select-none rounded-2xl transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-de-gold motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div
        className={`flashcard-inner min-h-[360px] rounded-2xl sm:min-h-[340px] ${
          flipped
            ? "is-flipped shadow-xl"
            : "shadow-sm group-hover:shadow-lg"
        }`}
      >
        {/* Sisi Depan */}
        <div
          aria-hidden={flipped}
          className={`flashcard-face absolute inset-0 flex flex-col overflow-hidden rounded-2xl border-2 border-gray-200 bg-white transition-colors group-hover:border-de-black ${
            flipped ? "pointer-events-none" : ""
          }`}
        >
          <FlagStripe />

          <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-de-black px-2.5 py-1 text-xs font-bold text-de-gold">
                  {card.level}
                </span>
                <span className="rounded-full bg-de-gold-soft px-3 py-1 text-xs font-semibold text-de-black">
                  {card.category}
                </span>
                {card.article ? (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${articleStyle[card.article]}`}
                  >
                    Artikel: {card.article}
                  </span>
                ) : card.wordType ? (
                  <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
                    {card.wordType}
                  </span>
                ) : null}
              </div>

              <div>{statusBadge}</div>
            </div>

            <div className="my-auto py-4 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                Bahasa Jerman
              </p>
              <p className="mt-3 text-3xl font-black tracking-tight text-de-black sm:text-5xl">
                {card.article && (
                  <span className="mr-2 font-extrabold text-de-red">
                    {card.article}
                  </span>
                )}
                {card.german}
              </p>
              <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-gray-500">
                {card.wordType && <span>{card.wordType}</span>}
                {card.plural && (
                  <>
                    <span>·</span>
                    <span>Plural: {card.plural}</span>
                  </>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-xs font-semibold text-gray-500">
              <span>Sisi Depan (Kosakata)</span>
              <span className="text-de-black group-hover:text-de-red">
                Klik kartu untuk melihat arti ↻
              </span>
            </div>
          </div>
        </div>

        {/* Sisi Belakang */}
        <div
          aria-hidden={!flipped}
          className={`flashcard-face flashcard-face-back absolute inset-0 flex flex-col overflow-hidden rounded-2xl border-2 border-de-black bg-white ${
            !flipped ? "pointer-events-none" : ""
          }`}
        >
          <FlagStripe />

          <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-de-black px-2.5 py-1 text-xs font-bold text-de-gold">
                  {card.level}
                </span>
                <span className="rounded-full bg-de-gold-soft px-3 py-1 text-xs font-semibold text-de-black">
                  {card.category}
                </span>
                {card.article && (
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${articleStyle[card.article]}`}
                  >
                    {card.article} {card.german}
                  </span>
                )}
              </div>

              <div>{statusBadge}</div>
            </div>

            <div className="my-auto space-y-4 py-3">
              <div className="text-center">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">
                  Arti Bahasa Indonesia
                </p>
                <p className="mt-2 text-2xl font-extrabold text-de-red sm:text-3xl">
                  {card.indonesian}
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  Contoh Kalimat
                </p>
                <p className="mt-1.5 font-semibold text-de-black">
                  &ldquo;{card.exampleGerman}&rdquo;
                </p>
                <p className="mt-1 text-gray-600">{card.exampleIndonesian}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-4 text-xs font-semibold text-gray-500">
              <span className="truncate max-w-[60%]" title={card.source}>
                Sumber: {card.source}
              </span>
              <span className="text-de-black group-hover:text-de-red">
                Klik kartu untuk kembali ↺
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
