"use client";

import FlagStripe from "@/components/common/FlagStripe";
import { normalizeAnswer } from "@/services/lessonScoring";
import { QuizQuestion } from "@/types";

interface QuizQuestionViewProps {
  question: QuizQuestion;
  selectedAnswer: string;
  checked: boolean;
  isCorrect: boolean | null;
  onSelectAnswer: (option: string) => void;
}

export default function QuizQuestionView({
  question,
  selectedAnswer,
  checked,
  isCorrect,
  onSelectAnswer,
}: QuizQuestionViewProps) {
  return (
    <div className="quiz-question-enter overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <FlagStripe />

      <div className="p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-de-black px-2.5 py-1 text-xs font-bold text-de-gold">
              {question.level}
            </span>
            <span className="rounded-full bg-de-gold-soft px-3 py-1 text-xs font-bold text-de-black">
              {question.category}
            </span>
          </div>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700">
            Nilai: {question.points} poin
          </span>
        </div>

        {question.passage && (
          <div className="mt-5 rounded-xl border-l-4 border-l-de-gold bg-de-gold-soft p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-de-black">
              Teks Bacaan (Lesetext)
            </p>
            <p className="mt-2 text-sm leading-relaxed text-gray-900 sm:text-base">
              {question.passage}
            </p>
          </div>
        )}

        <h2 className="mt-5 text-xl font-bold text-de-black sm:text-2xl">
          {question.question}
        </h2>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {question.options.map((option, idx) => {
            const isSelected = selectedAnswer === option;
            const isRightOption =
              normalizeAnswer(option) ===
              normalizeAnswer(question.correctAnswer);

            let style =
              "border-gray-200 bg-white text-de-black hover:border-de-black";

            if (checked) {
              if (isRightOption) {
                style = "border-emerald-600 bg-emerald-50 text-emerald-900";
              } else if (isSelected && !isCorrect) {
                style = "border-de-red bg-red-50 text-red-900";
              } else {
                style = "border-gray-200 bg-gray-50 text-gray-400";
              }
            } else if (isSelected) {
              style =
                "border-de-black bg-de-gold-soft text-de-black ring-2 ring-de-gold";
            }

            return (
              <button
                key={option}
                type="button"
                disabled={checked}
                onClick={() => onSelectAnswer(option)}
                className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left text-sm font-semibold transition sm:text-base ${style}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/25 text-xs font-bold">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span>{option}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
