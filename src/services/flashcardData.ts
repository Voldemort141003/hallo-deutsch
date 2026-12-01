import {
  VOCABULARY_CATEGORIES,
  vocabularyDataset,
} from "@/data/vocabulary";
import { FlashcardCategory, FlashcardItem } from "@/types";

export const flashcardCategories: FlashcardCategory[] = VOCABULARY_CATEGORIES;

export const flashcards: FlashcardItem[] = vocabularyDataset;
