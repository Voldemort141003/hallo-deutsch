"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { signOut, useSession } from "@/lib/auth-client";
import { setActiveUserSession } from "@/services/progressService";
import FlagStripe from "./FlagStripe";

const links = [
  { href: "/", label: "Beranda" },
  { href: "/lessons", label: "Lessons" },
  { href: "/flashcard", label: "Flashcard" },
  { href: "/quiz", label: "Quiz" },
  { href: "/progress", label: "Progress" },
];

export default function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const user = session?.user ?? null;
  const displayName = user?.name?.trim() || user?.email || "Pengguna";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await signOut();
      setActiveUserSession(null);
      setOpen(false);
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-de-black text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-xl font-bold">
          <Image
            src="/logo.png"
            alt="Logo Hallo.Deutsch"
            width={32}
            height={32}
            priority
          />
          <span>
            Hallo.<span className="text-de-gold">Deutsch</span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 md:flex">
          <ul className="flex items-center gap-6">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href === "/" && user ? "/dashboard" : l.href}
                  className="text-sm font-medium text-gray-300 transition hover:text-de-gold"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3 border-l border-gray-800 pl-5">
            {isPending ? (
              <span className="text-xs text-gray-400">Memuat...</span>
            ) : user ? (
              <>
                <Link
                  href="/progress"
                  className="flex items-center gap-2 rounded-full bg-gray-900 px-3 py-1.5 text-sm font-medium text-gray-100 ring-1 ring-gray-700 transition hover:ring-de-gold"
                  title={user.email}
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-de-gold text-xs font-bold text-de-black">
                    {initials || "U"}
                  </span>
                  <span className="max-w-[140px] truncate">{displayName}</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-md border border-gray-700 px-3 py-1.5 text-xs font-semibold text-gray-200 transition hover:border-de-red hover:bg-de-red hover:text-white disabled:opacity-60"
                >
                  {loggingOut ? "Keluar..." : "Logout"}
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-gray-300 transition hover:text-de-gold"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-md bg-de-gold px-3.5 py-1.5 text-xs font-bold text-de-black transition hover:bg-white"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>

        <button
          className="rounded-md border border-gray-600 px-3 py-1 text-sm md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Buka menu"
        >
          {open ? "✕" : "☰"}
        </button>
      </nav>

      {open && (
        <div className="border-t border-gray-800 px-4 py-3 md:hidden">
          <ul className="space-y-1">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block py-2 text-sm font-medium text-gray-300 hover:text-de-gold"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mt-3 border-t border-gray-800 pt-3">
            {isPending ? (
              <span className="text-xs text-gray-400">Memuat akun...</span>
            ) : user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-sm font-medium text-white">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-de-gold text-xs font-bold text-de-black">
                    {initials || "U"}
                  </span>
                  <span className="truncate">{displayName}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="rounded-md bg-de-red px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-60"
                >
                  {loggingOut ? "Keluar..." : "Logout"}
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-md border border-gray-600 px-4 py-2 text-sm font-medium text-gray-200"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="rounded-md bg-de-gold px-4 py-2 text-sm font-bold text-de-black"
                >
                  Daftar
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
      <FlagStripe />
    </header>
  );
}
