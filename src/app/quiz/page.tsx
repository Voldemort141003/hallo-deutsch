import type { Metadata } from "next";
import Link from "next/link";
import QuizContainer from "@/containers/QuizContainer";
import { requirePageSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Quiz Bahasa Jerman | Hallo Deutsch",
  description:
    "Uji kemampuan bahasa Jerman level A1 dan A2 pada kategori Vocabulary, Grammar, Translation, dan Reading.",
};

export default async function QuizPage() {
  await requirePageSession("/quiz");
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 md:pt-14">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-de-red">
            Evaluasi Kemampuan
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-de-black md:text-5xl">
            Quiz Center <span className="text-de-red">Deutsch</span>
          </h1>
          <p className="mt-3 max-w-prose text-base text-gray-600">
            Pilih level dan kategori untuk menguji pemahamanmu. Raih{" "}
            <strong className="text-de-black">+10 XP</strong> setiap
            menyelesaikan quiz, plus bonus{" "}
            <strong className="text-de-red">+20 XP</strong> jika mendapat nilai
            100.
          </p>
        </div>

        <Link
          href="/lessons"
          className="self-start rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-de-black transition hover:border-de-black md:self-auto"
        >
          ← Kembali ke Lessons
        </Link>
      </header>

      <QuizContainer />
    </div>
  );
}
