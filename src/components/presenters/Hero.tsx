import Link from "next/link";

interface HeroProps {
  userName?: string | null;
}

export default function Hero({ userName }: HeroProps) {
  const isAuthenticated = Boolean(userName);

  return (
    <section className="border-b-2 border-de-black bg-[#FAF7F0] text-de-black">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-12 md:py-20">
        <div className="md:col-span-7">
          <span className="inline-block rounded-md border-2 border-de-black bg-de-gold px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-de-black shadow-[2px_2px_0_#111111]">
            Platform Belajar Bahasa Jerman · CEFR A1–C2
          </span>

          <h1 className="mt-5 text-4xl font-black leading-[1.1] tracking-tight text-de-black sm:text-5xl md:text-[3.35rem]">
            {isAuthenticated ? (
              <>
                Willkommen zurück,{" "}
                <span className="inline-block rounded bg-de-gold px-2">
                  {userName}
                </span>
                !
              </>
            ) : (
              <>
                Belajar Bahasa{" "}
                <span className="inline-block border-b-4 border-de-red text-de-black">
                  Jerman
                </span>{" "}
                Lebih Konsisten Setiap Hari
              </>
            )}
          </h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-gray-800 sm:text-lg">
            {isAuthenticated
              ? "Lanjutkan pelajaran bahasa Jermanmu, jaga Daily Streak tetap menyala, dan kumpulkan XP untuk naik Rank."
              : "Gabungkan Lessons terstruktur A1–A2, Flashcard kosakata berartikel, Quiz interaktif, serta sistem XP dan Daily Streak dalam satu platform modern."}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <Link
              href={isAuthenticated ? "/progress" : "/lessons"}
              className="rounded-lg border-2 border-de-black bg-de-gold px-6 py-3 text-sm font-black text-de-black shadow-[4px_4px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
            >
              {isAuthenticated ? "Lanjutkan Belajar →" : "Mulai Belajar →"}
            </Link>

            <Link
              href="/lessons"
              className="rounded-lg border-2 border-de-black bg-white px-6 py-3 text-sm font-bold text-de-black shadow-[4px_4px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-[#FFF7D1] hover:shadow-[2px_2px_0_#111111]"
            >
              Jelajahi Pelajaran
            </Link>

            {!isAuthenticated && (
              <Link
                href="/register"
                className="rounded-lg border-2 border-de-black bg-[#1D4ED8] px-5 py-3 text-sm font-bold text-white shadow-[4px_4px_0_#111111] transition hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#111111]"
              >
                Daftar Akun Gratis
              </Link>
            )}
          </div>
        </div>

        {/* Neo-Brutalist Visual Preview Card */}
        <div className="md:col-span-5">
          <div className="rounded-xl border-2 border-de-black bg-white p-6 shadow-[6px_6px_0_#111111]">
            <div className="flex items-center justify-between border-b-2 border-de-black pb-3">
              <span className="rounded border border-de-black bg-[#1D4ED8] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white">
                Wort des Tages · A1
              </span>
              <span className="text-xs font-bold text-gray-600">
                Artikel &amp; Arti
              </span>
            </div>

            <div className="mt-5 rounded-lg border-2 border-de-black bg-[#FAF7F0] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1D4ED8]">
                die Sprache (pl. die Sprachen)
              </p>
              <p className="mt-1 text-2xl font-black text-de-black">
                Bahasa
              </p>
              <p className="mt-2 text-sm font-medium text-gray-700">
                “Ich lerne jeden Tag ein bisschen Deutsch.”
              </p>
              <p className="mt-0.5 text-xs text-gray-500">
                Artinya: Saya belajar sedikit bahasa Jerman setiap hari.
              </p>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-lg border-2 border-de-black bg-de-gold px-2 py-2.5">
                <p className="text-base font-black text-de-black">+20 XP</p>
                <p className="text-[11px] font-bold text-de-black">Per Unit</p>
              </div>
              <div className="rounded-lg border-2 border-de-black bg-emerald-100 px-2 py-2.5">
                <p className="text-base font-black text-emerald-950">+5 XP</p>
                <p className="text-[11px] font-bold text-emerald-900">
                  Kosakata
                </p>
              </div>
              <div className="rounded-lg border-2 border-de-black bg-white px-2 py-2.5">
                <p className="text-base font-black text-de-red">1 Hari</p>
                <p className="text-[11px] font-bold text-de-black">
                  Target Streak
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
