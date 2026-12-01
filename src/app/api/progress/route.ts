import { NextResponse } from "next/server";
import { requireApiSession } from "@/lib/api-auth";
import { getUserProgressFromDb } from "@/services/serverProgressRepository";

export async function GET() {
  const { session, errorResponse } = await requireApiSession();
  if (errorResponse) return errorResponse;

  try {
    const progress = await getUserProgressFromDb(session.user.id);
    return NextResponse.json({
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      },
      progress,
    });
  } catch (err) {
    console.error("Failed to load user progress:", err);
    return NextResponse.json(
      { error: "Gagal mengambil data progres pengguna." },
      { status: 500 }
    );
  }
}
