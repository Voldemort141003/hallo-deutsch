"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import { sanitizeCallbackUrl } from "@/lib/redirect-utils";

interface RegisterFormProps {
  initialCallbackUrl?: string;
}

export default function RegisterForm({ initialCallbackUrl }: RegisterFormProps) {
  const router = useRouter();
  const callbackUrl = sanitizeCallbackUrl(initialCallbackUrl, "/progress");

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setError("Nama lengkap minimal 2 karakter.");
      return;
    }

    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (password.length < 8) {
      setError("Password minimal 8 karakter.");
      return;
    }

    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setError("Password harus mengandung minimal 1 huruf dan 1 angka.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signUp.email({
        name: trimmedName,
        email: normalizedEmail,
        password,
        callbackURL: callbackUrl,
      });

      if (result.error) {
        const code = (result.error.code ?? "").toUpperCase();
        const msg = (result.error.message ?? "").toLowerCase();
        if (
          code.includes("ALREADY_EXISTS") ||
          msg.includes("already exists") ||
          msg.includes("duplicate") ||
          result.error.status === 422
        ) {
          setError(
            "Email ini sudah terdaftar. Silakan login atau gunakan email lain."
          );
        } else {
          setError(
            result.error.message || "Gagal mendaftar. Silakan coba lagi."
          );
        }
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi saat mendaftar. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const loginHref =
    callbackUrl !== "/progress"
      ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "/login";

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-de-gold-soft px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-7 text-center">
          <h1 className="text-3xl font-bold text-de-black">
            Hallo <span className="text-de-red">Deutsch</span>
          </h1>
          <h2 className="mt-5 text-2xl font-bold text-de-black">
            Buat Akun Baru
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Simpan XP, Rank, Medal, Flashcard, dan riwayat Quiz Anda secara
            pribadi
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="fullName"
              className="mb-1.5 block text-sm font-medium text-de-black"
            >
              Nama Lengkap
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Contoh: Lukas Meyer"
              disabled={isSubmitting}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-de-red disabled:bg-gray-100"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-de-black"
            >
              Email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@contoh.com"
              disabled={isSubmitting}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-de-red disabled:bg-gray-100"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-medium text-de-black"
            >
              Password
            </label>
            <input
              id="register-password"
              name="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 8 karakter (huruf & angka)"
              disabled={isSubmitting}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-de-red disabled:bg-gray-100"
            />
            <p className="mt-1 text-xs text-gray-500">
              Minimal 8 karakter dengan kombinasi huruf dan angka.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-1.5 block text-sm font-medium text-de-black"
            >
              Konfirmasi Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi password"
              disabled={isSubmitting}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm outline-none transition focus:border-de-red disabled:bg-gray-100"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-de-black py-3 font-semibold text-white transition hover:bg-de-red disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Mendaftarkan Akun..." : "Daftar Sekarang"}
          </button>
        </form>

        <div className="mt-6 space-y-3 text-center text-sm">
          <p className="text-gray-600">
            Sudah punya akun?{" "}
            <Link
              href={loginHref}
              className="font-semibold text-de-red hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
          <div>
            <Link
              href="/"
              className="font-medium text-gray-500 hover:text-de-black hover:underline"
            >
              ← Kembali ke Beranda
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
