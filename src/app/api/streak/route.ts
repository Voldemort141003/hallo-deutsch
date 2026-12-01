import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/api-auth";
import { isValidIanaTimeZone } from "@/services/streakMath";
import {
  getUserStreakSummary,
  updateUserTimezone,
} from "@/services/streakService";

export async function GET(request: NextRequest) {
  const { session, errorResponse } = await requireApiSession();
  if (errorResponse) return errorResponse;

  try {
    const queryTz = request.nextUrl.searchParams.get("tz");
    const overrideTz = isValidIanaTimeZone(queryTz) ? queryTz.trim() : null;
    const streak = await getUserStreakSummary(
      session.user.id,
      new Date(),
      overrideTz
    );

    return NextResponse.json({
      streak,
      recentActivities: streak.recentActivities,
    });
  } catch (err) {
    console.error("Failed to fetch streak summary:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data streak harian." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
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

  const { timeZone, onlyIfDefault } = body as Record<string, unknown>;
  if (!isValidIanaTimeZone(timeZone)) {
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
    return NextResponse.json({ streak });
  } catch (err) {
    console.error("Failed to update user timezone:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui zona waktu pengguna." },
      { status: 500 }
    );
  }
}
