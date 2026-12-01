import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import UnitLessonContainer from "@/containers/UnitLessonContainer";
import { getLessonTopic, lessonLevels } from "@/services/lessonData";

interface TopicPageProps {
  params: Promise<{ level: string; topic: string }>;
}

export function generateStaticParams() {
  return lessonLevels.flatMap((lvl) =>
    lvl.topics.map((t) => ({
      level: lvl.slug,
      topic: t.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: TopicPageProps): Promise<Metadata> {
  const { level: levelParam, topic: topicSlug } = await params;
  const result = getLessonTopic(levelParam, topicSlug);

  if (!result) {
    return { title: "Unit Tidak Ditemukan | Hallo Deutsch" };
  }

  return {
    title: `${result.topic.title} (${result.level.code}) | Hallo Deutsch`,
    description: result.topic.description,
  };
}

export default async function LessonTopicPage({ params }: TopicPageProps) {
  const { level: levelParam, topic: topicSlug } = await params;
  const result = getLessonTopic(levelParam, topicSlug);

  if (!result) {
    notFound();
  }

  const { level, topic, index } = result;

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
        <Link href={`/lessons/${level.slug}`} className="hover:text-de-black">
          Level {level.code}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="font-semibold text-de-black">{topic.title}</span>
      </nav>

      <Suspense
        fallback={
          <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
            Memuat unit pelajaran...
          </div>
        }
      >
        <UnitLessonContainer
          key={`${level.slug}/${topic.slug}`}
          level={level}
          topic={topic}
          topicIndex={index}
        />
      </Suspense>
    </div>
  );
}
