import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LevelPathContainer from "@/containers/LevelPathContainer";
import { getLessonLevel, lessonLevels } from "@/services/lessonData";

interface LevelPageProps {
  params: Promise<{ level: string }>;
}

export function generateStaticParams() {
  return lessonLevels.map((lvl) => ({ level: lvl.slug }));
}

export async function generateMetadata({
  params,
}: LevelPageProps): Promise<Metadata> {
  const { level: levelParam } = await params;
  const level = getLessonLevel(levelParam);

  if (!level) {
    return { title: "Level Tidak Ditemukan | Hallo Deutsch" };
  }

  return {
    title: `Level ${level.code} (${level.title}) | Hallo Deutsch`,
    description: level.description,
  };
}

export default async function LessonLevelPage({ params }: LevelPageProps) {
  const { level: levelParam } = await params;
  const level = getLessonLevel(levelParam);

  if (!level) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 md:pt-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-sm text-gray-500"
      >
        <Link href="/" className="hover:text-de-black">
          Beranda
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/lessons" className="hover:text-de-black">
          Lessons
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-de-black">
          Level {level.code}
        </span>
      </nav>

      <LevelPathContainer level={level} />
    </div>
  );
}
