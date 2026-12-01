"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { sanitizeCallbackUrl } from "@/lib/redirect-utils";

interface LoginFormProps {
  initialCallbackUrl?: string;
}

export default function LoginForm({ initialCallbackUrl }: LoginFormProps) {
  const router = useRouter();
  const callbackUrl = sanitizeCallbackUrl(initialCallbackUrl, "/progress");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }

    if (!password) {
      setError("Password wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signIn.email({
        email: normalizedEmail,
        password,
        rememberMe,
        callbackURL: callbackUrl,
      });

      if (result.error) {
        const msg = (result.error.message ?? "").toLowerCase();
        if (
          result.error.status === 401 ||
          msg.includes("invalid") ||
          msg.includes("credential") ||
          msg.includes("password")
        ) {
          setError("Email atau password salah. Silakan periksa kembali.");
        } else {
          setError(result.error.message || "Gagal login. Silakan coba lagi.");
        }
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setError("Terjadi gangguan koneksi saat login. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const registerHref =
    callbackUrl !== "/progress"
      ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
      : "/register";

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-de-gold-soft px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-7 text-center">
          <h1 className="text-3xl font-bold text-de-black">
            Hallo <span className="text-de-red">Deutsch</span>
          </h1>
          <h2 className="mt-5 text-2xl font-bold text-de-black">
            Selamat Datang!
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Masuk untuk mengakses Flashcard, Quiz, dan Progress Dashboard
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

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-de-black"
            >
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@contoh.com"
              disabled={isSubmitting}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-de-red disabled:bg-gray-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-de-black"
            >
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Masukkan password"
              disabled={isSubmitting}
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-de-red disabled:bg-gray-100"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              disabled={isSubmitting}
              className="h-4 w-4 rounded border-gray-300 text-de-red focus:ring-de-red"
            />
            <span>Ingat sesi saya di perangkat ini</span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-de-black py-3 font-semibold text-white transition hover:bg-de-red disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Memproses..." : "Masuk"}
          </button>
        </form>

        <div className="mt-6 space-y-3 text-center text-sm">
          <p className="text-gray-600">
            Belum punya akun?{" "}
            <Link
              href={registerHref}
              className="font-semibold text-de-red hover:underline"
            >
              Daftar sekarang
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
