import type { Metadata } from "next";
import { redirect } from "next/navigation";
import RegisterForm from "@/components/presenters/RegisterForm";
import { getServerSession } from "@/lib/auth";
import { sanitizeCallbackUrl } from "@/lib/redirect-utils";

export const metadata: Metadata = {
  title: "Daftar Akun | Hallo Deutsch",
  description:
    "Buat akun Hallo Deutsch untuk menyimpan progres belajar bahasa Jerman, XP, Rank, dan Medal Anda.",
};

interface RegisterPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const params = await searchParams;
  const safeCallbackUrl = sanitizeCallbackUrl(params.callbackUrl, "/dashboard");
  const session = await getServerSession();

  if (session?.user) {
    redirect(safeCallbackUrl);
  }

  return <RegisterForm initialCallbackUrl={safeCallbackUrl} />;
}
