import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/api-auth";
import { createLogger } from "@/lib/logger";
import { resetUserProgressInDb } from "@/services/serverProgressRepository";

const logger = createLogger("api:progress:reset");

export async function POST() {
  const start = Date.now();
  const { session, errorResponse } = await requireApiSession(
    "/api/progress/reset"
  );
  if (errorResponse) return errorResponse;

  try {
    const progress = await resetUserProgressInDb(session.user.id);
    logger.info("User progress reset", {
      userId: session.user.id,
      durationMs: Date.now() - start,
    });
    return NextResponse.json({ progress });
  } catch (err) {
    logger.error("Failed to reset user progress", err, {
      userId: session.user.id,
      durationMs: Date.now() - start,
    });
    return NextResponse.json(
      { error: "Gagal mereset progres pengguna." },
      { status: 500 }
    );
  }
}
