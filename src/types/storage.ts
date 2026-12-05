import type { TopicId } from './grammar';

export type KeyStatus = 'ready' | 'cooldown' | 'invalid';

export interface GroqKeyRecord {
  id: string;
  key: string;
  label: string;
  enabled: boolean;
  status: KeyStatus;
  cooldownUntil: number;
  requestsCount: number;
  lastUsedAt?: number;
  lastError?: string;
}

export interface TopicStats {
  attempts: number;
  correct: number;
  lastPracticedAt: number;
}

export interface ModeStats {
  attempts: number;
  errors: number;
}

export interface SessionHistoryEntry {
  id: string;
  finishedAt: number;
  title: string;
  total: number;
  correct: number;
  accuracy: number;
  topics: string[];
}

export interface StepMastery {
  bestAccuracy: number;
  attempts: number;
  perfectRuns: number;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  groqModel: string;
  customGroqModel: string;
  completedStepIds: string[];
  topicStats: Record<TopicId, TopicStats>;
  modeStats: Record<string, ModeStats>;
  sessionHistory: SessionHistoryEntry[];
  stepMastery: Record<string, StepMastery>;
  xp: number;
  lastKeyIndex: number;
  streakDays: number;
  bestStreakDays?: number;
  lastPracticeDate?: string;
}

export interface ErrorTagItem {
  tag: string;
  labelRu: string;
}

export interface AiEvaluationResult {
  status: 'perfect' | 'acceptable' | 'tense_error' | 'grammar_error';
  score: number;
  tenseFeedbackRu: string;
  grammarFeedbackRu: string;
  correctedUserVersion: string;
  nativeVersion: string;
  errorTags: ErrorTagItem[];
}

export interface FollowUpMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt: number;
}

export type JournalStatus = 'unreviewed' | 'reviewed_groq' | 'reviewed_manual';

export interface JournalEntry {
  id: string;
  createdAt: number;
  topics: TopicId[];
  sourceMode: 'free_writing' | 'micro_dialogue' | 'translation';
  promptContext?: string;
  userText: string;
  status: JournalStatus;
  aiFeedback?: AiEvaluationResult;
  manualNote?: string;
}

export interface SrsRecord {
  questionId: string;
  stage: number; // 0 = immediate, 1 = 1 day, 2 = 3 days, >=3 = mastered
  dueAt: number;
  wrongCount: number;
  lastReviewedAt: number;
}

export interface ErrorLogEntry {
  tag: string;
  labelRu: string;
  count: number;
  lastSeenAt: number;
  lastExample?: {
    userText: string;
    correctedText: string;
  };
}
