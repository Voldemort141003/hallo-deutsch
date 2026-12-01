"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import QuizHistoryList from "@/components/presenters/QuizHistoryList";
import QuizQuestionView from "@/components/presenters/QuizQuestionView";
import QuizResultView from "@/components/presenters/QuizResultView";
import QuizStatsBar from "@/components/presenters/QuizStatsBar";
import {
  calculateScore,
  XP_PER_CORRECT_ANSWER,
  XP_QUIZ_COMPLETE,
  XP_QUIZ_PERFECT_BONUS,
} from "@/services/lessonScoring";
import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  recordQuizAttempt,
  subscribeProgress,
} from "@/services/progressService";
import { quizCategories } from "@/services/quizData";
import {
  formatSecondsClock,
  getFilteredQuizQuestions,
  QuizCategoryFilter,
  quizTimerOptions,
  validateQuizAnswer,
} from "@/services/quizScoring";
import { LevelCode, QuizAnswerReview, QuizHistoryItem } from "@/types";

type QuizPhase = "center" | "playing" | "result";

const categoryDescriptions: Record<QuizCategoryFilter, string> = {
  All: "Gabungan seluruh kategori (Vocabulary, Grammar, Translation, Reading).",
  Vocabulary: "Uji penguasaan kosakata dan artikel bahasa Jerman (der, die, das).",
  Grammar: "Latih konjugasi kata kerja, preposisi, kasus Dativ, dan susunan kalimat.",
  Translation: "Terjemahkan frasa dan kalimat Jerman ↔ Indonesia secara tepat.",
  Reading: "Pahami teks pendek berbahasa Jerman (Lesetext) dan jawab pertanyaannya.",
};

