
import type { Metadata } from "next";
import { requirePageSession } from "@/lib/auth";
import ListeningPractice from "./ListeningPractice";

export const metadata: Metadata = {
  title: "Listening Practice | Hallo Deutsch",
};

export default async function ListeningPage() {
  await requirePageSession("/listening");

  return <ListeningPractice />;
}
