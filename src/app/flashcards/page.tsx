import { redirect } from "next/navigation";
import { requirePageSession } from "@/lib/auth";

export default async function FlashcardsRedirectPage() {
  await requirePageSession("/flashcard");
  redirect("/flashcard");
}
