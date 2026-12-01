import { NextRequest, NextResponse } from "next/server";
import { extractRequestTimeZone, requireApiSession } from "@/lib/api-auth";
import { recordQuizAttemptForUser } from "@/services/serverProgressRepository";
import type { LevelCode, QuizAnswerReview, QuizCategory } from "@/types";

const VALID_LEVELS = new Set<LevelCode>(["A1", "A2"]);
const VALID_CATEGORIES = new Set<QuizCategory | "All">([
  "Vocabulary",
  "Grammar",
  "Translation",
  "Reading",
  "All",
]);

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
    return NextResponse.json(result);
  } catch (err) {
    console.error("Failed to record quiz attempt:", err);
    return NextResponse.json(
      { error: "Gagal menyimpan hasil quiz." },
      { status: 500 }
    );
  }
}
