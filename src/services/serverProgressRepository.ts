import { getPrisma } from "@/lib/prisma";
import { evaluateAndUnlockAchievements } from "@/services/achievementService";
import { getLessonTopic, getUnitKey, lessonLevels } from "@/services/lessonData";
import {
  calculateScore,
  isLevelCompleted,
  XP_LEVEL_A1_BONUS,
  XP_LEVEL_A2_BONUS,
  XP_PER_FLASHCARD_MASTERED,
  XP_QUIZ_COMPLETE,
  XP_QUIZ_PERFECT_BONUS,
  XP_UNIT_COMPLETION_BONUS,
} from "@/services/lessonScoring";
import { detectRankUp, getRankForXp } from "@/services/rankService";
import {
  getUserStreakSummary,
  recordDailyActivityInTx,
} from "@/services/streakService";
import { getVocabularyById } from "@/services/vocabularyService";
import { grantXpTransaction, sumXpTransactions } from "@/services/xpService";
import {
  CEFRLevel,
  FlashcardCategory,
  LevelCode,
  MedalId,
  QuizAnswerReview,
  QuizCategory,
  RankName,
  UnlockedAchievement,
  UserLessonProgress,
  XpActivitySource,
} from "@/types";

export async function getUserProgressFromDb(
  userId: string
): Promise<UserLessonProgress> {
  const prisma = getPrisma();

  const [
    xpRows,
    unitRows,
    levelRows,
    lessonHistRows,
    vocabRows,
    fcHistRows,
    quizRows,
    achRows,
    rankRows,
    streak,
  ] = await Promise.all([
    prisma.xpTransactionRecord.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    }),
    prisma.lessonUnitProgressRecord.findMany({
      where: { userId },
    }),
    prisma.completedLevelRecord.findMany({
      where: { userId },
    }),
    prisma.lessonHistoryRecord.findMany({
      where: { userId },
      orderBy: { completedAt: "desc" },
      take: 30,
    }),
    prisma.userVocabularyRecord.findMany({
      where: { userId },
    }),
    prisma.flashcardHistoryRecord.findMany({
      where: { userId },
      orderBy: { completedAt: "desc" },
      take: 30,
    }),
    prisma.quizAttemptRecord.findMany({
      where: { userId },
      orderBy: { completedAt: "desc" },
      take: 30,
    }),
    prisma.unlockedAchievementRecord.findMany({
      where: { userId },
    }),
    prisma.rankHistoryRecord.findMany({
      where: { userId },
      orderBy: { changedAt: "desc" },
      take: 30,
    }),
    getUserStreakSummary(userId),
  ]);

  const xpTransactions = xpRows.map((r) => ({
    id: r.txId,
    source: r.source as XpActivitySource,
    amount: r.amount,
    label: r.label,
    createdAt: r.createdAt.toISOString(),
  }));

  const completedUnits: UserLessonProgress["completedUnits"] = {};
  for (const u of unitRows) {
    completedUnits[u.unitKey] = {
      unitKey: u.unitKey,
      levelCode: u.levelCode as LevelCode,
      topicSlug: u.topicSlug,
      completed: u.completed,
      bestScore: u.bestScore,
      lastScore: u.lastScore,
      attempts: u.attempts,
      lastCompletedAt: u.lastCompletedAt.toISOString(),
    };
  }

  const masteredFlashcardIds: string[] = [];
  const awardedFlashcardIds: string[] = [];
  const reviewFlashcardIds: string[] = [];
  for (const v of vocabRows) {
    if (v.status === "mastered") masteredFlashcardIds.push(v.cardId);
    if (v.status === "review") reviewFlashcardIds.push(v.cardId);
    if (v.awardedXp) awardedFlashcardIds.push(v.cardId);
  }

  const unlockedAchievements: Record<string, UnlockedAchievement> = {};
  for (const a of achRows) {
    unlockedAchievements[a.medalId] = {
      id: a.medalId as MedalId,
      title: a.title,
      bonusXp: a.bonusXp,
      unlockedAt: a.unlockedAt.toISOString(),
    };
  }

  return {
    totalXp: sumXpTransactions(xpTransactions),
    xpTransactions,
    awardedQuestionIds: [],
    completedUnits,
    completedLevels: levelRows.map((l) => l.levelCode as LevelCode),
    history: lessonHistRows.map((h) => ({
      id: h.id,
      unitKey: h.unitKey,
      levelCode: h.levelCode as LevelCode,
      topicSlug: h.topicSlug,
      topicTitle: h.topicTitle,
      score: h.score,
      correctCount: h.correctCount,
      totalQuestions: h.totalQuestions,
      xpEarned: h.xpEarned,
      unitBonusXp: h.unitBonusXp,
      levelBonusXp: h.levelBonusXp,
      completedAt: h.completedAt.toISOString(),
    })),
    masteredFlashcardIds,
    awardedFlashcardIds,
    reviewFlashcardIds,
    flashcardHistory: fcHistRows.map((f) => ({
      id: f.id,
      cardId: f.cardId,
      label: f.label,
      category: f.category as FlashcardCategory,
      levelCode: f.levelCode as CEFRLevel,
      xpEarned: f.xpEarned,
      completedAt: f.completedAt.toISOString(),
    })),
    quizHistory: quizRows.map((q) => ({
      id: q.id,
      attemptId: q.attemptId,
      levelCode: q.levelCode as LevelCode,
      category: q.category as QuizCategory | "All",
      score: q.score,
      correctCount: q.correctCount,
      wrongCount: q.wrongCount,
      totalQuestions: q.totalQuestions,
      xpEarned: q.xpEarned,
      durationSeconds: q.durationSeconds,
      completedAt: q.completedAt.toISOString(),
    })),
    recordedQuizAttemptIds: quizRows.map((q) => q.attemptId),
    unlockedAchievements,
    rankHistory: rankRows.map((r) => ({
      id: r.id,
      fromRank: r.fromRank as RankName,
      toRank: r.toRank as RankName,
      totalXp: r.totalXp,
      changedAt: r.changedAt.toISOString(),
    })),
    streak,
  };
}

