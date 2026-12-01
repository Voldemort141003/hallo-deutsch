import Link from "next/link";
import { LessonLevel } from "@/types";

interface LessonTopicGridProps {
  level: LessonLevel;
}

export default function LessonTopicGrid({ level }: LessonTopicGridProps) {
  const accentBar = level.recommended ? "bg-de-gold" : "bg-de-red";
  const badgeStyle = level.recommended
    ? "bg-de-gold-soft text-de-black"
    : "bg-de-red/10 text-de-red";

  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {level.topics.map((topic, index) => (
        <Link
          key={topic.slug}
          href={`/lessons/${level.slug}/${topic.slug}`}
          className="group relative flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white p-6 pt-7 shadow-sm transition hover:-translate-y-1 hover:border-de-black hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-de-gold"
        >
          <span
            aria-hidden="true"
            className={`absolute inset-x-0 top-0 h-1.5 ${accentBar}`}
          />

          <div className="flex items-center justify-between gap-2">
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${badgeStyle}`}
            >
              Topik {String(index + 1).padStart(2, "0")}
            </span>
            <span className="text-xs font-medium text-gray-500">
              {topic.vocabulary.length} kosakata
            </span>
          </div>

          <h3 className="mt-4 text-xl font-bold text-de-black group-hover:text-de-red">
            {topic.title}
          </h3>
          <p className="mt-2 flex-1 text-sm leading-relaxed text-gray-600">
            {topic.description}
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3 text-sm font-semibold text-de-black group-hover:text-de-red">
            <span>Pelajari materi</span>
            <span aria-hidden="true">→</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
