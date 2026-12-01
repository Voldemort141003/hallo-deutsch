import { NextRequest, NextResponse } from "next/server";
import { extractRequestTimeZone, requireApiSession } from "@/lib/api-auth";
import { createLogger } from "@/lib/logger";
import { recordQuizAttemptForUser } from "@/services/serverProgressRepository";
import type { LevelCode, QuizAnswerReview, QuizCategory } from "@/types";

const logger = createLogger("api:progress:quiz");

const VALID_LEVELS = new Set<LevelCode>(["A1", "A2"]);
const VALID_CATEGORIES = new Set<QuizCategory | "All">([
  "Vocabulary",
  "Grammar",
  "Translation",
  "Reading",
  "All",
]);

export async function POST(request: NextRequest) {
  const start = Date.now();
  const { session, errorResponse } = await requireApiSession(
    "/api/progress/quiz"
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

  const {
    attemptId,
    levelCode,
    category,
    reviews,
    durationSeconds,
    completed,
    timeZone,
  } = body as Record<string, unknown>;

  if (
    typeof attemptId !== "string" ||
    !attemptId.trim() ||
    typeof levelCode !== "string" ||
    !VALID_LEVELS.has(levelCode as LevelCode) ||
    typeof category !== "string" ||
    !VALID_CATEGORIES.has(category as QuizCategory | "All") ||
    !Array.isArray(reviews) ||
    typeof durationSeconds !== "number" ||
    !Number.isFinite(durationSeconds) ||
    durationSeconds < 0 ||
    typeof completed !== "boolean"
  ) {
    logger.warn("Invalid quiz attempt parameters", {
      userId: session.user.id,
    });
    return NextResponse.json(
      { error: "Parameter quiz attempt tidak valid." },
      { status: 400 }
    );
  }

  try {
    const reqTimeZone = extractRequestTimeZone(request, timeZone);
    const result = await recordQuizAttemptForUser(
      session.user.id,
      {
        attemptId: attemptId.trim(),
        levelCode: levelCode as LevelCode,
        category: category as QuizCategory | "All",
        reviews: reviews as QuizAnswerReview[],
        durationSeconds: Math.round(durationSeconds),
        completed,
      },
      { timeZone: reqTimeZone }
    );
    logger.info("Quiz attempt processed", {
      userId: session.user.id,
      attemptId: attemptId.trim(),
      levelCode,
      completed,
      alreadyRecorded: result.alreadyRecorded,
      durationMs: Date.now() - start,
    });
    return NextResponse.json(result);
  } catch (err) {
    logger.error("Failed to record quiz attempt", err, {
      userId: session.user.id,
      attemptId: attemptId.trim(),
      durationMs: Date.now() - start,
    });
    return NextResponse.json(
      { error: "Gagal menyimpan hasil quiz." },
      { status: 500 }
    );
  }
}
