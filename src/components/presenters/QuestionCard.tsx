"use client";

import { useMemo, useState } from "react";
import { LessonQuestion } from "@/types";
import { normalizeAnswer } from "@/services/lessonScoring";

interface QuestionCardProps {
  question: LessonQuestion;
  selectedAnswer: string;
  onChangeAnswer: (answer: string) => void;
  checked: boolean;
  isCorrect: boolean | null;
  onSubmitAnswer: () => void;
  onCompleteMatching: (cleanMatch: boolean) => void;
}

const typeLabel: Record<LessonQuestion["type"], string> = {
  "multiple-choice": "Pilihan Ganda",
  "fill-blank": "Lengkapi Kalimat",
  translate: "Terjemahkan",
  matching: "Cocokkan Kosakata",
};

export default function QuestionCard({
  question,
  selectedAnswer,
  onChangeAnswer,
  checked,
  isCorrect,
  onSubmitAnswer,
  onCompleteMatching,
}: QuestionCardProps) {
  // State lokal khusus tipe matching
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mismatchNote, setMismatchNote] = useState<string | null>(null);
  const [matchingMistakes, setMatchingMistakes] = useState(0);

  // Acak deterministik agar urutan tidak sama persis dengan kolom kiri dan aman dari hydration mismatch
  const shuffledRightPairs = useMemo(() => {
    const pairs = question.pairs ?? [];
    if (pairs.length <= 1) return pairs;
    return [...pairs].sort((a, b) =>
      a.indonesian.localeCompare(b.indonesian, "id")
    );
  }, [question.pairs]);

  const handleMatchingRightClick = (rightPairId: string) => {
    if (checked || !selectedLeftId || matchedIds.includes(rightPairId)) return;

    if (selectedLeftId === rightPairId) {
      const nextMatched = [...matchedIds, rightPairId];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      setMismatchNote(null);

      const totalPairs = question.pairs?.length ?? 0;
      if (nextMatched.length === totalPairs && totalPairs > 0) {
        onCompleteMatching(matchingMistakes === 0);
      }
    } else {
      setMatchingMistakes((prev) => prev + 1);
      setMismatchNote("Pasangan belum cocok, silakan coba pasangan lain.");
      setSelectedLeftId(null);
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-full bg-de-gold-soft px-3 py-1 text-xs font-bold text-de-black">
          {typeLabel[question.type]}
        </span>
        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
          Nilai: {question.points} poin
        </span>
      </div>

      <h2 className="mt-4 text-xl font-bold text-de-black sm:text-2xl">
        {question.question}
      </h2>

      {question.prompt && (
        <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-base font-semibold text-de-black sm:text-lg">
          {question.prompt}
        </div>
      )}

      {/* Multiple choice & Fill-blank */}
      {(question.type === "multiple-choice" ||
        question.type === "fill-blank") && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {(question.options ?? []).map((option, idx) => {
            const isSelected = selectedAnswer === option;
            const isRightOption =
              normalizeAnswer(option) ===
              normalizeAnswer(question.correctAnswer);

            let optionStyle =
              "border-gray-200 bg-white text-de-black hover:border-de-black";

            if (checked) {
              if (isRightOption) {
                optionStyle =
                  "border-emerald-600 bg-emerald-50 text-emerald-900";
              } else if (isSelected && !isCorrect) {
                optionStyle = "border-de-red bg-red-50 text-red-900";
              } else {
                optionStyle = "border-gray-200 bg-gray-50 text-gray-400";
              }
            } else if (isSelected) {
              optionStyle =
                "border-de-black bg-de-gold-soft text-de-black ring-2 ring-de-gold";
            }

            return (
              <button
                key={option}
                type="button"
                disabled={checked}
                onClick={() => onChangeAnswer(option)}
                className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left text-sm font-semibold transition sm:text-base ${optionStyle}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/25 text-xs font-bold">
                  {idx + 1}
                </span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Translate */}
      {question.type === "translate" && (
        <div className="mt-6">
          <label
            htmlFor={`answer-${question.id}`}
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-gray-500"
          >
            Jawaban Anda
          </label>
          <input
            id={`answer-${question.id}`}
            type="text"
            disabled={checked}
            value={selectedAnswer}
            onChange={(e) => onChangeAnswer(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !checked && selectedAnswer.trim()) {
                e.preventDefault();
                onSubmitAnswer();
              }
            }}
            placeholder="Ketik terjemahan di sini..."
            className="w-full rounded-xl border-2 border-gray-300 px-4 py-3 text-base text-de-black outline-none transition focus:border-de-black disabled:bg-gray-50"
          />
        </div>
      )}

      {/* Matching */}
      {question.type === "matching" && (
        <div className="mt-6">
          <p className="mb-3 text-xs font-medium text-gray-500">
            Klik satu kata bahasa Jerman di kiri, lalu klik artinya di kanan.
            {matchingMistakes > 0 && (
              <span className="ml-2 font-semibold text-de-red">
                Kesalahan pasangan: {matchingMistakes}
              </span>
            )}
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            {/* Kolom Kiri (Jerman) */}
            <div className="space-y-2.5">
              {(question.pairs ?? []).map((pair) => {
                const isMatched = matchedIds.includes(pair.id);
                const isSelected = selectedLeftId === pair.id;

                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={checked || isMatched}
                    onClick={() => {
                      setSelectedLeftId(pair.id);
                      setMismatchNote(null);
                    }}
                    className={`w-full rounded-xl border-2 px-4 py-3 text-left text-sm font-bold transition ${
                      isMatched
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                        : isSelected
                          ? "border-de-black bg-de-gold text-de-black"
                          : "border-gray-200 bg-white text-de-black hover:border-de-black"
                    }`}
                  >
                    {pair.german}
                  </button>
                );
              })}
            </div>

            {/* Kolom Kanan (Indonesia) */}
            <div className="space-y-2.5">
              {shuffledRightPairs.map((pair) => {
                const isMatched = matchedIds.includes(pair.id);

                return (
                  <button
                    key={pair.id}
                    type="button"
                    disabled={checked || isMatched || !selectedLeftId}
                    onClick={() => handleMatchingRightClick(pair.id)}
                    className={`w-full rounded-xl border-2 px-4 py-3 text-left text-sm font-semibold transition ${
                      isMatched
                        ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                        : selectedLeftId
                          ? "border-gray-300 bg-white text-de-black hover:border-de-red hover:bg-de-gold-soft"
                          : "border-gray-200 bg-gray-50 text-gray-600"
                    }`}
                  >
                    {pair.indonesian}
                  </button>
                );
              })}
            </div>
          </div>

          {mismatchNote && !checked && (
            <p className="mt-3 text-xs font-semibold text-de-red">
              {mismatchNote}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