async function syncDerivedGamificationToDb(
  userId: string,
  previousXp: number,
  working: UserLessonProgress,
  now: Date
) {
  const prisma = getPrisma();
  const evaluated = evaluateAndUnlockAchievements(working, now.toISOString());
  let finalProgress = evaluated.progress;

  const rankUp = detectRankUp(previousXp, finalProgress.totalXp, now.toISOString());
  if (rankUp) {
    finalProgress = {
      ...finalProgress,
      rankHistory: [rankUp, ...finalProgress.rankHistory].slice(0, 30),
    };
  }

  const currentRank = getRankForXp(finalProgress.totalXp);

  await prisma.$transaction(async (tx) => {
    for (const medal of evaluated.newlyUnlocked) {
      await tx.unlockedAchievementRecord.upsert({
        where: { userId_medalId: { userId, medalId: medal.id } },
        create: {
          userId,
          medalId: medal.id,
          title: medal.title,
          bonusXp: medal.bonusXp,
          unlockedAt: new Date(medal.unlockedAt),
        },
        update: {},
      });

      await tx.xpTransactionRecord.upsert({
        where: { userId_txId: { userId, txId: `achievement:${medal.id}` } },
        create: {
          userId,
          txId: `achievement:${medal.id}`,
          source: "achievement",
          amount: medal.bonusXp,
          label: `Medal Terbuka: ${medal.title}`,
          createdAt: now,
        },
        update: {},
      });
    }

    if (rankUp) {
      await tx.rankHistoryRecord.create({
        data: {
          userId,
          fromRank: rankUp.fromRank,
          toRank: rankUp.toRank,
          totalXp: rankUp.totalXp,
          changedAt: now,
        },
      });
    }

    await tx.userProgressSummary.upsert({
      where: { userId },
      create: {
        userId,
        totalXp: finalProgress.totalXp,
        rankLevel: currentRank.level,
        rankName: currentRank.name,
      },
      update: {
        totalXp: finalProgress.totalXp,
        rankLevel: currentRank.level,
        rankName: currentRank.name,
      },
    });
  });

  return {
    progress: finalProgress,
    newlyUnlocked: evaluated.newlyUnlocked,
    achievementBonusXp: evaluated.bonusXpGranted,
    rankUp,
  };
}

export interface ActivityMutationOptions {
  timeZone?: string | null;
  skipStreak?: boolean;
  now?: Date;
}

