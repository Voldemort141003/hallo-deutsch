import { getCurrentTimestamp } from "./dateUtils";
import Link from "next/link";
import { getPrisma } from "@/lib/prisma";

export default async function DailyChallenge({
  userId,
}: {
  userId: string;
}) {
  const prisma = getPrisma();

  // Menghitung awal dan akhir hari berdasarkan WIB
  const offset = 7 * 60 * 60 * 1000;
  const timestamp = await getCurrentTimestamp();
  const now = new Date(timestamp + offset);

  now.setUTCHours(0, 0, 0, 0);

  const startOfDay = new Date(now.getTime() - offset);
  const endOfDay = new Date(
    startOfDay.getTime() + 24 * 60 * 60 * 1000
  );

  const filter = {
    userId,
    completedAt: {
      gte: startOfDay,
      lt: endOfDay,
    },
  };

  // Mengambil aktivitas pengguna dari database
  const [lessons, flashcards, quizzes] = await Promise.all([
    prisma.lessonHistoryRecord.count({
      where: filter,
    }),

    prisma.flashcardHistoryRecord.findMany({
      where: filter,
      distinct: ["cardId"],
      select: {
        cardId: true,
      },
    }),

    prisma.quizAttemptRecord.count({
      where: filter,
    }),
  ]);

  const challenges = [
    {
      title: "Selesaikan 1 unit pelajaran",
      icon: "📚",
      current: lessons,
      target: 1,
      href: "/lessons",
    },
    {
      title: "Kuasai 5 kosakata berbeda",
      icon: "🗂️",
      current: flashcards.length,
      target: 5,
      href: "/flashcard",
    },
    {
      title: "Selesaikan 1 quiz",
      icon: "📝",
      current: quizzes,
      target: 1,
      href: "/quiz",
    },
  ];

  const completed = challenges.filter(
    (item) => item.current >= item.target
  ).length;

  const percentage = Math.round(
    (completed / challenges.length) * 100
  );

  return (
    <section className="mt-10 rounded-xl border-2 border-de-black bg-[#FFF9E5] p-6 shadow-[4px_4px_0_#111111]">

      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-widest text-de-red">
          Tagesaufgabe
        </p>

        <h2 className="mt-1 text-2xl font-black text-de-black">
          🎯 Daily Challenge
        </h2>

        <p className="mt-2 text-sm text-gray-600">
          Selesaikan target belajarmu hari ini!
        </p>
      </div>

      <div className="space-y-3">
        {challenges.map((item) => {
          const done = item.current >= item.target;

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg border-2 border-de-black bg-white p-4 transition hover:bg-de-gold-soft"
            >
              <span className="text-2xl">
                {done ? "✅" : item.icon}
              </span>

              <span
                className={`flex-1 text-sm font-bold ${
                  done
                    ? "text-green-600 line-through"
                    : "text-de-black"
                }`}
              >
                {item.title}
              </span>

              <span className="rounded-md bg-gray-100 px-3 py-1 text-sm font-bold text-de-black">
                {Math.min(item.current, item.target)}
                /{item.target}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-6">
        <div className="mb-2 flex justify-between text-sm font-bold text-de-black">
          <span>Progress hari ini</span>
          <span>{percentage}%</span>
        </div>

        <div className="h-3 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <p className="mt-2 text-sm text-gray-600">
          {completed} dari {challenges.length} tantangan selesai
        </p>
      </div>

      {completed === challenges.length && (
        <div className="mt-5 rounded-lg border border-green-500 bg-green-50 p-4 font-bold text-green-700">
          🎉 Super! Semua tantangan hari ini berhasil diselesaikan!
        </div>
      )}

    </section>
  );
}
