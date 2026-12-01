import { toNextJsHandler } from "better-auth/next-js";
import { NextRequest, NextResponse } from "next/server";
import { getAuth } from "@/lib/auth";
import { createLogger } from "@/lib/logger";

const logger = createLogger("api:auth");

async function handleAuthRequest(
  method: "GET" | "POST",
  request: NextRequest
) {
  const start = Date.now();
  const path = request.nextUrl.pathname;

  try {
    const handler = toNextJsHandler(getAuth());
    const response =
      method === "GET"
        ? await handler.GET(request)
        : await handler.POST(request);

    const durationMs = Date.now() - start;

    if (response.status >= 500) {
      logger.error("Auth handler returned server error", undefined, {
        method,
        path,
        status: response.status,
        durationMs,
      });
    } else if (response.status >= 400) {
      logger.warn("Auth request rejected", {
        method,
        path,
        status: response.status,
        durationMs,
      });
    } else if (method === "POST") {
      logger.info("Auth action completed", {
        method,
        path,
        status: response.status,
        durationMs,
      });
    } else {
      logger.debug("Auth session check", {
        method,
        path,
        status: response.status,
        durationMs,
      });
    }

    return response;
  } catch (err) {
    logger.error("Unhandled error in auth endpoint", err, {
      method,
      path,
      durationMs: Date.now() - start,
    });
    return NextResponse.json(
      { error: "Terjadi gangguan pada layanan autentikasi." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return handleAuthRequest("GET", request);
}

export async function POST(request: NextRequest) {
  return handleAuthRequest("POST", request);
}