export async function recordLessonForUser(
  userId: string,
  levelSlug: string,
  topicSlug: string,
  correctCount: number,
  totalQuestions: number,
  options?: ActivityMutationOptions
) {
  const found = getLessonTopic(levelSlug, topicSlug);
  if (!found) {
    throw new Error("Lesson unit tidak ditemukan.");
  }

  const prisma = getPrisma();
  const current = await getUserProgressFromDb(userId);
  const previousXp = current.totalXp;
  const { level, topic } = found;
  const unitKey = getUnitKey(level.slug, topic.slug);
  const safeTotal = Math.max(1, totalQuestions);
  const safeCorrect = Math.max(0, Math.min(correctCount, safeTotal));
  const score = calculateScore(safeCorrect, safeTotal);
  const now = options?.now ?? new Date();

  const existingUnit = current.completedUnits[unitKey];
  const nextAttempts = existingUnit ? existingUnit.attempts + 1 : 1;
  const nextBestScore = existingUnit
    ? Math.max(existingUnit.bestScore, score)
    : score;

  let working: UserLessonProgress = {
    ...current,
    completedUnits: {
      ...current.completedUnits,
      [unitKey]: {
        unitKey,
        levelCode: level.code,
        topicSlug: topic.slug,
        completed: true,
        bestScore: nextBestScore,
        lastScore: score,
        attempts: nextAttempts,
        lastCompletedAt: now.toISOString(),
      },
    },
  };

  const unitTx = grantXpTransaction(working, {
    id: `lesson-unit:${unitKey}`,
    source: "lesson",
    amount: XP_UNIT_COMPLETION_BONUS,
    label: `Menyelesaikan Unit: ${topic.title} (${level.code})`,
    createdAt: now.toISOString(),
  });
  working = unitTx.progress;
  const unitXpEarned = unitTx.amount;

  const wasLevelCompleted = working.completedLevels.includes(level.code);
  const isNowLevelCompleted = isLevelCompleted(level, working);
  let levelBonusXp = 0;

  if (!wasLevelCompleted && isNowLevelCompleted) {
    const bonusAmount =
      level.code === "A2" ? XP_LEVEL_A2_BONUS : XP_LEVEL_A1_BONUS;
    const levelTx = grantXpTransaction(working, {
      id: `lesson-level:${level.code}`,
      source: "lesson",
      amount: bonusAmount,
      label: `Menyelesaikan Level ${level.code}`,
      createdAt: now.toISOString(),
    });
    working = levelTx.progress;
    levelBonusXp = levelTx.amount;
    working = {
      ...working,
      completedLevels: [...working.completedLevels, level.code],
    };
  }

  await prisma.$transaction(async (tx) => {
    await tx.lessonUnitProgressRecord.upsert({
      where: { userId_unitKey: { userId, unitKey } },
      create: {
        userId,
        unitKey,
        levelCode: level.code,
        topicSlug: topic.slug,
        completed: true,
        bestScore: nextBestScore,
        lastScore: score,
        attempts: nextAttempts,
        lastCompletedAt: now,
      },
      update: {
        completed: true,
        bestScore: nextBestScore,
        lastScore: score,
        attempts: nextAttempts,
        lastCompletedAt: now,
      },
    });

    if (unitTx.granted) {
      await tx.xpTransactionRecord.upsert({
        where: { userId_txId: { userId, txId: `lesson-unit:${unitKey}` } },
        create: {
          userId,
          txId: `lesson-unit:${unitKey}`,
          source: "lesson",
          amount: unitXpEarned,
          label: `Menyelesaikan Unit: ${topic.title} (${level.code})`,
          createdAt: now,
        },
        update: {},
      });
    }

    if (levelBonusXp > 0) {
      await tx.completedLevelRecord.upsert({
        where: { userId_levelCode: { userId, levelCode: level.code } },
        create: {
          userId,
          levelCode: level.code,
          completedAt: now,
        },
        update: {},
      });

      await tx.xpTransactionRecord.upsert({
        where: { userId_txId: { userId, txId: `lesson-level:${level.code}` } },
        create: {
          userId,
          txId: `lesson-level:${level.code}`,
          source: "lesson",
          amount: levelBonusXp,
          label: `Menyelesaikan Level ${level.code}`,
          createdAt: now,
        },
        update: {},
      });
    }

    await tx.lessonHistoryRecord.create({
      data: {
        userId,
        unitKey,
        levelCode: level.code,
        topicSlug: topic.slug,
        topicTitle: topic.title,
        score,
        correctCount: safeCorrect,
        totalQuestions: safeTotal,
        xpEarned: unitXpEarned + levelBonusXp,
        unitBonusXp: unitXpEarned,
        levelBonusXp,
        completedAt: now,
      },
    });

    if (!options?.skipStreak) {
      const updatedStreak = await recordDailyActivityInTx(tx, {
        userId,
        activityType: "lesson",
        now,
        timeZone: options?.timeZone,
      });
      working = { ...working, streak: updatedStreak };
    }
  });

  const finalized = await syncDerivedGamificationToDb(
    userId,
    previousXp,
    working,
    now
  );

  return {
    ...finalized,
    score,
    unitXpEarned,
    levelBonusXp,
  };
}

