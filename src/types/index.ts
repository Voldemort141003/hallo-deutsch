export interface Feature {
  id: string;
  title: string;
  description: string;
  href?: string;
  badge?: string;
}

export interface Level {
  code: string;
  title: string;
  description: string;
  topics: string[];
}

export type LevelCode = "A1" | "A2";
export type CEFRLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type LevelSlug = "a1" | "a2";

export type QuestionType =
  | "multiple-choice"
  | "fill-blank"
  | "translate"
  | "matching";

export interface MatchingPair {
  id: string;
  german: string;
  indonesian: string;
}

export interface LessonQuestion {
  id: string;
  type: QuestionType;
  question: string;
  prompt?: string;
  options?: string[];
  pairs?: MatchingPair[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanation: string;
  points: number;
}

export interface LessonVocabulary {
  german: string;
  indonesian: string;
  exampleGerman: string;
  exampleIndonesian: string;
  note?: string;
}

export interface LessonTopic {
  slug: string;
  title: string;
  description: string;
  grammarTip: string;
  vocabulary: LessonVocabulary[];
  questions: LessonQuestion[];
}

export interface LessonLevel {
  code: LevelCode;
  slug: LevelSlug;
  title: string;
  description: string;
  recommended: boolean;
  topics: LessonTopic[];
}

export interface UnitProgress {
  unitKey: string;
  levelCode: LevelCode;
  topicSlug: string;
  completed: boolean;
  bestScore: number;
  lastScore: number;
  attempts: number;
  lastCompletedAt: string;
}

export interface PracticeHistoryItem {
  id: string;
  unitKey: string;
  levelCode: LevelCode;
  topicSlug: string;
  topicTitle: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
  unitBonusXp: number;
  levelBonusXp: number;
  completedAt: string;
}

export type XpActivitySource = "lesson" | "flashcard" | "quiz" | "achievement";

export interface XpTransaction {
  id: string;
  source: XpActivitySource;
  amount: number;
  label: string;
  createdAt: string;
}

export type RankName =
  | "Anfänger"
  | "Lernender"
  | "Fortgeschritten"
  | "Experte"
  | "Deutschmeister";

export interface RankTier {
  level: number;
  name: RankName;
  minXp: number;
  tagline: string;
  imagePath: string;
}

export interface RankUpCelebration {
  id: string;
  fromRank: RankName;
  rank: RankTier;
  totalXp: number;
}

export interface RankStatus {
  currentRank: RankTier;
  nextRank: RankTier | null;
  totalXp: number;
  xpIntoCurrentTier: number;
  xpNeededForNext: number;
  progressPercent: number;
  isMaxRank: boolean;
}

export interface RankHistoryItem {
  id: string;
  fromRank: RankName;
  toRank: RankName;
  totalXp: number;
  changedAt: string;
}

export type MedalId =
  | "first-step"
  | "word-collector"
  | "quiz-master"
  | "a1-graduate"
  | "german-explorer";

export interface MedalDefinition {
  id: MedalId;
  title: string;
  requirementText: string;
  bonusXp: number;
  targetValue: number;
}

export interface UnlockedAchievement {
  id: MedalId;
  title: string;
  bonusXp: number;
  unlockedAt: string;
}

export interface UserLessonProgress {
  totalXp: number;
  xpTransactions: XpTransaction[];
  awardedQuestionIds: string[];
  completedUnits: Record<string, UnitProgress>;
  completedLevels: LevelCode[];
  history: PracticeHistoryItem[];
  masteredFlashcardIds: string[];
  awardedFlashcardIds: string[];
  reviewFlashcardIds: string[];
  flashcardHistory: FlashcardHistoryItem[];
  quizHistory: QuizHistoryItem[];
  recordedQuizAttemptIds: string[];
  unlockedAchievements: Record<string, UnlockedAchievement>;
  rankHistory: RankHistoryItem[];
  streak?: StreakSummary;
}

export type StreakActivityType = "lesson" | "flashcard" | "quiz";

export type StreakStatus =
  | "empty"
  | "completed_today"
  | "active_pending_today"
  | "broken";

export interface DailyActivityItem {
  id: string;
  activityDate: string; // YYYY-MM-DD (local timezone)
  activityType: StreakActivityType;
  timezone: string;
  createdAt: string;
}

export interface StreakCalendarDay {
  date: string; // YYYY-MM-DD
  dayLabel: string;
  dayNumber: string;
  completed: boolean;
  isToday: boolean;
  activityType?: StreakActivityType;
}

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string | null;
  todayActivityDone: boolean;
  todayDate: string;
  timezone: string;
  status: StreakStatus;
  recentActivities: DailyActivityItem[];
  weeklyCalendar: StreakCalendarDay[];
}

export interface FlashcardHistoryItem {
  id: string;
  cardId: string;
  label: string;
  category: FlashcardCategory;
  levelCode: CEFRLevel;
  xpEarned: number;
  completedAt: string;
}

export type ActivityType = "lesson" | "flashcard" | "quiz" | "achievement" | "rank";

export interface ActivityTimelineItem {
  id: string;
  type: ActivityType;
  title: string;
  subtitle: string;
  xpEarned: number;
  completedAt: string;
}

export interface AchievementItem {
  id: MedalId;
  title: string;
  description: string;
  bonusXp: number;
  unlocked: boolean;
  unlockedAt?: string;
  currentValue: number;
  targetValue: number;
}

export type RewardNotificationKind = "xp" | "achievement" | "rank";

export interface RewardNotificationItem {
  id: string;
  kind: RewardNotificationKind;
  title: string;
  subtitle?: string;
  xpAmount?: number;
}

export type QuizCategory =
  | "Vocabulary"
  | "Grammar"
  | "Translation"
  | "Reading";

export interface QuizQuestion {
  id: string;
  level: LevelCode;
  category: QuizCategory;
  passage?: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  points: number;
}

export interface QuizAnswerReview {
  questionId: string;
  question: string;
  category: QuizCategory;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
  pointsEarned: number;
}

export interface QuizHistoryItem {
  id: string;
  attemptId: string;
  levelCode: LevelCode;
  category: QuizCategory | "All";
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  xpEarned: number;
  durationSeconds: number;
  completedAt: string;
}

export type FlashcardCategory =
  | "Greetings"
  | "Numbers"
  | "Family"
  | "Food"
  | "Animals"
  | "Daily Activities"
  | "Travel"
  | "Work & Study"
  | "Society & Culture";

export type VocabularyCategory = FlashcardCategory;

export type GermanArticle = "der" | "die" | "das";

export interface VocabularyEntry {
  id: string;
  german: string;
  indonesian: string;
  article?: GermanArticle;
  plural?: string;
  wordType: string;
  level: CEFRLevel;
  category: VocabularyCategory;
  exampleGerman: string;
  exampleIndonesian: string;
  audioUrl?: string;
  source: string;
}

export type FlashcardItem = VocabularyEntry;

export interface PaginatedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface LevelProgressSummary {
  levelCode: LevelCode;
  totalUnits: number;
  completedUnitsCount: number;
  percentage: number;
  unlocked: boolean;
  completed: boolean;
}
