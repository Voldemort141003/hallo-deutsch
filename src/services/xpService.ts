import {
  UserLessonProgress,
  XpActivitySource,
  XpTransaction,
} from "@/types";

export interface GrantXpInput {
  id: string;
  source: XpActivitySource;
  amount: number;
  label: string;
  createdAt?: string;
}

export interface XpSourceTotals {
  totalXp: number;
  lessonsXp: number;
  flashcardsXp: number;
  quizXp: number;
  achievementXp: number;
}

export function hasXpTransaction(
  transactions: XpTransaction[],
  transactionId: string
): boolean {
  return transactions.some((tx) => tx.id === transactionId);
}

export function sumXpTransactions(transactions: XpTransaction[]): number {
  return transactions.reduce((sum, tx) => sum + tx.amount, 0);
}

export function getXpSourceTotals(
  progress: UserLessonProgress
): XpSourceTotals {
  let lessonsXp = 0;
  let flashcardsXp = 0;
  let quizXp = 0;
  let achievementXp = 0;

  for (const tx of progress.xpTransactions) {
    if (tx.source === "lesson") lessonsXp += tx.amount;
    else if (tx.source === "flashcard") flashcardsXp += tx.amount;
    else if (tx.source === "quiz") quizXp += tx.amount;
    else if (tx.source === "achievement") achievementXp += tx.amount;
  }

  const totalXp = lessonsXp + flashcardsXp + quizXp + achievementXp;

  return {
    totalXp,
    lessonsXp,
    flashcardsXp,
    quizXp,
    achievementXp,
  };
}

/**
 * Menambahkan transaksi XP ke state progres dengan jaminan idempoten (berbasis ID unik).
 * Jika transaksi dengan ID yang sama sudah ada atau amount <= 0, XP tidak ditambahkan.
 */
export function grantXpTransaction(
  progress: UserLessonProgress,
  input: GrantXpInput
): { progress: UserLessonProgress; granted: boolean; amount: number } {
  if (input.amount <= 0) {
    return { progress, granted: false, amount: 0 };
  }

  if (hasXpTransaction(progress.xpTransactions, input.id)) {
    return { progress, granted: false, amount: 0 };
  }

  const transaction: XpTransaction = {
    id: input.id,
    source: input.source,
    amount: input.amount,
    label: input.label,
    createdAt: input.createdAt ?? new Date().toISOString(),
  };

  const nextTransactions = [transaction, ...progress.xpTransactions];
  const nextTotalXp = sumXpTransactions(nextTransactions);

  return {
    progress: {
      ...progress,
      totalXp: nextTotalXp,
      xpTransactions: nextTransactions,
    },
    granted: true,
    amount: input.amount,
  };
}
