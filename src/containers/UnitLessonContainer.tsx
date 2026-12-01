"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import FlagStripe from "@/components/common/FlagStripe";
import QuestionCard from "@/components/presenters/QuestionCard";
import { getUnitKey, lessonLevels } from "@/services/lessonData";
import {
  calculateScore,
  getLevelProgressSummary,
  isLevelUnlocked,
  validateQuestionAnswer,
  XP_UNIT_COMPLETION_BONUS,
} from "@/services/lessonScoring";
import {
  getProgressSnapshot,
  getServerProgressSnapshot,
  RecordAttemptResult,
  recordUnitAttempt,
  subscribeProgress,
} from "@/services/progressService";
import { LessonLevel, LessonTopic } from "@/types";

interface UnitLessonContainerProps {
  level: LessonLevel;
  topic: LessonTopic;
  topicIndex: number;
}

export default function UnitLessonContainer({
  level,
  topic,
  topicIndex,
}: UnitLessonContainerProps) {
  const searchParams = useSearchParams();
  const initialPractice = searchParams.get("mode") === "practice";

  const progress = useSyncExternalStore(
    subscribeProgress,
    getProgressSnapshot,
    getServerProgressSnapshot
  );

  const [mode, setMode] = useState<"material" | "practice">(
    initialPractice ? "practice" : "material"
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState("");
  const [checked, setChecked] = useState(false);
  const [isCurrentCorrect, setIsCurrentCorrect] = useState<boolean | null>(
    null
  );
  const [correctQuestionIds, setCorrectQuestionIds] = useState<string[]>([]);
  const [sessionResult, setSessionResult] =
    useState<RecordAttemptResult | null>(null);

  // Guard untuk memastikan penyimpanan penyelesaian unit hanya terjadi 1x per sesi
  const hasRecordedCompletionRef = useRef(false);

  const unlocked = isLevelUnlocked(level.code, progress);
  const a1Level = lessonLevels.find((l) => l.code === "A1");
  const a1Summary = a1Level
    ? getLevelProgressSummary(a1Level, progress)
    : undefined;

  const unitKey = getUnitKey(level.slug, topic.slug);
  const unitProgress = progress.completedUnits[unitKey];

  const prevTopic = topicIndex > 0 ? level.topics[topicIndex - 1] : undefined;
  const nextTopic =
    topicIndex < level.topics.length - 1
      ? level.topics[topicIndex + 1]
      : undefined;
  const nextLevel =
    !nextTopic && level.code === "A1"
      ? lessonLevels.find((l) => l.code === "A2")
      : undefined;

  const questions = topic.questions;
  const currentQuestion = questions[currentIndex];

  const startPracticeSession = () => {
    setMode("practice");
    setCurrentIndex(0);
    setUserAnswer("");
    setChecked(false);
    setIsCurrentCorrect(null);
    setCorrectQuestionIds([]);
    setSessionResult(null);
    hasRecordedCompletionRef.current = false;
  };

  const handleCheckAnswer = () => {
    // Mencegah double-count jika tombol ditekan berkali-kali
    if (checked || !currentQuestion || !userAnswer.trim()) return;

    const correct = validateQuestionAnswer(currentQuestion, userAnswer);
    setChecked(true);
    setIsCurrentCorrect(correct);

    if (correct) {
      setCorrectQuestionIds((prev) =>
        prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]
      );
    }
  };

  const handleCompleteMatching = (cleanMatch: boolean) => {
    if (checked || !currentQuestion) return;

    setUserAnswer(cleanMatch ? "MATCHED_CLEAN" : "MATCHED_WITH_MISTAKES");
    setChecked(true);
    setIsCurrentCorrect(cleanMatch);

    if (cleanMatch) {
      setCorrectQuestionIds((prev) =>
        prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]
      );
    }
  };

  const handleNextQuestion = () => {
    if (!checked) return;

    const isLast = currentIndex >= questions.length - 1;
    if (!isLast) {
      setCurrentIndex((prev) => prev + 1);
      setUserAnswer("");
      setChecked(false);
      setIsCurrentCorrect(null);
      return;
    }

    // Selesai unit -> hitung Score & simpan XP sekali saja
    if (!hasRecordedCompletionRef.current) {
      hasRecordedCompletionRef.current = true;
      const result = recordUnitAttempt({
        level,
        topic,
        correctQuestionIds,
        totalQuestions: questions.length,
      });
      setSessionResult(result);
    }
  };

  // Gerbang jika pengguna mengakses langsung URL unit A2 saat A1 belum selesai
  if (!unlocked) {
    return (
      <section className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <FlagStripe />
        <div className="p-6 text-center sm:p-10">
          <span className="inline-block rounded-full bg-gray-900 px-3.5 py-1 text-xs font-bold text-de-gold">
            Level {level.code} Terkunci
          </span>
          <h1 className="mt-4 text-2xl font-extrabold text-de-black sm:text-3xl">
            Selesaikan Level A1 untuk Membuka Unit Ini
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-gray-600">
            Progres Level A1 Anda saat ini:{" "}
            <span className="font-bold text-de-black">
              {a1Summary?.completedUnitsCount ?? 0}/
              {a1Summary?.totalUnits ?? 6} unit selesai
            </span>
            .
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/lessons/a1"
              className="rounded-lg bg-de-red px-5 py-2.5 text-sm font-semibold text-white hover:bg-de-red-dark"
            >
              Kembali ke Level A1 →
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Tampilan Hasil Akhir Latihan Unit
  if (mode === "practice" && sessionResult) {
    const a2NowUnlocked = isLevelUnlocked("A2", sessionResult.progress);

    return (
      <section className="mx-auto mt-6 max-w-2xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <FlagStripe />
        <div className="p-6 text-center sm:p-10">
          <span className="inline-block rounded-full bg-emerald-100 px-4 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
            Unit Selesai
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-de-black">
            {topic.title}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Level {level.code} · Unit {topicIndex + 1} dari{" "}
            {level.topics.length}
          </p>

          {/* Kartu Score & XP */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                Score Latihan
              </p>
              <p className="mt-1 text-4xl font-black text-de-black">
                {sessionResult.score}
              </p>
              <p className="mt-1 text-xs text-gray-600">
                {sessionResult.historyEntry.correctCount} benar dari{" "}
                {sessionResult.historyEntry.totalQuestions} soal
              </p>
            </div>

            <div className="rounded-2xl bg-de-black p-5 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                XP Baru Diperoleh
              </p>
              <p className="mt-1 text-4xl font-black text-de-gold">
                +{sessionResult.totalXpEarned} XP
              </p>
              <p className="mt-1 text-xs text-gray-300">
                Total XP Anda: {sessionResult.progress.totalXp} XP
              </p>
            </div>
          </div>

          {/* Rincian XP */}
          <div className="mt-5 rounded-xl border border-de-gold bg-de-gold-soft p-4 text-left text-xs text-de-black sm:text-sm">
            <p className="font-bold">Rincian XP Sesi Ini:</p>
            <ul className="mt-1.5 space-y-1">
              <li>
                • Selesai unit:{" "}
                {sessionResult.unitXpEarned > 0
                  ? `+${sessionResult.unitXpEarned} XP`
                  : "Sudah diklaim pada percobaan sebelumnya (0 XP duplikat)"}
              </li>
              {sessionResult.levelBonusXp > 0 && (
                <li className="font-bold text-de-red">
                  • Bonus selesai Level {level.code}: +
                  {sessionResult.levelBonusXp} XP!
                </li>
              )}
              {sessionResult.achievementBonusXp > 0 && (
                <li className="font-bold text-emerald-800">
                  • Bonus Achievement / Medal: +
                  {sessionResult.achievementBonusXp} XP (
                  {sessionResult.newlyUnlocked.map((m) => m.title).join(", ")})
                </li>
              )}
              {sessionResult.rankUp && (
                <li className="font-bold text-de-black">
                  • Rank Up: {sessionResult.rankUp.fromRank} →{" "}
                  {sessionResult.rankUp.toRank}!
                </li>
              )}
            </ul>
            {level.code === "A1" &&
              a2NowUnlocked &&
              sessionResult.levelBonusXp > 0 && (
                <p className="mt-2 font-bold text-emerald-800">
                  Selamat! Level A2 sekarang sudah terbuka!
                </p>
              )}
          </div>

          {/* Aksi Setelah Selesai */}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={startPracticeSession}
              className="rounded-lg border border-de-black px-5 py-2.5 text-sm font-semibold text-de-black transition hover:bg-de-black hover:text-de-gold"
            >
              Ulangi Latihan
            </button>
            <Link
              href={`/lessons/${level.slug}`}
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:border-de-black hover:text-de-black"
            >
              Learning Path {level.code}
            </Link>
            {nextTopic ? (
              <Link
                href={`/lessons/${level.slug}/${nextTopic.slug}`}
                className="rounded-lg bg-de-red px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-de-red-dark"
              >
                Unit Berikutnya: {nextTopic.title} →
              </Link>
            ) : nextLevel && a2NowUnlocked ? (
              <Link
                href={`/lessons/${nextLevel.slug}`}
                className="rounded-lg bg-de-red px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-de-red-dark"
              >
                Buka Level {nextLevel.code} →
              </Link>
            ) : null}
          </div>
        </div>
      </section>
    );
  }

  // Mode Latihan Fokus (Satu Pertanyaan Dalam Satu Waktu)
  if (mode === "practice" && currentQuestion) {
    const progressPercent = calculateScore(
      currentIndex + (checked ? 1 : 0),
      questions.length
    );

    return (
      <section className="mx-auto mt-6 max-w-3xl">
        {/* Header Bar Latihan */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setMode("material")}
            className="text-sm font-semibold text-gray-600 hover:text-de-black"
          >
            ← Kembali ke Materi
          </button>

          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="text-gray-600">
              Soal {currentIndex + 1} / {questions.length}
            </span>
            <span className="rounded-full bg-de-black px-3 py-1 text-de-gold">
              {unitProgress?.completed
                ? `Benar: ${correctQuestionIds.length}`
                : `Selesai Unit: +${XP_UNIT_COMPLETION_BONUS} XP`}
            </span>
          </div>
        </div>

        {/* Progress Bar Latihan */}
        <div
          aria-label="Progres latihan"
          className="mb-6 h-3 w-full overflow-hidden rounded-full bg-gray-200"
        >
          <div
            className="h-full rounded-full bg-de-gold transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Kartu Pertanyaan Tunggal */}
        <QuestionCard
          key={currentQuestion.id}
          question={currentQuestion}
          selectedAnswer={userAnswer}
          onChangeAnswer={setUserAnswer}
          checked={checked}
          isCorrect={isCurrentCorrect}
          onSubmitAnswer={handleCheckAnswer}
          onCompleteMatching={handleCompleteMatching}
        />

        {/* Feedback Penjelasan Setelah Menjawab */}
        {checked && (
          <div
            role="status"
            className={`mt-5 rounded-2xl border-2 p-5 ${
              isCurrentCorrect
                ? "border-emerald-500 bg-emerald-50 text-emerald-950"
                : "border-de-red bg-red-50 text-red-950"
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-base font-extrabold">
                {isCurrentCorrect ? "Benar!" : "Kurang tepat"}
              </p>
              {!isCurrentCorrect &&
                currentQuestion.type !== "matching" && (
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

        {/* Tombol Aksi Bawah */}
        <div className="mt-6 flex justify-end">
          {!checked ? (
            currentQuestion.type !== "matching" && (
              <button
                type="button"
                disabled={!userAnswer.trim()}
                onClick={handleCheckAnswer}
                className="w-full rounded-xl bg-de-black px-6 py-3.5 text-sm font-bold text-de-gold transition hover:bg-de-red hover:text-white disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400 sm:w-auto"
              >
                Periksa Jawaban
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={handleNextQuestion}
              className="w-full rounded-xl bg-de-red px-6 py-3.5 text-sm font-bold text-white transition hover:bg-de-red-dark sm:w-auto"
            >
              {currentIndex < questions.length - 1
                ? "Pertanyaan Berikutnya →"
                : "Lihat Hasil & Score →"}
            </button>
          )}
        </div>
      </section>
    );
  }

  // Mode Materi Singkat & Kosakata
  return (
    <>
      {/* Topic Switcher */}
      <div className="mt-6 flex flex-wrap items-center gap-2">
        {level.topics.map((t, i) => {
          const isCurrent = t.slug === topic.slug;
          const tDone = Boolean(
            progress.completedUnits[getUnitKey(level.slug, t.slug)]?.completed
          );
          return (
            <Link
              key={t.slug}
              href={`/lessons/${level.slug}/${t.slug}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isCurrent
                  ? "bg-de-black text-de-gold"
                  : tDone
                    ? "border border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-600"
                    : "border border-gray-200 bg-white text-gray-700 hover:border-de-black hover:text-de-black"
              }`}
            >
              {tDone ? "✓ " : `${i + 1}. `}
              {t.title}
            </Link>
          );
        })}
      </div>

      {/* Header Unit & Tombol Mulai Latihan */}
      <section className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <FlagStripe />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-md bg-de-black px-3 py-1 text-xs font-bold text-de-gold">
                Level {level.code}
              </span>
              <span className="text-xs font-semibold uppercase tracking-wider text-de-red">
                Unit {topicIndex + 1} dari {level.topics.length}
              </span>
              {unitProgress?.completed && (
                <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                  Selesai · Score Terbaik {unitProgress.bestScore}
                </span>
              )}
            </div>

            <span className="text-xs font-semibold text-gray-500">
              {questions.length} pertanyaan interaktif · Bonus +20 XP
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold text-de-black md:text-4xl">
            {topic.title}
          </h1>
          <p className="mt-2 max-w-2xl text-base text-gray-600">
            {topic.description}
          </p>

          <div className="mt-6 rounded-xl border-l-4 border-l-de-gold bg-de-gold-soft p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-de-black">
              Materi Singkat &amp; Tips
            </p>
            <p className="mt-1 text-sm leading-relaxed text-gray-800">
              {topic.grammarTip}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={startPracticeSession}
              className="rounded-xl bg-de-red px-6 py-3 text-sm font-bold text-white transition hover:bg-de-red-dark"
            >
              {unitProgress?.completed
                ? `Ulangi Latihan (${questions.length} Soal) →`
                : `Mulai Latihan (${questions.length} Soal) →`}
            </button>
            <Link
              href={`/lessons/${level.slug}`}
              className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-de-black transition hover:border-de-black"
            >
              Learning Path {level.code}
            </Link>
          </div>
        </div>
      </section>

      {/* Daftar Kosakata & Contoh Kalimat */}
      <section className="mt-10" aria-labelledby="daftar-kosakata">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="daftar-kosakata" className="text-2xl font-bold text-de-black">
            Kosakata &amp; Contoh Kalimat
          </h2>
          <span className="text-sm font-medium text-gray-500">
            {topic.vocabulary.length} item
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {topic.vocabulary.map((item) => (
            <article
              key={item.german}
              className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-de-black">
                    {item.german}
                  </h3>
                  <p className="mt-0.5 text-sm font-semibold text-de-red">
                    {item.indonesian}
                  </p>
                </div>
                {item.note && (
                  <span className="shrink-0 rounded-full bg-de-gold-soft px-2.5 py-1 text-xs font-semibold text-de-black">
                    {item.note}
                  </span>
                )}
              </div>

              <div className="mt-4 rounded-xl bg-gray-50 p-3.5 text-sm">
                <p className="font-medium text-de-black">
                  &ldquo;{item.exampleGerman}&rdquo;
                </p>
                <p className="mt-1 text-gray-600">{item.exampleIndonesian}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Navigasi Antar Unit */}
      <nav
        aria-label="Navigasi unit pelajaran"
        className="mt-12 flex flex-col items-stretch justify-between gap-3 border-t border-gray-200 pt-6 sm:flex-row sm:items-center"
      >
        {prevTopic ? (
          <Link
            href={`/lessons/${level.slug}/${prevTopic.slug}`}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-center text-sm font-semibold text-de-black transition hover:border-de-black"
          >
            ← {prevTopic.title}
          </Link>
        ) : (
          <Link
            href={`/lessons/${level.slug}`}
            className="rounded-lg border border-gray-300 px-4 py-2.5 text-center text-sm font-semibold text-de-black transition hover:border-de-black"
          >
            ← Learning Path {level.code}
          </Link>
        )}

        <button
          type="button"
          onClick={startPracticeSession}
          className="rounded-lg bg-de-red px-5 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-de-red-dark"
        >
          Mulai Latihan Unit Ini →
        </button>

        {nextTopic ? (
          <Link
            href={`/lessons/${level.slug}/${nextTopic.slug}`}
            className="rounded-lg border border-de-black px-5 py-2.5 text-center text-sm font-semibold text-de-black transition hover:bg-de-black hover:text-de-gold"
          >
            Materi Berikutnya: {nextTopic.title} →
          </Link>
        ) : (
          <Link
            href={`/lessons/${level.slug}`}
            className="rounded-lg border border-de-black px-5 py-2.5 text-center text-sm font-semibold text-de-black transition hover:bg-de-black hover:text-de-gold"
          >
            Kembali ke Level {level.code}
          </Link>
        )}
      </nav>
    </>
  );
}
