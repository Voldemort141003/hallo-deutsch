import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { isValidIanaTimeZone } from "@/services/streakMath";

export async function requireApiSession() {
  const session = await getServerSession();
  if (!session?.user?.id) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      ),
    } as const;
  }

  return {
    session,
    errorResponse: null,
  } as const;
}

export function extractRequestTimeZone(
  request: NextRequest,
  bodyTimeZone?: unknown
): string | null {
  if (isValidIanaTimeZone(bodyTimeZone)) {
    return bodyTimeZone.trim();
  }
  const headerTz = request.headers.get("x-user-timezone");
  if (isValidIanaTimeZone(headerTz)) {
    return headerTz.trim();
  }
  return null;
}
