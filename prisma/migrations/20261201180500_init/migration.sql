-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "user" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session" (
    "id" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "token" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "userId" TEXT NOT NULL,

    CONSTRAINT "session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "account" (
    "id" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "providerId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "accessToken" TEXT,
    "refreshToken" TEXT,
    "idToken" TEXT,
    "accessTokenExpiresAt" TIMESTAMP(3),
    "refreshTokenExpiresAt" TIMESTAMP(3),
    "scope" TEXT,
    "password" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "account_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "verification" (
    "id" TEXT NOT NULL,
    "identifier" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_progress_summary" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "totalXp" INTEGER NOT NULL DEFAULT 0,
    "rankLevel" INTEGER NOT NULL DEFAULT 1,
    "rankName" TEXT NOT NULL DEFAULT 'Anfänger',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_progress_summary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "xp_transaction_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "txId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "label" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "xp_transaction_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lesson_unit_progress_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "unitKey" TEXT NOT NULL,
    "levelCode" TEXT NOT NULL,
    "topicSlug" TEXT NOT NULL,
    "completed" BOOLEAN NOT NULL DEFAULT true,
    "bestScore" INTEGER NOT NULL DEFAULT 0,
    "lastScore" INTEGER NOT NULL DEFAULT 0,
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "lastCompletedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lesson_unit_progress_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "completed_level_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "levelCode" TEXT NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "completed_level_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "lesson_history_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "unitKey" TEXT NOT NULL,
    "levelCode" TEXT NOT NULL,
    "topicSlug" TEXT NOT NULL,
    "topicTitle" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "correctCount" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "xpEarned" INTEGER NOT NULL,
    "unitBonusXp" INTEGER NOT NULL,
    "levelBonusXp" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "lesson_history_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_vocabulary_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cardId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "awardedXp" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "user_vocabulary_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "flashcard_history_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "cardId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "levelCode" TEXT NOT NULL,
    "xpEarned" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "flashcard_history_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quiz_attempt_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "levelCode" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "correctCount" INTEGER NOT NULL,
    "wrongCount" INTEGER NOT NULL,
    "totalQuestions" INTEGER NOT NULL,
    "xpEarned" INTEGER NOT NULL,
    "durationSeconds" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "quiz_attempt_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "unlocked_achievement_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "medalId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "bonusXp" INTEGER NOT NULL,
    "unlockedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "unlocked_achievement_record_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rank_history_record" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fromRank" TEXT NOT NULL,
    "toRank" TEXT NOT NULL,
    "totalXp" INTEGER NOT NULL,
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rank_history_record_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "user_email_key" ON "user"("email");

-- CreateIndex
CREATE UNIQUE INDEX "session_token_key" ON "session"("token");

-- CreateIndex
CREATE INDEX "session_userId_idx" ON "session"("userId");

-- CreateIndex
CREATE INDEX "account_userId_idx" ON "account"("userId");

-- CreateIndex
CREATE INDEX "verification_identifier_idx" ON "verification"("identifier");

-- CreateIndex
CREATE UNIQUE INDEX "user_progress_summary_userId_key" ON "user_progress_summary"("userId");

-- CreateIndex
CREATE INDEX "xp_transaction_record_userId_createdAt_idx" ON "xp_transaction_record"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "xp_transaction_record_userId_txId_key" ON "xp_transaction_record"("userId", "txId");

-- CreateIndex
CREATE INDEX "lesson_unit_progress_record_userId_idx" ON "lesson_unit_progress_record"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "lesson_unit_progress_record_userId_unitKey_key" ON "lesson_unit_progress_record"("userId", "unitKey");

-- CreateIndex
CREATE INDEX "completed_level_record_userId_idx" ON "completed_level_record"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "completed_level_record_userId_levelCode_key" ON "completed_level_record"("userId", "levelCode");

-- CreateIndex
CREATE INDEX "lesson_history_record_userId_completedAt_idx" ON "lesson_history_record"("userId", "completedAt");

-- CreateIndex
CREATE INDEX "user_vocabulary_record_userId_status_idx" ON "user_vocabulary_record"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "user_vocabulary_record_userId_cardId_key" ON "user_vocabulary_record"("userId", "cardId");

-- CreateIndex
CREATE INDEX "flashcard_history_record_userId_completedAt_idx" ON "flashcard_history_record"("userId", "completedAt");

-- CreateIndex
CREATE INDEX "quiz_attempt_record_userId_completedAt_idx" ON "quiz_attempt_record"("userId", "completedAt");

-- CreateIndex
CREATE UNIQUE INDEX "quiz_attempt_record_userId_attemptId_key" ON "quiz_attempt_record"("userId", "attemptId");

-- CreateIndex
CREATE INDEX "unlocked_achievement_record_userId_idx" ON "unlocked_achievement_record"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "unlocked_achievement_record_userId_medalId_key" ON "unlocked_achievement_record"("userId", "medalId");

-- CreateIndex
CREATE INDEX "rank_history_record_userId_changedAt_idx" ON "rank_history_record"("userId", "changedAt");

-- AddForeignKey
ALTER TABLE "session" ADD CONSTRAINT "session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "account" ADD CONSTRAINT "account_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_progress_summary" ADD CONSTRAINT "user_progress_summary_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "xp_transaction_record" ADD CONSTRAINT "xp_transaction_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_unit_progress_record" ADD CONSTRAINT "lesson_unit_progress_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "completed_level_record" ADD CONSTRAINT "completed_level_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "lesson_history_record" ADD CONSTRAINT "lesson_history_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_vocabulary_record" ADD CONSTRAINT "user_vocabulary_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "flashcard_history_record" ADD CONSTRAINT "flashcard_history_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quiz_attempt_record" ADD CONSTRAINT "quiz_attempt_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "unlocked_achievement_record" ADD CONSTRAINT "unlocked_achievement_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "rank_history_record" ADD CONSTRAINT "rank_history_record_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

