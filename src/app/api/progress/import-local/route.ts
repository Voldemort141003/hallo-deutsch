import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/api-auth";
import { createLogger } from "@/lib/logger";
import { importLocalProgressForUser } from "@/services/serverProgressRepository";
import type { UserLessonProgress } from "@/types";

const logger = createLogger("api:progress:import-local");

export async function POST(request: NextRequest) {
  const start = Date.now();
  const { session, errorResponse } = await requireApiSession(
    "/api/progress/import-local"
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

  const candidate =
    "progress" in body && body.progress && typeof body.progress === "object"
      ? body.progress
      : body;

  try {
    const progress = await importLocalProgressForUser(
      session.user.id,
      candidate as Partial<UserLessonProgress>
    );
    logger.info("Local guest progress imported", {
      userId: session.user.id,
      totalXp: progress.totalXp,
      durationMs: Date.now() - start,
    });
    return NextResponse.json({ progress });
  } catch (err) {
    logger.error("Failed to import local progress", err, {
      userId: session.user.id,
      durationMs: Date.now() - start,
    });
    return NextResponse.json(
      { error: "Gagal mengimpor progres lokal ke akun." },
      { status: 500 }
    );
  }
}
