
import type { Metadata } from "next";
import Link from "next/link";
import { requirePageSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Profile | Hallo Deutsch",
};

export default async function ProfilePage() {
  const session = await requirePageSession("/profile");

  const user = session.user;
  const name = user.name?.trim() || "Pelajar";
  const initial = name.charAt(0).toUpperCase();

  const joinedDate = new Date(user.createdAt).toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Asia/Jakarta",
    }
  );

  const information = [
    {
      label: "Nama Lengkap",
      value: name,
      icon: "👤",
    },
    {
      label: "Email",
      value: user.email,
      icon: "📧",
    },
    {
      label: "Tanggal Bergabung",
      value: joinedDate,
      icon: "📅",
    },
    {
      label: "Status Sesi",
      value: "Aktif",
      icon: "✅",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F0] px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/dashboard"
          className="mb-6 inline-block font-bold text-de-red hover:underline"
        >
          ← Kembali ke Dashboard
        </Link>

        {/* Profile Header */}
        <section className="rounded-2xl border-2 border-de-black bg-de-gold p-8 text-center shadow-[5px_5px_0_#111111]">

          <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-de-black text-4xl font-black text-white">
            {initial}
          </div>

          <p className="mt-5 text-sm font-bold tracking-widest text-de-black">
            MEIN PROFIL
          </p>

          <h1 className="mt-2 text-4xl font-black text-de-black">
            {name}
          </h1>

          <p className="mt-2 text-gray-800">
            Hallo Deutsch Learner
          </p>

        </section>

        {/* Account Information */}
        <section className="mt-8 rounded-xl border-2 border-de-black bg-white p-6 shadow-[4px_4px_0_#111111]">

          <h2 className="text-2xl font-black text-de-black">
            Informasi Akun
          </h2>

          <p className="mt-2 text-sm text-gray-600">
            Informasi akun Hallo Deutsch milikmu.
          </p>

          <div className="mt-6 divide-y divide-gray-200">
            {information.map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-4 py-5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-de-gold-soft text-2xl">
                  {item.icon}
                </div>

                <div className="min-w-0">
                  <p className="text-sm text-gray-500">
                    {item.label}
                  </p>

                  <p className="break-words font-bold text-de-black">
                    {item.value}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </section>

        {/* Learning Progress */}
        <section className="mt-8 rounded-xl border-2 border-de-black bg-white p-6 shadow-[4px_4px_0_#111111]">

          <div className="text-4xl">🏆</div>

          <h2 className="mt-3 text-2xl font-black text-de-black">
            Perjalanan Belajarmu
          </h2>

          <p className="mt-2 text-gray-600">
            Pantau XP, streak, rank, medali, dan perkembangan
            kemampuan bahasa Jermanmu.
          </p>

          <Link
            href="/progress"
            className="mt-5 inline-block rounded-lg bg-de-black px-6 py-3 font-bold text-white transition hover:bg-de-red"
          >
            Lihat Progress Belajar →
          </Link>

        </section>

      </div>
    </div>
  );
}
