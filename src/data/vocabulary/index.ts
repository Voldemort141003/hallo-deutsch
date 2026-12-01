import coreA1A2 from "@/data/vocabulary/core-a1-a2.json";
import extendedB1C2 from "@/data/vocabulary/extended-b1-c2.json";
import { CEFRLevel, VocabularyCategory, VocabularyEntry } from "@/types";

export const CEFR_LEVELS: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export const VOCABULARY_CATEGORIES: VocabularyCategory[] = [
  "Greetings",
  "Numbers",
  "Family",
  "Food",
  "Animals",
  "Daily Activities",
  "Travel",
  "Work & Study",
  "Society & Culture",
];

/**
 * Menghapus duplikasi ID maupun duplikasi kata (level + article + german)
 * agar penggabungan dataset baru tetap aman dan bersih.
 */
export function deduplicateVocabulary(
  entries: VocabularyEntry[]
): VocabularyEntry[] {
  const seenIds = new Set<string>();
  const seenWords = new Set<string>();
  const unique: VocabularyEntry[] = [];

  for (const entry of entries) {
    const normalizedId = entry.id.trim();
    const wordKey = `${entry.level}:${entry.article ?? ""}:${entry.german
      .trim()
      .toLowerCase()}`;

    if (!normalizedId || seenIds.has(normalizedId) || seenWords.has(wordKey)) {
      continue;
    }

    seenIds.add(normalizedId);
    seenWords.add(wordKey);
    unique.push(entry);
  }

  return unique;
}

const rawDataset: VocabularyEntry[] = [
  ...(coreA1A2 as VocabularyEntry[]),
  ...(extendedB1C2 as VocabularyEntry[]),
];

export const vocabularyDataset: VocabularyEntry[] =
  deduplicateVocabulary(rawDataset);