export async function recordFlashcardActionForUser(
  userId: string,
  cardId: string,
  action: "mastered" | "review",
  options?: ActivityMutationOptions
) {
  const card = getVocabularyById(cardId);
  if (!card) {
    throw new Error("Kosakata tidak ditemukan.");
  }

  const prisma = getPrisma();
  const current = await getUserProgressFromDb(userId);
  const previousXp = current.totalXp;
  const now = options?.now ?? new Date();

  if (action === "review") {
    await prisma.userVocabularyRecord.upsert({
      where: { userId_cardId: { userId, cardId } },
      create: {
        userId,
        cardId,
        status: "review",
        awardedXp: current.awardedFlashcardIds.includes(cardId),
      },
      update: {
        status: "review",
      },
    });
    const updated = await getUserProgressFromDb(userId);
    return {
      progress: updated,
      xpEarned: 0,
      achievementBonusXp: 0,
      newlyMastered: false,
      newlyUnlocked: [],
      rankUp: null,
    };
  }

  const alreadyMastered = current.masteredFlashcardIds.includes(cardId);
  const alreadyAwarded = current.awardedFlashcardIds.includes(cardId);
  const cardLabel = `${card.article ? `${card.article} ` : ""}${card.german}`;

  let working: UserLessonProgress = {
    ...current,
    masteredFlashcardIds: alreadyMastered
      ? current.masteredFlashcardIds
      : [...current.masteredFlashcardIds, cardId],
    awardedFlashcardIds: alreadyAwarded
      ? current.awardedFlashcardIds
      : [...current.awardedFlashcardIds, cardId],
    reviewFlashcardIds: current.reviewFlashcardIds.filter(
      (id) => id !== cardId
    ),
  };

  let xpEarned = 0;
  if (!alreadyAwarded) {
    const txRes = grantXpTransaction(working, {
      id: `flashcard:${cardId}`,
      source: "flashcard",
      amount: XP_PER_FLASHCARD_MASTERED,
      label: `Menguasai Kosakata: ${cardLabel}`,
      createdAt: now.toISOString(),
    });
    working = txRes.progress;
    xpEarned = txRes.amount;
  }

  await prisma.$transaction(async (tx) => {
    await tx.userVocabularyRecord.upsert({
      where: { userId_cardId: { userId, cardId } },
      create: {
        userId,
        cardId,
        status: "mastered",
        awardedXp: true,
      },
      update: {
        status: "mastered",
        awardedXp: true,
      },
    });

    if (xpEarned > 0) {
      await tx.xpTransactionRecord.upsert({
        where: { userId_txId: { userId, txId: `flashcard:${cardId}` } },
        create: {
          userId,
          txId: `flashcard:${cardId}`,
          source: "flashcard",
          amount: xpEarned,
          label: `Menguasai Kosakata: ${cardLabel}`,
          createdAt: now,
        },
        update: {},
      });
    }

    if (!alreadyMastered) {
      await tx.flashcardHistoryRecord.create({
        data: {
          userId,
          cardId,
          label: cardLabel,
          category: card.category,
          levelCode: card.level,
          xpEarned,
          completedAt: now,
        },
      });
    }

    if (!options?.skipStreak) {
      const updatedStreak = await recordDailyActivityInTx(tx, {
        userId,
        activityType: "flashcard",
        now,
        timeZone: options?.timeZone,
      });
      working = { ...working, streak: updatedStreak };
    }
  });

  const finalized = await syncDerivedGamificationToDb(
    userId,
    previousXp,
    working,
    now
  );

  return {
    ...finalized,
    xpEarned,
    newlyMastered: !alreadyMastered,
  };
}

