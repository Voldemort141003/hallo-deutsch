import { Feature, Level } from "@/types";
import { lessonLevels } from "@/services/lessonData";

export const features: Feature[] = [
  {
    id: "lessons",
    title: "Lessons Terstruktur",
    badge: "A1 & A2",
    description:
      "Materi kosakata, tata bahasa, dan latihan soal bertahap dengan sistem unit terbuka dan +20 XP per unit.",
    href: "/lessons",
  },
  {
    id: "flashcard",
    title: "Flashcard & Kosakata",
    badge: "CEFR A1–C2",
    description:
      "Hafalkan kosakata Jerman lengkap dengan artikel der/die/das, bentuk jamak, contoh kalimat, dan penguasaan kata.",
    href: "/flashcard",
  },
  {
    id: "quiz",
    title: "Quiz Interaktif",
    badge: "4 Kategori",
    description:
      "Uji kemampuan Vocabulary, Grammar, Translation, dan Reading dengan timer fleksibel dan pembahasan langsung.",
    href: "/quiz",
  },
  {
    id: "progress",
    title: "Progress & Daily Streak",
    badge: "Gamifikasi",
    description:
      "Pantau Daily Streak, total XP, kenaikan Rank dari Anfänger ke Deutschmeister, dan koleksi Medal.",
    href: "/progress",
  },
];

export const levels: Level[] = lessonLevels.map((lv) => ({
  code: lv.code,
  title: lv.title,
  description: lv.description,
  topics: lv.topics.map((t) => t.title),
}));
