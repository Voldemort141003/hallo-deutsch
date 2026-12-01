-- AlterTable
ALTER TABLE "user_progress_summary"
ADD COLUMN "timezone" TEXT NOT NULL DEFAULT 'Asia/Jakarta',
ADD COLUMN "currentStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "longestStreak" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN "lastActivityDate" TEXT;

-- CreateTable
CREATE TABLE "daily_activity_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "activityDate" TEXT NOT NULL,
    "activityType" TEXT NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Jakarta',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "daily_activity_record_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "daily_activity_record_userId_activityDate_idx" ON "daily_activity_record"("userId", "activityDate");

-- CreateIndex
CREATE UNIQUE INDEX "daily_activity_record_userId_activityDate_key" ON "daily_activity_record"("userId", "activityDate");

-- AddForeignKey
ALTER TABLE "daily_activity_record" ADD CONSTRAINT "daily_activity_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
