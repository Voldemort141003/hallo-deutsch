import type { Prisma } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import {
  computeStreakMetrics,
  getLocalDateString,
  isValidIanaTimeZone,
  resolveTimeZone,
} from "@/services/streakMath";
import { StreakActivityType, StreakSummary } from "@/types";

export interface RecordDailyActivityInput {
  userId: string;
  activityType: StreakActivityType;
  now?: Date;
  timeZone?: string | null;
}

export async function recordDailyActivityInTx(
  tx: Prisma.TransactionClient,
  input: RecordDailyActivityInput
): Promise<StreakSummary> {
  const now = input.now ?? new Date();
  const existingSummary = await tx.userProgressSummary.findUnique({
    where: { userId: input.userId },
  });

  const effectiveTimeZone = resolveTimeZone(
    existingSummary?.timezone,
    input.timeZone
  );
  const targetTimeZone =
    !existingSummary && isValidIanaTimeZone(input.timeZone)
      ? input.timeZone.trim()
      : effectiveTimeZone;

  const activityDate = getLocalDateString(now, targetTimeZone);

  // Atomic deduplicated insert (PostgreSQL ON CONFLICT DO NOTHING)
  await tx.dailyActivityRecord.createMany({
    data: [
      {
        userId: input.userId,
        activityDate,
        activityType: input.activityType,
        timezone: targetTimeZone,
        createdAt: now,
      },
    ],
    skipDuplicates: true,
  });

  const allRecords = await tx.dailyActivityRecord.findMany({
    where: { userId: input.userId },
    orderBy: { activityDate: "desc" },
  });

  const mapped = allRecords.map((r) => ({
    id: r.id,
    activityDate: r.activityDate,
    activityType: r.activityType as StreakActivityType,
    timezone: r.timezone,
    createdAt: r.createdAt.toISOString(),
  }));

  const summary = computeStreakMetrics(
    mapped,
    activityDate,
    targetTimeZone,
    existingSummary?.longestStreak ?? 0
  );

  await tx.userProgressSummary.upsert({
    where: { userId: input.userId },
    create: {
      userId: input.userId,
      timezone: targetTimeZone,
      currentStreak: summary.currentStreak,
      longestStreak: summary.longestStreak,
      lastActivityDate: summary.lastActivityDate,
    },
    update: {
      timezone: targetTimeZone,
      currentStreak: summary.currentStreak,
      longestStreak: summary.longestStreak,
      lastActivityDate: summary.lastActivityDate,
    },
  });

  return summary;
}

export async function getUserStreakSummary(
  userId: string,
  now: Date = new Date(),
  overrideTimeZone?: string | null
): Promise<StreakSummary> {
  const prisma = getPrisma();
  const [summaryRow, rows] = await Promise.all([
    prisma.userProgressSummary.findUnique({
      where: { userId },
    }),
    prisma.dailyActivityRecord.findMany({
      where: { userId },
      orderBy: { activityDate: "desc" },
    }),
  ]);

  const effectiveTimeZone = isValidIanaTimeZone(overrideTimeZone)
    ? overrideTimeZone.trim()
    : resolveTimeZone(summaryRow?.timezone);

  const todayDate = getLocalDateString(now, effectiveTimeZone);
  const mapped = rows.map((r) => ({
    id: r.id,
    activityDate: r.activityDate,
    activityType: r.activityType as StreakActivityType,
    timezone: r.timezone,
    createdAt: r.createdAt.toISOString(),
  }));

  return computeStreakMetrics(
    mapped,
    todayDate,
    effectiveTimeZone,
    summaryRow?.longestStreak ?? 0
  );
}

export async function updateUserTimezone(
  userId: string,
  requestedTimeZone: string,
  onlyIfDefault = false,
  now: Date = new Date()
): Promise<StreakSummary> {
  if (!isValidIanaTimeZone(requestedTimeZone)) {
    throw new Error("Timezone IANA tidak valid.");
  }

  const cleanTz = requestedTimeZone.trim();
  const prisma = getPrisma();

  const existingSummary = await prisma.userProgressSummary.findUnique({
    where: { userId },
  });

  const shouldPersist = !onlyIfDefault || !existingSummary;

  const effectiveTimeZone = shouldPersist
    ? cleanTz
    : resolveTimeZone(existingSummary?.timezone);

  const rows = await prisma.dailyActivityRecord.findMany({
    where: { userId },
    orderBy: { activityDate: "desc" },
  });

  const todayDate = getLocalDateString(now, effectiveTimeZone);
  const mapped = rows.map((r) => ({
    id: r.id,
    activityDate: r.activityDate,
    activityType: r.activityType as StreakActivityType,
    timezone: r.timezone,
    createdAt: r.createdAt.toISOString(),
  }));

  const summary = computeStreakMetrics(
    mapped,
    todayDate,
    effectiveTimeZone,
    existingSummary?.longestStreak ?? 0
  );

  await prisma.userProgressSummary.upsert({
    where: { userId },
    create: {
      userId,
      timezone: effectiveTimeZone,
      currentStreak: summary.currentStreak,
      longestStreak: summary.longestStreak,
      lastActivityDate: summary.lastActivityDate,
    },
    update: {
      timezone: effectiveTimeZone,
      currentStreak: summary.currentStreak,
      longestStreak: summary.longestStreak,
      lastActivityDate: summary.lastActivityDate,
    },
  });

  return summary;
}