export default function QuizContainer() {
  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  // Konfigurasi Quiz Center
  const [selectedLevel, setSelectedLevel] = useState<LevelCode>("A1");
  const [selectedCategory, setSelectedCategory] =
    useState<QuizCategoryFilter>("All");
  const [timerLimitSeconds, setTimerLimitSeconds] = useState<number>(0);

  // State Pengerjaan Quiz
  const [phase, setPhase] = useState<QuizPhase>("center");
  const [attemptId, setAttemptId] = useState<string>("");
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>("");
  const [checked, setChecked] = useState<boolean>(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean | null>(
    null
  );
  const [reviews, setReviews] = useState<QuizAnswerReview[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [timedOut, setTimedOut] = useState<boolean>(false);
  const [resultEntry, setResultEntry] = useState<QuizHistoryItem | null>(null);
  const [finalReviews, setFinalReviews] = useState<QuizAnswerReview[]>([]);

  const evaluatedIdsRef = useRef<Set<string>>(new Set());
  const hasRecordedRef = useRef<boolean>(false);
  const reviewsRef = useRef<QuizAnswerReview[]>([]);

  useEffect(() => {
    reviewsRef.current = reviews;
  }, [reviews]);

  const activeQuestions = useMemo(
    () => getFilteredQuizQuestions(selectedLevel, selectedCategory),
    [selectedLevel, selectedCategory]
  );

  const finalizeQuiz = (wasTimedOut: boolean, durationOverride?: number) => {
    if (hasRecordedRef.current) return;
    hasRecordedRef.current = true;

    const existingMap = new Map(
      reviewsRef.current.map((r) => [r.questionId, r])
    );

    const completeReviews: QuizAnswerReview[] = activeQuestions.map((q) => {
      const answered = existingMap.get(q.id);
      if (answered) return answered;
      return {
        questionId: q.id,
        question: q.question,
        category: q.category,
        userAnswer: "",
        correctAnswer: q.correctAnswer,
        isCorrect: false,
        explanation: q.explanation,
        pointsEarned: 0,
      };
    });

    const duration =
      typeof durationOverride === "number" ? durationOverride : elapsedSeconds;

    const saved = recordQuizAttempt({
      attemptId,
      levelCode: selectedLevel,
      category: selectedCategory,
      reviews: completeReviews,
      durationSeconds: duration,
      completed: !wasTimedOut,
    });

    setFinalReviews(completeReviews);
    setResultEntry(saved.entry);
    setTimedOut(wasTimedOut);
    setPhase("result");
  };

  const finalizeQuizRef = useRef(finalizeQuiz);
  useEffect(() => {
    finalizeQuizRef.current = finalizeQuiz;
  });

  useEffect(() => {
    if (phase !== "playing") return;

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => {
        const next = prev + 1;
        if (timerLimitSeconds > 0 && next >= timerLimitSeconds) {
          window.clearInterval(intervalId);
          window.setTimeout(() => {
            finalizeQuizRef.current(true, timerLimitSeconds);
          }, 0);
          return timerLimitSeconds;
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [phase, timerLimitSeconds]);

  const startQuizSession = () => {
    if (activeQuestions.length === 0) return;

    const newAttemptId = `${selectedLevel}-${selectedCategory}-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;

    evaluatedIdsRef.current = new Set();
    hasRecordedRef.current = false;
    reviewsRef.current = [];

    setAttemptId(newAttemptId);
    setCurrentIndex(0);
    setSelectedAnswer("");
    setChecked(false);
    setIsCurrentCorrect(null);
    setReviews([]);
    setFinalReviews([]);
    setElapsedSeconds(0);
    setTimedOut(false);
    setResultEntry(null);
    setPhase("playing");
  };

  const currentQuestion = activeQuestions[currentIndex];

  const handleCheckAnswer = () => {
    if (!currentQuestion || checked || !selectedAnswer.trim()) return;
    if (evaluatedIdsRef.current.has(currentQuestion.id)) return;

    evaluatedIdsRef.current.add(currentQuestion.id);
    const correct = validateQuizAnswer(currentQuestion, selectedAnswer);

    const review: QuizAnswerReview = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      category: currentQuestion.category,
      userAnswer: selectedAnswer,
      correctAnswer: currentQuestion.correctAnswer,
      isCorrect: correct,
      explanation: currentQuestion.explanation,
      pointsEarned: correct ? XP_PER_CORRECT_ANSWER : 0,
    };

    const nextReviews = [...reviews, review];
    reviewsRef.current = nextReviews;
    setReviews(nextReviews);
    setChecked(true);
    setIsCurrentCorrect(correct);
  };

  const handleNext = () => {
    if (!checked) return;

    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer("");
      setChecked(false);
      setIsCurrentCorrect(null);
      return;
    }

    finalizeQuiz(false);
  };

  // ========================
  // VIEW 3: HASIL QUIZ
  // ========================
  if (phase === "result" && resultEntry) {
    return (
      <div className="mt-8">
        <QuizResultView
          entry={resultEntry}
          totalUserXp={progress.totalXp}
          reviews={finalReviews}
          timedOut={timedOut}
          onRetry={startQuizSession}
          onBackToCenter={() => setPhase("center")}
        />
      </div>
    );
  }

  // ========================
  // VIEW 2: PENGERJAAN QUIZ
  // ========================
  if (phase === "playing" && currentQuestion) {
    const answeredCount = currentIndex + (checked ? 1 : 0);
    const progressPercent = calculateScore(
      answeredCount,
      activeQuestions.length
    );
    const sessionCorrectCount = reviews.filter((r) => r.isCorrect).length;
    const remainingSeconds =
      timerLimitSeconds > 0
        ? Math.max(0, timerLimitSeconds - elapsedSeconds)
        : 0;
    const isLowTime = timerLimitSeconds > 0 && remainingSeconds <= 30;

    return (
      <section className="mx-auto mt-8 max-w-3xl">
        {/* Top Bar Pengerjaan */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPhase("center")}
            className="text-sm font-semibold text-gray-600 hover:text-de-black"
          >
            ← Kembali ke Quiz Center
          </button>

          <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
            <span className="rounded-full bg-gray-100 px-3 py-1 text-de-black">
              Soal {currentIndex + 1} / {activeQuestions.length}
            </span>
            <span
              className={`rounded-full px-3 py-1 ${
                isLowTime
                  ? "bg-de-red text-white"
                  : "bg-de-gold-soft text-de-black"
              }`}
            >
              {timerLimitSeconds > 0
                ? `Sisa Waktu: ${formatSecondsClock(remainingSeconds)}`
                : `Waktu: ${formatSecondsClock(elapsedSeconds)}`}
            </span>
            <span className="rounded-full bg-de-black px-3 py-1 text-de-gold">
              Benar: {sessionCorrectCount}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div
          aria-label="Progres pertanyaan quiz"
          className="mb-6 h-3 w-full overflow-hidden rounded-full bg-gray-200"
        >
          <div
            className="h-full rounded-full bg-de-gold transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Pertanyaan Tunggal dengan Animasi Transisi */}
        <QuizQuestionView
          key={currentQuestion.id}
          question={currentQuestion}
          selectedAnswer={selectedAnswer}
          checked={checked}
          isCorrect={isCurrentCorrect}
          onSelectAnswer={setSelectedAnswer}
        />

        {/* Feedback Jawaban */}
        {checked && (
          <div
            role="status"
            className={`quiz-question-enter mt-5 rounded-2xl border-2 p-5 ${
              isCurrentCorrect
                ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                : "border-de-red bg-red-50 text-red-950"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-base font-extrabold">
                {isCurrentCorrect
                  ? "Benar! (+10 poin)"
                  : "Kurang tepat (0 poin)"}
              </p>
              {!isCurrentCorrect && (
                <span className="rounded-lg bg-white px-3 py-1 text-xs font-bold text-de-black">
                  Jawaban benar: {currentQuestion.correctAnswer}
                </span>
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed">
              {currentQuestion.explanation}
            </p>
          </div>
        )}

        {/* Tombol Periksa / Lanjut */}
        <div className="mt-6 flex justify-end">
          {!checked ? (
            <button
              type="button"
              disabled={!selectedAnswer.trim()}
              onClick={handleCheckAnswer}
              className="w-full rounded-xl bg-de-black px-6 py-3.5 text-sm font-bold text-de-gold transition hover:bg-de-red hover:text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 sm:w-auto"
            >
              Periksa Jawaban
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="w-full rounded-xl bg-de-red px-6 py-3.5 text-sm font-bold text-white transition hover:bg-de-red-dark sm:w-auto"
            >
              {currentIndex < activeQuestions.length - 1
                ? "Lanjut →"
                : "Lihat Hasil Quiz →"}
            </button>
          )}
        </div>
      </section>
    );
  }

  // ========================
  // VIEW 1: QUIZ CENTER
  // ========================
  return (
    <div className="mt-8 space-y-8">
      <QuizStatsBar
        totalXp={progress.totalXp}
        quizHistory={progress.quizHistory}
      />

      {/* Konfigurasi Quiz */}
      <section
        aria-label="Pengaturan Quiz"
        className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Kolom Kiri & Tengah: Pilihan Level, Kategori, & Timer */}
          <div className="space-y-6 lg:col-span-2">
            {/* Level */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                1. Pilih Level
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {(["A1", "A2"] as LevelCode[]).map((lvl) => {
                  const isActive = selectedLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSelectedLevel(lvl)}
                      className={`rounded-xl border-2 p-4 text-left transition ${
                        isActive
                          ? "border-de-black bg-de-gold text-de-black"
                          : "border-gray-200 bg-white text-de-black hover:border-de-black"
                      }`}
                    >
                      <span className="text-xl font-black">{lvl}</span>
                      <p className="mt-0.5 text-xs font-semibold">
                        {lvl === "A1"
                          ? "Pemula (Dasar-dasar)"
                          : "Dasar Lanjutan (Percakapan)"}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Kategori */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                2. Pilih Kategori
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {(["All", ...quizCategories] as QuizCategoryFilter[]).map(
                  (cat) => {
                    const isActive = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                          isActive
                            ? "bg-de-black text-de-gold"
                            : "border border-gray-300 bg-white text-gray-700 hover:border-de-black hover:text-de-black"
                        }`}
                      >
                        {cat === "All" ? "Semua Kategori" : cat}
                      </button>
                    );
                  }
                )}
              </div>
              <p className="mt-2.5 text-xs text-gray-600">
                {categoryDescriptions[selectedCategory]}
              </p>
            </div>

            {/* Timer yang Dapat Dikonfigurasi */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                3. Konfigurasi Timer
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {quizTimerOptions.map((opt) => {
                  const isActive = timerLimitSeconds === opt.seconds;
                  return (
                    <button
                      key={opt.seconds}
                      type="button"
                      onClick={() => setTimerLimitSeconds(opt.seconds)}
                      className={`rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                        isActive
                          ? "bg-de-red text-white"
                          : "border border-gray-300 bg-white text-gray-700 hover:border-de-black hover:text-de-black"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Ringkasan Paket Quiz & Tombol Mulai */}
          <div className="flex flex-col justify-between rounded-2xl bg-de-black p-6 text-white">
            <div>
              <span className="rounded-md bg-de-gold px-2.5 py-1 text-xs font-black text-de-black">
                Paket Quiz Siap
              </span>
              <h2 className="mt-4 text-2xl font-extrabold">
                Level {selectedLevel} ·{" "}
                <span className="text-de-gold">
                  {selectedCategory === "All"
                    ? "Semua Kategori"
                    : selectedCategory}
                </span>
              </h2>

              <dl className="mt-5 space-y-3 border-t border-white/15 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-gray-300">Jumlah Pertanyaan</dt>
                  <dd className="font-bold text-white">
                    {activeQuestions.length} soal
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-gray-300">Selesai Quiz</dt>
                  <dd className="font-bold text-de-gold">
                    +{XP_QUIZ_COMPLETE} XP
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-gray-300">Bonus Nilai 100</dt>
                  <dd className="font-bold text-de-gold">
                    +{XP_QUIZ_PERFECT_BONUS} XP
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-gray-300">Batas Waktu</dt>
                  <dd className="font-bold text-white">
                    {timerLimitSeconds === 0
                      ? "Tanpa Timer"
                      : `${timerLimitSeconds / 60} Menit`}
                  </dd>
                </div>
              </dl>
            </div>

            <button
              type="button"
              disabled={activeQuestions.length === 0}
              onClick={startQuizSession}
              className="mt-6 w-full rounded-xl bg-de-red px-5 py-3.5 text-sm font-bold text-white transition hover:bg-de-red-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              Mulai Quiz ({activeQuestions.length} Soal) →
            </button>
          </div>
        </div>
      </section>

      <QuizHistoryList history={progress.quizHistory} />
    </div>
  );
}
