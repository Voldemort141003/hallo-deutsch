import Link from "next/link";
import type { Feature } from "@/types";

interface FeatureListProps {
  features: Feature[];
}

const badgeTones = [
  "bg-de-gold text-de-black",
  "bg-[#1D4ED8] text-white",
  "bg-de-red text-white",
  "bg-emerald-600 text-white",
];

export default function FeatureList({ features }: FeatureListProps) {
  return (
    <section className="border-b-2 border-de-black bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#1D4ED8]">
              Sistem Belajar Terpadu
            </p>
            <h2 className="mt-1.5 text-3xl font-black tracking-tight text-de-black">
              Fitur Belajar Hallo Deutsch
            </h2>
          </div>
          <p className="max-w-md text-sm font-medium text-gray-700">
            Empat pilar latihan yang saling terhubung dengan penyimpanan XP,
            Rank, Medal, dan Daily Streak harian.
          </p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => {
            const cardBody = (
              <article className="flex h-full flex-col justify-between rounded-xl border-2 border-de-black bg-[#FFFDF7] p-5 shadow-[4px_4px_0_#111111] transition hover:-translate-y-0.5 hover:shadow-[5px_5px_0_#111111]">
                <div>
                  <span
                    className={`inline-block rounded-md border border-de-black px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                      badgeTones[i % badgeTones.length]
                    }`}
                  >
                    {f.badge ?? "Fitur"}
                  </span>
                  <h3 className="mt-4 text-lg font-black text-de-black">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-700">
                    {f.description}
                  </p>
                </div>

                {f.href && (
                  <p className="mt-5 text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8]">
                    Buka {f.title} →
                  </p>
                )}
              </article>
            );

            return f.href ? (
              <Link key={f.id} href={f.href} className="block h-full">
                {cardBody}
              </Link>
            ) : (
              <div key={f.id}>{cardBody}</div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
