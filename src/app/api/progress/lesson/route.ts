import { NextRequest, NextResponse } from "next/server";
import { extractRequestTimeZone, requireApiSession } from "@/lib/api-auth";
import { createLogger } from "@/lib/logger";
import { recordLessonForUser } from "@/services/serverProgressRepository";

const logger = createLogger("api:progress:lesson");

export async function POST(request: NextRequest) {
  const start = Date.now();
  const { session, errorResponse } = await requireApiSession(
    "/api/progress/lesson"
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

  const { levelSlug, topicSlug, correctCount, totalQuestions, timeZone } =
    body as Record<string, unknown>;

  if (
    typeof levelSlug !== "string" ||
    !levelSlug.trim() ||
    typeof topicSlug !== "string" ||
    !topicSlug.trim() ||
    typeof correctCount !== "number" ||
    typeof totalQuestions !== "number" ||
    !Number.isFinite(correctCount) ||
    !Number.isFinite(totalQuestions) ||
    totalQuestions <= 0 ||
    correctCount < 0
  ) {
    logger.warn("Invalid lesson attempt parameters", {
      userId: session.user.id,
    });
    return NextResponse.json(
      { error: "Parameter lesson attempt tidak valid." },
      { status: 400 }
    );
  }

  try {
    const reqTimeZone = extractRequestTimeZone(request, timeZone);
    const result = await recordLessonForUser(
      session.user.id,
      levelSlug.trim(),
      topicSlug.trim(),
      Math.round(correctCount),
      Math.round(totalQuestions),
      { timeZone: reqTimeZone }
    );
    logger.info("Lesson attempt recorded", {
      userId: session.user.id,
      levelSlug: levelSlug.trim(),
      topicSlug: topicSlug.trim(),
      score: result.score,
      totalXp: result.progress.totalXp,
      durationMs: Date.now() - start,
    });
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menyimpan hasil lesson.";
    const status = message.includes("tidak ditemukan") ? 404 : 500;
    if (status >= 500) {
      logger.error("Failed to record lesson attempt", err, {
        userId: session.user.id,
        durationMs: Date.now() - start,
      });
    } else {
      logger.warn("Lesson unit not found", {
        userId: session.user.id,
        levelSlug,
        topicSlug,
      });
    }
    return NextResponse.json({ error: message }, { status });
  }
}
