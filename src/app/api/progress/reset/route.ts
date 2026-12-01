import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/api-auth";
import { resetUserProgressInDb } from "@/services/serverProgressRepository";

export async function POST() {
  const { session, errorResponse } = await requireApiSession();
  if (errorResponse) return errorResponse;

  try {
    const progress = await resetUserProgressInDb(session.user.id);
    return NextResponse.json({ progress });
  } catch (err) {
    console.error("Failed to reset user progress:", err);
    return NextResponse.json(
      { error: "Gagal mereset progres pengguna." },
      { status: 500 }
    );
  }
}