export async function recordQuizAttemptForUser(
  userId: string,
  input: {
    attemptId: string;
    levelCode: LevelCode;
    category: QuizCategory | "All";
    reviews: QuizAnswerReview[];
    durationSeconds: number;
    completed: boolean;
  },
  options?: ActivityMutationOptions
) {
  const prisma = getPrisma();
  const current = await getUserProgressFromDb(userId);
  const previousXp = current.totalXp;
  const now = options?.now ?? new Date();

  if (current.recordedQuizAttemptIds.includes(input.attemptId)) {
    return {
      progress: current,
      alreadyRecorded: true,
      achievementBonusXp: 0,
      newlyUnlocked: [],
      rankUp: null,
    };
  }

  const totalQuestions = input.reviews.length;
  const correctCount = input.reviews.filter((r) => r.isCorrect).length;
  const wrongCount = totalQuestions - correctCount;
  const score = calculateScore(correctCount, totalQuestions);

  if (!input.completed || totalQuestions === 0) {
    return {
      progress: current,
      alreadyRecorded: false,
      achievementBonusXp: 0,
      newlyUnlocked: [],
      rankUp: null,
    };
  }

  let working = current;
  let xpEarned = 0;

  const completeTx = grantXpTransaction(working, {
    id: `quiz-complete:${input.attemptId}`,
    source: "quiz",
    amount: XP_QUIZ_COMPLETE,
    label: `Menyelesaikan Quiz ${input.levelCode} (${
      input.category === "All" ? "Semua Kategori" : input.category
    })`,
    createdAt: now.toISOString(),
  });
  working = completeTx.progress;
  xpEarned += completeTx.amount;

  let perfectAmount = 0;
  if (score === 100) {
    const perfectTx = grantXpTransaction(working, {
      id: `quiz-perfect:${input.attemptId}`,
      source: "quiz",
      amount: XP_QUIZ_PERFECT_BONUS,
      label: `Bonus Nilai 100 Quiz ${input.levelCode}`,
      createdAt: now.toISOString(),
    });
    working = perfectTx.progress;
    perfectAmount = perfectTx.amount;
    xpEarned += perfectAmount;
  }

  working = {
    ...working,
    recordedQuizAttemptIds: [...working.recordedQuizAttemptIds, input.attemptId],
    quizHistory: [
      {
        id: `quiz-${input.attemptId}`,
        attemptId: input.attemptId,
        levelCode: input.levelCode,
        category: input.category,
        score,
        correctCount,
        wrongCount,
        totalQuestions,
        xpEarned,
        durationSeconds: Math.max(0, Math.round(input.durationSeconds)),
        completedAt: now.toISOString(),
      },
      ...working.quizHistory,
    ],
  };

  await prisma.$transaction(async (tx) => {
    await tx.quizAttemptRecord.create({
      data: {
        userId,
        attemptId: input.attemptId,
        levelCode: input.levelCode,
        category: input.category,
        score,
        correctCount,
        wrongCount,
        totalQuestions,
        xpEarned,
        durationSeconds: Math.max(0, Math.round(input.durationSeconds)),
        completedAt: now,
      },
    });

    if (completeTx.granted) {
      await tx.xpTransactionRecord.upsert({
        where: {
          userId_txId: { userId, txId: `quiz-complete:${input.attemptId}` },
        },
        create: {
          userId,
          txId: `quiz-complete:${input.attemptId}`,
          source: "quiz",
          amount: XP_QUIZ_COMPLETE,
          label: `Menyelesaikan Quiz ${input.levelCode} (${
            input.category === "All" ? "Semua Kategori" : input.category
          })`,
          createdAt: now,
        },
        update: {},
      });
    }

    if (perfectAmount > 0) {
      await tx.xpTransactionRecord.upsert({
        where: {
          userId_txId: { userId, txId: `quiz-perfect:${input.attemptId}` },
        },
        create: {
          userId,
          txId: `quiz-perfect:${input.attemptId}`,
          source: "quiz",
          amount: perfectAmount,
          label: `Bonus Nilai 100 Quiz ${input.levelCode}`,
          createdAt: now,
        },
        update: {},
      });
    }

    if (!options?.skipStreak && correctCount > 0) {
      const updatedStreak = await recordDailyActivityInTx(tx, {
        userId,
        activityType: "quiz",
        now,
        timeZone: options?.timeZone,
      });
      working = { ...working, streak: updatedStreak };
    }
  });

  const finalized = await syncDerivedGamificationToDb(
    userId,
    previousXp,
    working,
    now
  );

  return {
    ...finalized,
    alreadyRecorded: false,
  };
}

