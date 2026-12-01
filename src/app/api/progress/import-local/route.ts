import { NextRequest, NextResponse } from "next/server";
import { requireApiSession } from "@/lib/api-auth";
import { importLocalProgressForUser } from "@/services/serverProgressRepository";
import type { UserLessonProgress } from "@/types";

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

  const candidate =
    "progress" in body && body.progress && typeof body.progress === "object"
      ? body.progress
      : body;

  try {
    const progress = await importLocalProgressForUser(
      session.user.id,
      candidate as Partial<UserLessonProgress>
    );
    return NextResponse.json({ progress });
  } catch (err) {
    console.error("Failed to import local progress:", err);
    return NextResponse.json(
      { error: "Gagal mengimpor progres lokal ke akun." },
      { status: 500 }
    );
  }
}
