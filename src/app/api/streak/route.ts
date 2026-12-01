import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/api-auth";
import { createLogger } from "@/lib/logger";
import { isValidIanaTimeZone } from "@/services/streakMath";
import {
  getUserStreakSummary,
  updateUserTimezone,
} from "@/services/streakService";

const logger = createLogger("api:streak");

export async function GET(request: NextRequest) {
  const start = Date.now();
  const { session, errorResponse } = await requireApiSession("/api/streak");
  if (errorResponse) return errorResponse;

  try {
    const queryTz = request.nextUrl.searchParams.get("tz");
    const overrideTz = isValidIanaTimeZone(queryTz) ? queryTz.trim() : null;
    const streak = await getUserStreakSummary(
      session.user.id,
      new Date(),
      overrideTz
    );

    logger.debug("Streak summary fetched", {
      userId: session.user.id,
      currentStreak: streak.currentStreak,
      timezone: streak.timezone,
      durationMs: Date.now() - start,
    });

    return NextResponse.json({
      streak,
      recentActivities: streak.recentActivities,
    });
  } catch (err) {
    logger.error("Failed to fetch streak summary", err, {
      userId: session.user.id,
      durationMs: Date.now() - start,
    });
    return NextResponse.json(
      { error: "Gagal mengambil data streak harian." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  const start = Date.now();
  const { session, errorResponse } = await requireApiSession("/api/streak");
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

  const { timeZone, onlyIfDefault } = body as Record<string, unknown>;
  if (!isValidIanaTimeZone(timeZone)) {
    logger.warn("Invalid IANA timezone rejected", {
      userId: session.user.id,
      requestedTimezone: typeof timeZone === "string" ? timeZone : "invalid",
    });
    return NextResponse.json(
      { error: "Timezone IANA tidak valid." },
      { status: 400 }
    );
  }

  try {
    const streak = await updateUserTimezone(
      session.user.id,
      timeZone.trim(),
      Boolean(onlyIfDefault)
    );
    logger.info("User timezone preference evaluated", {
      userId: session.user.id,
      timezone: streak.timezone,
      onlyIfDefault: Boolean(onlyIfDefault),
      durationMs: Date.now() - start,
    });
    return NextResponse.json({ streak });
  } catch (err) {
    logger.error("Failed to update user timezone", err, {
      userId: session.user.id,
      durationMs: Date.now() - start,
    });
    return NextResponse.json(
      { error: "Gagal memperbarui zona waktu pengguna." },
      { status: 500 }
    );
  }
}
