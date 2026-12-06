import { getCurrentTimestamp } from "./dateUtils";
import type { Metadata } from "next";
import Link from "next/link";
import { requirePageSession } from "@/lib/auth";
import DailyChallenge from "./DailyChallenge";

export const metadata: Metadata = {
  title: "Dashboard | Hallo Deutsch",
};

const menus = [
  {
    title: "Lessons",
    description: "Pelajari bahasa Jerman melalui materi A1 dan A2.",
    icon: "📚",
    href: "/lessons",
  },
  {
    title: "Flashcard",
    description: "Latih dan tingkatkan penguasaan kosakata.",
    icon: "🗂️",
    href: "/flashcard",
  },
  {
    title: "Quiz",
    description: "Uji kemampuan bahasa Jermanmu.",
    icon: "📝",
    href: "/quiz",
  },
  {
    title: "Progress",
    description: "Pantau XP, rank, streak, dan pencapaianmu.",
    icon: "🏆",
    href: "/progress",
  },
  {
    title: "Listening",
    description: "Latih kemampuan mendengarkan bahasa Jerman.",
    icon: "🎧",
    href: "/listening",
    },
    {
    title: "Profile",
    description: "Lihat informasi akun dan perjalanan belajarmu.",
    icon: "👤",
    href: "/profile",
    },
];

const dailyWords = [
  ["Hallo!", "Halo!"],
  ["Guten Morgen!", "Selamat pagi!"],
  ["Danke", "Terima kasih"],
  ["Bitte", "Silakan / sama-sama"],
  ["Guten Abend!", "Selamat malam!"],
  ["Auf Wiedersehen!", "Sampai jumpa!"],
  ["Wie geht's?", "Apa kabar?"],
];

export default async function DashboardPage() {
  const session = await requirePageSession("/dashboard");

  const name =
    session.user.name?.trim() ||
    session.user.email ||
    "Pelajar";

  const timestamp = await getCurrentTimestamp();
    const day = Math.floor(
    (timestamp + 7 * 60 * 60 * 1000) / 86400000
    );
  const dailyWord = dailyWords[day % dailyWords.length];

  return (
    <div className="min-h-screen bg-[#FAF7F0] px-4 py-10">
      <div className="mx-auto max-w-6xl">

        {/* Welcome Section */}
        <section className="rounded-2xl border-2 border-de-black bg-de-gold p-6 shadow-[5px_5px_0_#111111] md:p-10">
          <p className="mb-3 text-sm font-bold tracking-widest text-de-black">
            DEIN LERNBEREICH
          </p>

          <h1 className="text-3xl font-black text-de-black md:text-5xl">
            Hallo, {name}! 👋
          </h1>

          <p className="mt-4 max-w-xl text-gray-800">
            Selamat datang kembali! Yuk, lanjutkan
            perjalanan belajar bahasa Jermanmu hari ini.
          </p>

          <Link
            href="/lessons"
            className="mt-6 inline-block rounded-lg bg-de-black px-6 py-3 font-bold text-white transition hover:bg-de-red"
          >
            Mulai Belajar →
          </Link>
        </section>

        {/* Learning Menu */}
        <section className="mt-12">
          <h2 className="text-2xl font-black text-de-black">
            Aktivitas Belajar
          </h2>

          <p className="mt-2 text-gray-600">
            Pilih aktivitas yang ingin kamu pelajari.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {menus.map((menu) => (
              <Link
                key={menu.href}
                href={menu.href}
                className="flex flex-col rounded-xl border-2 border-de-black bg-white p-6 shadow-[4px_4px_0_#111111] transition hover:-translate-y-1 hover:bg-de-gold-soft"
              >
                <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-lg bg-de-gold-soft text-3xl">
                  {menu.icon}
                </div>

                <h3 className="text-xl font-bold text-de-black">
                  {menu.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">
                  {menu.description}
                </p>

                <span className="mt-5 text-sm font-bold text-de-red">
                  Buka Fitur →
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Daily Challenge */}
        <DailyChallenge userId={session.user.id} />

        {/* Daily Vocabulary */}
        <section className="mt-10 rounded-xl border-2 border-de-black bg-white p-6 shadow-[4px_4px_0_#111111]">
          <p className="text-sm font-bold uppercase tracking-wide text-de-red">
            Wort des Tages
          </p>

          <h2 className="mt-2 text-2xl font-black text-de-black">
            {dailyWord[0]}
          </h2>

          <p className="mt-2 text-gray-600">
            {dailyWord[1]}
          </p>

          <Link
            href="/flashcard"
            className="mt-4 inline-block text-sm font-bold text-de-red hover:underline"
          >
            Pelajari kosakata lainnya →
          </Link>
        </section>

      </div>
    </div>
  );
}
