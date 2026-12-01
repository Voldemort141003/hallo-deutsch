"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import FlashcardCard from "@/components/presenters/FlashcardCard";
import FlashcardStatsBar from "@/components/presenters/FlashcardStatsBar";
import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  markFlashcardForReview,
  markFlashcardMastered,
  subscribeProgress,
} from "@/services/progressService";
import {
  CEFR_LEVELS,
  getAllVocabulary,
  getRandomVocabulary,
  getVocabularyById,
  getVocabularyStats,
  queryVocabulary,
  VOCABULARY_CATEGORIES,
} from "@/services/vocabularyService";
import { CEFRLevel, VocabularyCategory, VocabularyEntry } from "@/types";

type CategoryFilter = "ALL" | VocabularyCategory;
type LevelFilter = "ALL" | CEFRLevel;
type SessionMode = "BROWSE" | "NEW_SESSION" | "REVIEW" | "MASTERED";

const BATCH_SIZE_OPTIONS = [5, 10, 15, 20];
const BROWSE_PAGE_SIZE = 10;

export default function FlashcardContainer() {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const stats = useMemo(() => getVocabularyStats(), []);
  const totalVocab = getAllVocabulary().length;

  const [levelFilter, setLevelFilter] = useState<LevelFilter>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [mode, setMode] = useState<SessionMode>("BROWSE");
  const [browsePage, setBrowsePage] = useState<number>(1);
  const [sessionBatchSize, setSessionBatchSize] = useState<number>(5);
  const [sessionCardIds, setSessionCardIds] = useState<string[] | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [studiedIds, setStudiedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "info" | "review";
    text: string;
  } | null>(null);

  const paginatedBrowse = useMemo(() => {
    if (mode === "REVIEW") {
      return queryVocabulary({
        level: levelFilter,
        category: categoryFilter,
        search: searchQuery,
        onlyIds: progress.reviewFlashcardIds,
        page: browsePage,
        pageSize: BROWSE_PAGE_SIZE,
      });
    }
    if (mode === "MASTERED") {
      return queryVocabulary({
        level: levelFilter,
        category: categoryFilter,
        search: searchQuery,
        onlyIds: progress.masteredFlashcardIds,
        page: browsePage,
        pageSize: BROWSE_PAGE_SIZE,
      });
    }
    return queryVocabulary({
      level: levelFilter,
      category: categoryFilter,
      search: searchQuery,
      page: browsePage,
      pageSize: BROWSE_PAGE_SIZE,
    });
  }, [
    mode,
    levelFilter,
    categoryFilter,
    searchQuery,
    browsePage,
    progress.reviewFlashcardIds,
    progress.masteredFlashcardIds,
  ]);

  const activeCards: VocabularyEntry[] = useMemo(() => {
    if (mode === "NEW_SESSION") {
      if (!sessionCardIds) return [];
      return sessionCardIds
        .map((id) => getVocabularyById(id))
        .filter((entry): entry is VocabularyEntry => Boolean(entry));
    }
    return paginatedBrowse.items;
  }, [mode, sessionCardIds, paginatedBrowse.items]);

  const safeIndex =
    activeCards.length === 0
      ? 0
      : Math.min(currentIndex, activeCards.length - 1);
  const currentCard = activeCards[safeIndex];

  const masteredInDeck = activeCards.filter((card) =>
    progress.masteredFlashcardIds.includes(card.id)
  ).length;

  const markStudied = (cardId: string) => {
    setStudiedIds((prev) => (prev.includes(cardId) ? prev : [...prev, cardId]));
  };

  const resetDeckView = () => {
    setCurrentIndex(0);
    setFlipped(false);
    setFeedback(null);
  };

  const startNewRandomSession = (
    overrideLevel: LevelFilter = levelFilter,
    overrideCategory: CategoryFilter = categoryFilter,
    overrideBatch: number = sessionBatchSize
  ) => {
    const picked = getRandomVocabulary({
      count: overrideBatch,
      level: overrideLevel,
      category: overrideCategory,
      search: searchQuery,
      excludeMasteredIds: progress.masteredFlashcardIds,
    });
    setMode("NEW_SESSION");
    setSessionCardIds(picked.map((c) => c.id));
    setCurrentIndex(0);
    setFlipped(false);
    setFeedback(
      picked.length > 0
        ? {
            tone: "info",
            text: `Sesi baru dimulai dengan ${picked.length} kosakata yang belum dikuasai.`,
          }
        : null
    );
  };

  const handleLevelChange = (next: LevelFilter) => {
    setLevelFilter(next);
    setBrowsePage(1);
    if (mode === "NEW_SESSION") {
      startNewRandomSession(next, categoryFilter, sessionBatchSize);
    } else {
      resetDeckView();
    }
  };

  const handleCategoryChange = (next: CategoryFilter) => {
    setCategoryFilter(next);
    setBrowsePage(1);
    if (mode === "NEW_SESSION") {
      startNewRandomSession(levelFilter, next, sessionBatchSize);
    } else {
      resetDeckView();
    }
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setBrowsePage(1);
    resetDeckView();
  };

  const handleModeChange = (next: SessionMode) => {
    setBrowsePage(1);
    if (next === "NEW_SESSION") {
      startNewRandomSession(levelFilter, categoryFilter, sessionBatchSize);
      return;
    }
    setMode(next);
    resetDeckView();
  };

  const handlePrev = () => {
    if (safeIndex <= 0) return;
    setCurrentIndex(safeIndex - 1);
    setFlipped(false);
  };

  const handleNext = () => {
    if (safeIndex >= activeCards.length - 1) return;
    setCurrentIndex(safeIndex + 1);
    setFlipped(false);
  };

  const handleKnown = () => {
    if (!currentCard) return;

    const result = markFlashcardMastered(currentCard.id);
    markStudied(currentCard.id);

    const displayWord = `${currentCard.article ? `${currentCard.article} ` : ""}${currentCard.german}`;

    if (result.xpEarned > 0) {
      setFeedback({
        tone: "success",
        text: `Sudah Tahu! "${displayWord}" dikuasai (+${result.xpEarned} XP).`,
      });
    } else if (result.newlyMastered) {
      setFeedback({
        tone: "info",
        text: `"${displayWord}" ditandai dikuasai (XP sudah pernah diklaim sebelumnya).`,
      });
    } else {
      setFeedback({
        tone: "info",
        text: `"${displayWord}" sudah masuk daftar kosakata dikuasai (tidak dihitung ulang).`,
      });
    }

    setFlipped(false);
    if (mode !== "REVIEW" && safeIndex < activeCards.length - 1) {
      setCurrentIndex(safeIndex + 1);
    }
  };

  const handleUnknown = () => {
    if (!currentCard) return;

    markFlashcardForReview(currentCard.id);
    markStudied(currentCard.id);

    const displayWord = `${currentCard.article ? `${currentCard.article} ` : ""}${currentCard.german}`;
    setFeedback({
      tone: "review",
      text: `"${displayWord}" ditandai Belum Tahu dan disimpan ke daftar ulang.`,
    });

    setFlipped(false);
    if (safeIndex < activeCards.length - 1) {
      setCurrentIndex(safeIndex + 1);
    } else if (activeCards.length > 1) {
      setCurrentIndex(0);
    }
  };

  return (
    <div className="mt-8 space-y-8">
      {/* Stats Bar Terintegrasi dengan Sistem XP */}
      <FlashcardStatsBar
        totalXp={progress.totalXp}
        masteredCount={progress.masteredFlashcardIds.length}
        totalFlashcards={totalVocab}
        reviewCount={progress.reviewFlashcardIds.length}
      />

      {/* Panel Kontrol: Mode Sesi, CEFR Level, Kategori, & Pencarian */}
      <section
        aria-label="Kontrol sesi dan filter kosakata"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
      >
        <div className="flex flex-col gap-5">
          {/* Baris 1: Mode Sesi + Search */}
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleModeChange("BROWSE")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === "BROWSE"
                    ? "bg-de-black text-white"
                    : "border border-gray-300 bg-white text-gray-700 hover:border-de-black"
                }`}
              >
                Jelajah Katalog ({totalVocab})
              </button>
              <button
                type="button"
                onClick={() => handleModeChange("NEW_SESSION")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === "NEW_SESSION"
                    ? "bg-de-red text-white"
                    : "border border-de-red/40 bg-white text-de-red hover:bg-red-50"
                }`}
              >
                Sesi Kata Baru (Acak)
              </button>
              <button
                type="button"
                onClick={() => handleModeChange("REVIEW")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === "REVIEW"
                    ? "bg-de-red text-white"
                    : "border border-gray-300 bg-white text-gray-700 hover:border-de-black"
                }`}
              >
                Ulangi Belum Tahu ({progress.reviewFlashcardIds.length})
              </button>
              <button
                type="button"
                onClick={() => handleModeChange("MASTERED")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  mode === "MASTERED"
                    ? "bg-emerald-700 text-white"
                    : "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-600"
                }`}
              >
                Review Dikuasai ({progress.masteredFlashcardIds.length})
              </button>
            </div>

            <div className="w-full lg:w-72">
              <label htmlFor="vocab-search" className="sr-only">
                Cari kosakata Jerman atau arti Indonesia
              </label>
              <input
                id="vocab-search"
                type="search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Cari kata Jerman / arti..."
                className="w-full rounded-xl border border-gray-300 px-3.5 py-2 text-sm text-de-black outline-none transition focus:border-de-black"
              />
            </div>
          </div>

          {/* Konfigurasi Jumlah Kata Sesi Baru */}
          {mode === "NEW_SESSION" && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-de-gold bg-de-gold-soft p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-de-black">
                  Jumlah kata baru per sesi:
                </span>
                {BATCH_SIZE_OPTIONS.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSessionBatchSize(size);
                      startNewRandomSession(levelFilter, categoryFilter, size);
                    }}
                    className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      sessionBatchSize === size
                        ? "bg-de-black text-de-gold"
                        : "bg-white text-de-black hover:bg-gray-100"
                    }`}
                  >
                    {size} kata
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() =>
                  startNewRandomSession(
                    levelFilter,
                    categoryFilter,
                    sessionBatchSize
                  )
                }
                className="rounded-lg bg-de-red px-4 py-1.5 text-xs font-bold text-white transition hover:bg-de-red-dark"
              >
                Mulai Sesi Baru ↻
              </button>
            </div>
          )}

          {/* Baris 2: Level CEFR A1–C2 */}
          <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Level CEFR:
            </span>
            <button
              type="button"
              onClick={() => handleLevelChange("ALL")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                levelFilter === "ALL"
                  ? "bg-de-black text-de-gold"
                  : "border border-gray-300 bg-white text-gray-700 hover:border-de-black"
              }`}
            >
              Semua ({stats.total})
            </button>
            {CEFR_LEVELS.map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => handleLevelChange(lv)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  levelFilter === lv
                    ? "bg-de-black text-de-gold"
                    : "border border-gray-300 bg-white text-gray-700 hover:border-de-black"
                }`}
              >
                {lv} ({stats.byLevel[lv]})
              </button>
            ))}
          </div>

          {/* Baris 3: Kategori */}
          <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
              Kategori:
            </span>
            <button
              type="button"
              onClick={() => handleCategoryChange("ALL")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                categoryFilter === "ALL"
                  ? "bg-de-gold text-de-black"
                  : "border border-gray-200 bg-gray-50 text-gray-700 hover:border-de-black"
              }`}
            >
              Semua Kategori
            </button>
            {VOCABULARY_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  categoryFilter === cat
                    ? "bg-de-gold text-de-black"
                    : "border border-gray-200 bg-gray-50 text-gray-700 hover:border-de-black"
                }`}
              >
                {cat} ({stats.byCategory[cat]})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Area Flashcard Utama */}
      {!currentCard ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center">
          <h2 className="text-xl font-bold text-de-black">
            {mode === "NEW_SESSION"
              ? "Semua kosakata pada filter ini sudah dikuasai!"
              : mode === "REVIEW"
                ? "Tidak ada kosakata di daftar Belum Tahu"
                : mode === "MASTERED"
                  ? "Belum ada kosakata yang dikuasai pada filter ini"
                  : "Tidak ada kartu yang cocok dengan pencarian/filter ini"}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {mode === "NEW_SESSION"
              ? "Ubah level/kategori untuk berlatih kata baru lainnya atau buka mode Review Dikuasai."
              : "Coba ubah pilihan level, kategori, atau kata kunci pencarian di atas."}
          </p>
          <button
            type="button"
            onClick={() => {
              setCategoryFilter("ALL");
              setLevelFilter("ALL");
              setSearchQuery("");
              setMode("BROWSE");
              setBrowsePage(1);
              resetDeckView();
            }}
            className="mt-5 rounded-lg bg-de-black px-5 py-2.5 text-sm font-semibold text-de-gold transition hover:bg-de-red hover:text-white"
          >
            Tampilkan Semua Katalog
          </button>
        </div>
      ) : (
        <div className="mx-auto max-w-2xl">
          {/* Info Progres Dek Aktif */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-gray-600">
            <span>
              Kartu {safeIndex + 1} dari {activeCards.length} · Dipelajari sesi
              ini: <strong className="text-de-black">{studiedIds.length}</strong>
            </span>
            <span>
              Dikuasai di dek ini:{" "}
              <strong className="text-emerald-700">
                {masteredInDeck} / {activeCards.length}
              </strong>
            </span>
          </div>

          {/* Progress Bar Dek */}
          <div className="mb-5 h-2.5 w-full overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-de-red transition-all duration-300"
              style={{
                width: `${Math.round(((safeIndex + 1) / activeCards.length) * 100)}%`,
              }}
            />
          </div>

          {/* Kartu 3D Flip Interaktif */}
          <FlashcardCard
            card={currentCard}
            flipped={flipped}
            isMastered={progress.masteredFlashcardIds.includes(currentCard.id)}
            needsReview={progress.reviewFlashcardIds.includes(currentCard.id)}
            onToggleFlip={() => setFlipped((prev) => !prev)}
          />

          {/* Feedback Interaksi */}
          {feedback && (
            <div
              role="status"
              className={`mt-4 rounded-xl border px-4 py-3 text-sm font-medium ${
                feedback.tone === "success"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                  : feedback.tone === "review"
                    ? "border-red-200 bg-red-50 text-red-900"
                    : "border-de-gold bg-de-gold-soft text-de-black"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {/* Tombol Aksi: Belum Tahu, Balik Kartu, Sudah Tahu */}
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={handleUnknown}
              className="rounded-xl border-2 border-de-red bg-white px-4 py-3 text-sm font-bold text-de-red transition hover:bg-de-red hover:text-white"
            >
              Belum Tahu
            </button>

            <button
              type="button"
              onClick={() => setFlipped((prev) => !prev)}
              className="rounded-xl border-2 border-gray-300 bg-white px-4 py-3 text-sm font-bold text-de-black transition hover:border-de-black"
            >
              {flipped ? "Lihat Kata Jerman" : "Balik Kartu"}
            </button>

            <button
              type="button"
              onClick={handleKnown}
              className="rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-700"
            >
              Sudah Tahu (+5 XP)
            </button>
          </div>

          {/* Navigasi Sebelumnya / Berikutnya */}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-200 pt-4">
            <button
              type="button"
              disabled={safeIndex <= 0}
              onClick={handlePrev}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-de-black transition hover:border-de-black disabled:cursor-not-allowed disabled:opacity-40"
            >
              ← Sebelumnya
            </button>

            <span className="text-xs font-semibold text-gray-500">
              {safeIndex + 1} / {activeCards.length}
            </span>

            <button
              type="button"
              disabled={safeIndex >= activeCards.length - 1}
              onClick={handleNext}
              className="rounded-lg bg-de-black px-4 py-2 text-sm font-semibold text-de-gold transition hover:bg-de-red hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              Berikutnya →
            </button>
          </div>

          {/* Kontrol Paginasi Batch untuk Mode Katalog / Review */}
          {mode !== "NEW_SESSION" && paginatedBrowse.totalPages > 1 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-xs">
              <span className="font-semibold text-gray-600">
                Halaman {paginatedBrowse.page} dari {paginatedBrowse.totalPages}{" "}
                ({paginatedBrowse.totalItems} kosakata)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!paginatedBrowse.hasPrevPage}
                  onClick={() => {
                    setBrowsePage((p) => Math.max(1, p - 1));
                    resetDeckView();
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-semibold text-de-black transition hover:border-de-black disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Batch Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={!paginatedBrowse.hasNextPage}
                  onClick={() => {
                    setBrowsePage((p) => p + 1);
                    resetDeckView();
                  }}
                  className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 font-semibold text-de-black transition hover:border-de-black disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Batch Berikutnya
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
