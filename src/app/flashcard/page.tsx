import type { Metadata } from "next";
import Link from "next/link";
import FlashcardContainer from "@/containers/FlashcardContainer";
import { requirePageSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Flashcard Kosakata | Hallo Deutsch",
  description:
    "Hafalkan kosakata bahasa Jerman CEFR A1 hingga C2 lengkap dengan artikel der, die, das, bentuk jamak, arti Indonesia, contoh kalimat, dan XP.",
};

export default async function FlashcardPage() {
  await requirePageSession("/flashcard");
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 md:pt-14">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-de-red">
            Latihan Kosakata
          </p>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-de-black md:text-5xl">
            Flashcard <span className="text-de-red">Deutsch</span>
          </h1>
          <p className="mt-3 max-w-prose text-base text-gray-600">
            Pelajari kosakata beserta artikel (<strong className="text-de-black">der</strong>,{" "}
            <strong className="text-de-red">die</strong>,{" "}
            <strong className="text-de-black">das</strong>). Balik kartu untuk
            melihat arti dan contoh kalimatnya, lalu raih +5 XP untuk setiap
            kosakata baru yang dikuasai.
          </p>
        </div>

        <Link
          href="/lessons"
          className="self-start rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-de-black transition hover:border-de-black md:self-auto"
        >
          ← Kembali ke Lessons
        </Link>
      </header>

      <FlashcardContainer />
    </div>
  );
}
