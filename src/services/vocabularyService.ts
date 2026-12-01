import {
  CEFR_LEVELS,
  VOCABULARY_CATEGORIES,
  vocabularyDataset,
} from "@/data/vocabulary";
import {
  CEFRLevel,
  PaginatedResult,
  VocabularyCategory,
  VocabularyEntry,
} from "@/types";

export { CEFR_LEVELS, VOCABULARY_CATEGORIES };

export function getAllVocabulary(): VocabularyEntry[] {
  return vocabularyDataset;
}

export function getVocabularyById(id: string): VocabularyEntry | undefined {
  return vocabularyDataset.find((entry) => entry.id === id);
}

export function getVocabularyByLevel(
  level: CEFRLevel | "ALL",
  entries: VocabularyEntry[] = vocabularyDataset
): VocabularyEntry[] {
  if (level === "ALL") return entries;
  return entries.filter((entry) => entry.level === level);
}

export function filterVocabularyByCategory(
  category: VocabularyCategory | "ALL",
  entries: VocabularyEntry[] = vocabularyDataset
): VocabularyEntry[] {
  if (category === "ALL") return entries;
  return entries.filter((entry) => entry.category === category);
}

export function searchVocabulary(
  query: string,
  entries: VocabularyEntry[] = vocabularyDataset
): VocabularyEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return entries;

  return entries.filter((entry) => {
    const withArticle = entry.article
      ? `${entry.article} ${entry.german}`.toLowerCase()
      : entry.german.toLowerCase();
    return (
      entry.german.toLowerCase().includes(q) ||
      withArticle.includes(q) ||
      entry.indonesian.toLowerCase().includes(q) ||
      (entry.plural?.toLowerCase().includes(q) ?? false)
    );
  });
}

export function excludeMasteredVocabulary(
  masteredIds: string[],
  entries: VocabularyEntry[] = vocabularyDataset
): VocabularyEntry[] {
  if (masteredIds.length === 0) return entries;
  const masteredSet = new Set(masteredIds);
  return entries.filter((entry) => !masteredSet.has(entry.id));
}

export interface RandomVocabularyOptions {
  count: number;
  level?: CEFRLevel | "ALL";
  category?: VocabularyCategory | "ALL";
  search?: string;
  excludeMasteredIds?: string[];
  entries?: VocabularyEntry[];
}

export function getRandomVocabulary(
  options: RandomVocabularyOptions
): VocabularyEntry[] {
  const {
    count,
    level = "ALL",
    category = "ALL",
    search = "",
    excludeMasteredIds = [],
    entries = vocabularyDataset,
  } = options;

  let pool = getVocabularyByLevel(level, entries);
  pool = filterVocabularyByCategory(category, pool);
  pool = searchVocabulary(search, pool);
  pool = excludeMasteredVocabulary(excludeMasteredIds, pool);

  const safeCount = Math.max(0, Math.min(count, pool.length));
  if (safeCount === 0) return [];

  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, safeCount);
}

export function paginateVocabulary(
  entries: VocabularyEntry[],
  page = 1,
  pageSize = 10
): PaginatedResult<VocabularyEntry> {
  const safePageSize = Math.max(1, pageSize);
  const totalItems = entries.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const start = (safePage - 1) * safePageSize;

  return {
    items: entries.slice(start, start + safePageSize),
    page: safePage,
    pageSize: safePageSize,
    totalItems,
    totalPages,
    hasNextPage: safePage < totalPages,
    hasPrevPage: safePage > 1,
  };
}

export interface QueryVocabularyOptions {
  level?: CEFRLevel | "ALL";
  category?: VocabularyCategory | "ALL";
  search?: string;
  excludeMasteredIds?: string[];
  onlyIds?: string[];
  page?: number;
  pageSize?: number;
}

export function queryVocabulary(
  options: QueryVocabularyOptions
): PaginatedResult<VocabularyEntry> {
  const {
    level = "ALL",
    category = "ALL",
    search = "",
    excludeMasteredIds = [],
    onlyIds,
    page = 1,
    pageSize = 10,
  } = options;

  let pool = vocabularyDataset;
  if (onlyIds) {
    const allowed = new Set(onlyIds);
    pool = pool.filter((entry) => allowed.has(entry.id));
  }
  pool = getVocabularyByLevel(level, pool);
  pool = filterVocabularyByCategory(category, pool);
  pool = searchVocabulary(search, pool);
  if (excludeMasteredIds.length > 0) {
    pool = excludeMasteredVocabulary(excludeMasteredIds, pool);
  }

  return paginateVocabulary(pool, page, pageSize);
}

export interface VocabularyStats {
  total: number;
  byLevel: Record<CEFRLevel, number>;
  byCategory: Record<VocabularyCategory, number>;
}

export function getVocabularyStats(): VocabularyStats {
  const byLevel: Record<CEFRLevel, number> = {
    A1: 0,
    A2: 0,
    B1: 0,
    B2: 0,
    C1: 0,
    C2: 0,
  };
  const byCategory: Record<VocabularyCategory, number> = {
    Greetings: 0,
    Numbers: 0,
    Family: 0,
    Food: 0,
    Animals: 0,
    "Daily Activities": 0,
    Travel: 0,
    "Work & Study": 0,
    "Society & Culture": 0,
  };

  for (const entry of vocabularyDataset) {
    byLevel[entry.level] += 1;
    byCategory[entry.category] += 1;
  }

  return {
    total: vocabularyDataset.length,
    byLevel,
    byCategory,
  };
}
