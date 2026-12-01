import { NextRequest, NextResponse } from "next/server";
import { extractRequestTimeZone, requireApiSession } from "@/lib/api-auth";
import { recordFlashcardActionForUser } from "@/services/serverProgressRepository";

export async function POST(request: NextRequest) {
  const { session, errorResponse } = await requireApiSession();
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Body request tidak valid." },
      { status: 400 }
    );
  }

  const { cardId, action, timeZone } = body as Record<string, unknown>;
  if (
    typeof cardId !== "string" ||
    !cardId.trim() ||
    (action !== "mastered" && action !== "review")
  ) {
    return NextResponse.json(
      { error: "Parameter flashcard tidak valid." },
      { status: 400 }
    );
  }

  try {
    const reqTimeZone = extractRequestTimeZone(request, timeZone);
    const result = await recordFlashcardActionForUser(
      session.user.id,
      cardId.trim(),
      action,
      { timeZone: reqTimeZone }
    );
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menyimpan progres flashcard.";
    const status = message.includes("tidak ditemukan") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
