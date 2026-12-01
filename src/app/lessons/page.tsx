import type { Metadata } from "next";
import LessonsOverviewContainer from "@/containers/LessonsOverviewContainer";
import { getServerSession } from "@/lib/auth";
import { getLessonLevel } from "@/services/lessonData";
import { getUserProgressFromDb } from "@/services/serverProgressRepository";

export const metadata: Metadata = {
  title: "Lessons | Hallo Deutsch",
  description:
    "Your German Learning Journey: belajar bahasa Jerman bertahap level A1 dan A2 dengan unit materi, latihan soal, XP, dan pelacakan progres.",
};

const steps = [
  {
    title: "Pelajari unit",
    desc: "Baca materi singkat, tips tata bahasa, dan kosakata di setiap unit.",
    badge: "bg-de-gold text-de-black",
  },
  {
    title: "Kerjakan latihan",
    desc: "Jawab 6 soal interaktif beragam tipe untuk menguji pemahamanmu.",
    badge: "bg-[#1D4ED8] text-white",
  },
  {
    title: "Kumpulkan XP & buka A2",
    desc: "Raih 20 XP per unit selesai, bonus A1 +100 XP, dan bonus A2 +150 XP.",
    badge: "bg-emerald-400 text-emerald-950",
  },
];

interface LessonsPageProps {
  searchParams: Promise<{ level?: string }>;
}

export default async function LessonsPage({ searchParams }: LessonsPageProps) {
  const [{ level: levelParam }, session] = await Promise.all([
    searchParams,
    getServerSession(),
  ]);

  const selectedLevel = levelParam ? getLessonLevel(levelParam) : undefined;
  const invalidLevelParam =
    levelParam && !selectedLevel ? levelParam : undefined;

  const initialProgress = session?.user?.id
    ? await getUserProgressFromDb(session.user.id).catch(() => null)
    : null;

  return (
    <div className="min-h-screen bg-[#FAF7F0] pb-20 pt-10 md:pt-14">
      <div className="mx-auto max-w-6xl px-4">
        {/* A. Learning Path Header */}
        <header className="rounded-xl border-2 border-de-black bg-[#FFFDF7] p-6 shadow-[6px_6px_0_#111111] md:p-8">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-block rounded-md border-2 border-de-black bg-de-gold px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-de-black">
              Kurikulum Terstruktur A1–A2
            </span>
            {session?.user && (
              <span className="inline-block rounded-md border border-de-black bg-[#EFF6FF] px-2.5 py-0.5 text-xs font-bold text-[#1D4ED8]">
                {session.user.name || session.user.email}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-black tracking-tight text-de-black sm:text-4xl md:text-5xl">
            Your German Learning Journey
          </h1>
          <p className="mt-2.5 max-w-2xl text-base font-bold text-[#1D4ED8] sm:text-lg">
            One step at a time. Deutsch macht Spaß!
          </p>
          <p className="mt-2 max-w-prose text-sm leading-relaxed text-gray-700">
            Ikuti jalur belajar bertahap dari Level A1 hingga A2. Selesaikan
            setiap unit untuk mengumpulkan XP, menjaga Daily Streak, dan membuka
            milestone berikutnya.
          </p>
        </header>

        <LessonsOverviewContainer
          selectedLevel={selectedLevel}
          invalidLevelParam={invalidLevelParam}
          initialUserId={session?.user?.id ?? null}
          initialProgress={initialProgress}
        />

        {/* Alur belajar */}
        <section className="mt-16" aria-labelledby="alur-belajar">
          <h2 id="alur-belajar" className="text-2xl font-black text-de-black">
            Cara belajar di Hallo Deutsch
          </h2>

          <ol className="mt-6 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li
                key={s.title}
                className="rounded-xl border-2 border-de-black bg-white p-6 shadow-[4px_4px_0_#111111]"
              >
                <span
                  className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border-2 border-de-black text-lg font-black ${s.badge}`}
                >
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-black text-de-black">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-gray-700">
                  {s.desc}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
