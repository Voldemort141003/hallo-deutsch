import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/presenters/LoginForm";
import { getServerSession } from "@/lib/auth";
import { sanitizeCallbackUrl } from "@/lib/redirect-utils";

export const metadata: Metadata = {
  title: "Masuk | Hallo Deutsch",
  description:
    "Masuk ke akun Hallo Deutsch Anda untuk mengakses Flashcard, Quiz, dan Progress Dashboard.",
};

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const safeCallbackUrl = sanitizeCallbackUrl(params.callbackUrl, "/dashboard");
  const session = await getServerSession();

  if (session?.user) {
    redirect(safeCallbackUrl);
  }

  return <LoginForm initialCallbackUrl={safeCallbackUrl} />;
}
