import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import RewardNotification from "@/components/common/RewardNotification";
import RankUpModal from "@/components/common/RankUpModal";
import AuthSessionSync from "@/components/common/AuthSessionSync";

export const metadata: Metadata = {
  icons: {
    icon: "/logo.png", // file ada di folder public/
  },
  title: "Hallo Deutsch - Belajar Bahasa Jerman",
  description: "Platform belajar bahasa Jerman untuk pemula level A1 dan A2.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body className="flex min-h-screen flex-col bg-white text-gray-900 antialiased">
        <AuthSessionSync />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
        <RewardNotification />
        <RankUpModal />
      </body>
    </html>
  );
}
