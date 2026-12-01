import { NextRequest, NextResponse } from "next/server";
import { extractRequestTimeZone, requireApiSession } from "@/lib/api-auth";
import { recordLessonForUser } from "@/services/serverProgressRepository";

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
    return NextResponse.json(result);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal menyimpan hasil lesson.";
    const status = message.includes("tidak ditemukan") ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
