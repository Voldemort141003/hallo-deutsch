import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/auth";
import { createLogger } from "@/lib/logger";
import { isValidIanaTimeZone } from "@/services/streakMath";

const logger = createLogger("service:api-auth");

export async function requireApiSession(route?: string) {
  const session = await getServerSession();
  if (!session?.user?.id) {
    logger.warn("Unauthenticated API request rejected", {
      route: route ?? "unknown",
    });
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