export async function importLocalProgressForUser(
  userId: string,
  guestProgress: Partial<UserLessonProgress>
) {
  if (guestProgress.completedUnits) {
    for (const unit of Object.values(guestProgress.completedUnits)) {
      if (!unit?.completed || !unit.levelCode || !unit.topicSlug) continue;
      const lvlSlug = unit.levelCode.toLowerCase();
      const found = getLessonTopic(lvlSlug, unit.topicSlug);
      if (!found) continue;
      const totalQ = found.topic.questions.length || 6;
      const estCorrect = Math.round((unit.bestScore / 100) * totalQ);
      await recordLessonForUser(
        userId,
        lvlSlug,
        unit.topicSlug,
        estCorrect,
        totalQ,
        { skipStreak: true }
      );
    }
  }

  if (Array.isArray(guestProgress.masteredFlashcardIds)) {
    for (const cardId of guestProgress.masteredFlashcardIds) {
      if (getVocabularyById(cardId)) {
        await recordFlashcardActionForUser(userId, cardId, "mastered", {
          skipStreak: true,
        });
      }
    }
  }

  if (Array.isArray(guestProgress.reviewFlashcardIds)) {
    for (const cardId of guestProgress.reviewFlashcardIds) {
      if (
        getVocabularyById(cardId) &&
        !guestProgress.masteredFlashcardIds?.includes(cardId)
      ) {
        await recordFlashcardActionForUser(userId, cardId, "review", {
          skipStreak: true,
        });
      }
    }
  }

  if (Array.isArray(guestProgress.quizHistory)) {
    for (const quiz of guestProgress.quizHistory) {
      if (!quiz?.attemptId || !quiz.totalQuestions) continue;
      const dummyReviews: QuizAnswerReview[] = Array.from(
        { length: quiz.totalQuestions },
        (_, i) => ({
          questionId: `imported-${i}`,
          question: "Imported quiz question",
          category: quiz.category === "All" ? "Vocabulary" : quiz.category,
          userAnswer: "imported",
          correctAnswer: "imported",
          isCorrect: i < quiz.correctCount,
          explanation: "",
          pointsEarned: i < quiz.correctCount ? 10 : 0,
        })
      );
      await recordQuizAttemptForUser(
        userId,
        {
          attemptId: quiz.attemptId,
          levelCode: quiz.levelCode,
          category: quiz.category,
          reviews: dummyReviews,
          durationSeconds: quiz.durationSeconds ?? 0,
          completed: true,
        },
        { skipStreak: true }
      );
    }
  }

  return getUserProgressFromDb(userId);
}

export async function resetUserProgressInDb(userId: string) {
  const prisma = getPrisma();
  await prisma.$transaction([
    prisma.xpTransactionRecord.deleteMany({ where: { userId } }),
    prisma.lessonUnitProgressRecord.deleteMany({ where: { userId } }),
    prisma.completedLevelRecord.deleteMany({ where: { userId } }),
    prisma.lessonHistoryRecord.deleteMany({ where: { userId } }),
    prisma.userVocabularyRecord.deleteMany({ where: { userId } }),
    prisma.flashcardHistoryRecord.deleteMany({ where: { userId } }),
    prisma.quizAttemptRecord.deleteMany({ where: { userId } }),
    prisma.unlockedAchievementRecord.deleteMany({ where: { userId } }),
    prisma.rankHistoryRecord.deleteMany({ where: { userId } }),
    prisma.dailyActivityRecord.deleteMany({ where: { userId } }),
    prisma.userProgressSummary.upsert({
      where: { userId },
      create: {
        userId,
        totalXp: 0,
        rankLevel: 1,
        rankName: "Anfänger",
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: null,
      },
      update: {
        totalXp: 0,
        rankLevel: 1,
        rankName: "Anfänger",
        currentStreak: 0,
        longestStreak: 0,
        lastActivityDate: null,
      },
    }),
  ]);
  return getUserProgressFromDb(userId);
}

// Keep reference to lessonLevels used for level metadata lookup
void lessonLevels;
