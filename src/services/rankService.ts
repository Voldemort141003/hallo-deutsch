import { RankHistoryItem, RankName, RankStatus, RankTier } from "@/types";

export const RANK_TIERS: RankTier[] = [
  {
    level: 1,
    name: "Anfänger",
    minXp: 0,
    tagline: "Langkah pertama mengenal bahasa Jerman.",
    imagePath: "/images/ranks/rank-anfaenger.png",
  },
  {
    level: 2,
    name: "Lernender",
    minXp: 200,
    tagline: "Konsisten membangun kosakata dan tata bahasa dasar.",
    imagePath: "/images/ranks/rank-lernender.png",
  },
  {
    level: 3,
    name: "Fortgeschritten",
    minXp: 500,
    tagline: "Siap berkomunikasi dalam berbagai situasi sehari-hari.",
    imagePath: "/images/ranks/rank-fortgeschritten.png",
  },
  {
    level: 4,
    name: "Experte",
    minXp: 1000,
    tagline: "Menguasai materi A1 hingga A2 dengan sangat baik.",
    imagePath: "/images/ranks/rank-experte.png",
  },
  {
    level: 5,
    name: "Deutschmeister",
    minXp: 2000,
    tagline: "Peringkat tertinggi di Hallo Deutsch.",
    imagePath: "/images/ranks/rank-deutschmeister.png",
  },
];

export const RANK_GLOW_CLASSES: Record<RankName, string> = {
  Anfänger: "drop-shadow-[0_0_14px_rgba(180,83,9,0.55)]",
  Lernender: "drop-shadow-[0_0_16px_rgba(59,130,246,0.6)]",
  Fortgeschritten: "drop-shadow-[0_0_18px_rgba(234,179,8,0.65)]",
  Experte: "drop-shadow-[0_0_20px_rgba(168,85,247,0.65)]",
  Deutschmeister: "drop-shadow-[0_0_24px_rgba(255,206,0,0.75)]",
};

export function getRankForXp(totalXp: number): RankTier {
  const safeXp = Math.max(0, totalXp);
  let matched = RANK_TIERS[0];

  for (const tier of RANK_TIERS) {
    if (safeXp >= tier.minXp) {
      matched = tier;
    }
  }

  return matched;
}

export function getRankStatus(totalXp: number): RankStatus {
  const safeXp = Math.max(0, totalXp);
  const currentRank = getRankForXp(safeXp);
  const currentIdx = RANK_TIERS.findIndex((t) => t.level === currentRank.level);
  const nextRank =
    currentIdx >= 0 && currentIdx < RANK_TIERS.length - 1
      ? RANK_TIERS[currentIdx + 1]
      : null;

  if (!nextRank) {
    return {
      currentRank,
      nextRank: null,
      totalXp: safeXp,
      xpIntoCurrentTier: safeXp - currentRank.minXp,
      xpNeededForNext: 0,
      progressPercent: 100,
      isMaxRank: true,
    };
  }

  const tierSpan = Math.max(1, nextRank.minXp - currentRank.minXp);
  const xpIntoCurrentTier = Math.max(0, safeXp - currentRank.minXp);
  const xpNeededForNext = Math.max(0, nextRank.minXp - safeXp);
  const progressPercent = Math.min(
    100,
    Math.round((xpIntoCurrentTier / tierSpan) * 100)
  );

  return {
    currentRank,
    nextRank,
    totalXp: safeXp,
    xpIntoCurrentTier,
    xpNeededForNext,
    progressPercent,
    isMaxRank: false,
  };
}

export function detectRankUp(
  previousXp: number,
  nextXp: number,
  changedAt?: string
): RankHistoryItem | null {
  const prevRank = getRankForXp(previousXp);
  const nextRank = getRankForXp(nextXp);

  if (nextRank.level <= prevRank.level) {
    return null;
  }

  const timestamp = changedAt ?? new Date().toISOString();
  return {
    id: `rank-${prevRank.level}-to-${nextRank.level}-${Date.now()}`,
    fromRank: prevRank.name,
    toRank: nextRank.name,
    totalXp: nextXp,
    changedAt: timestamp,
  };
}
