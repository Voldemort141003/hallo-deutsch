import { NextResponse } from "next/server";
import { createLogger } from "@/lib/logger";
import { getPrisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const logger = createLogger("api:health");

export async function GET() {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  const uptimeSeconds = Math.floor(process.uptime());

  const dbStart = Date.now();
  try {
    await getPrisma().$queryRaw`SELECT 1`;
    const dbLatencyMs = Date.now() - dbStart;

    logger.debug("Health check passed", {
      databaseStatus: "up",
      dbLatencyMs,
      durationMs: Date.now() - start,
    });

    return NextResponse.json(
      {
        status: "ok",
        timestamp,
        uptimeSeconds,
        checks: {
          database: {
            status: "up",
            latencyMs: dbLatencyMs,
          },
        },
      },
      { status: 200 }
    );
  } catch (err) {
    const dbLatencyMs = Date.now() - dbStart;
    logger.error("Health check failed: database unreachable", err, {
      databaseStatus: "down",
      dbLatencyMs,
      durationMs: Date.now() - start,
    });

    return NextResponse.json(
      {
        status: "degraded",
        timestamp,
        uptimeSeconds,
        checks: {
          database: {
            status: "down",
            latencyMs: dbLatencyMs,
          },
        },
      },
      { status: 503 }
    );
  }
}
