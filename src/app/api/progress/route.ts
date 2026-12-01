import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/api-auth";
import { createLogger } from "@/lib/logger";
import { getUserProgressFromDb } from "@/services/serverProgressRepository";

const logger = createLogger("api:progress");

export async function GET() {
  const start = Date.now();
  const { session, errorResponse } = await requireApiSession("/api/progress");
  if (errorResponse) return errorResponse;

  try {
    const progress = await getUserProgressFromDb(session.user.id);
    logger.debug("User progress fetched", {
      userId: session.user.id,
      totalXp: progress.totalXp,
      durationMs: Date.now() - start,
    });
    return NextResponse.json({
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      },
      progress,
    });
  } catch (err) {
    logger.error("Failed to load user progress", err, {
      userId: session.user.id,
      durationMs: Date.now() - start,
    });
    return NextResponse.json(
      { error: "Gagal mengambil data progres pengguna." },
      { status: 500 }
    );
  }
}
