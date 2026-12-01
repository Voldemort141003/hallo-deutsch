import { NextRequest, NextResponse } from "next/server";
import { extractRequestTimeZone, requireApiSession } from "@/lib/api-auth";
import { createLogger } from "@/lib/logger";
import { recordFlashcardActionForUser } from "@/services/serverProgressRepository";

const logger = createLogger("api:progress:flashcard");

export async function POST(request: NextRequest) {
  const start = Date.now();
  const { session, errorResponse } = await requireApiSession(
    "/api/progress/flashcard"
  );
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    logger.warn("Invalid JSON payload", { userId: session.user.id });
    return NextResponse.json(
      { error: "Payload JSON tidak valid." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object") {
    logger.warn("Invalid request body", { userId: session.user.id });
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
    logger.warn("Invalid flashcard parameters", { userId: session.user.id });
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
    logger.info("Flashcard action recorded", {
      userId: session.user.id,
      cardId: cardId.trim(),
      action,
      xpEarned: result.xpEarned,
      durationMs: Date.now() - start,
    });
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menyimpan progres flashcard.";
    const status = message.includes("tidak ditemukan") ? 404 : 500;
    if (status >= 500) {
      logger.error("Failed to record flashcard action", err, {
        userId: session.user.id,
        durationMs: Date.now() - start,
      });
    } else {
      logger.warn("Flashcard vocabulary not found", {
        userId: session.user.id,
        cardId,
      });
    }
    return NextResponse.json({ error: message }, { status });
  }
}
