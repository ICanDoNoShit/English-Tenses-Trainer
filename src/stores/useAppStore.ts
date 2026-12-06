import { create } from 'zustand';
import { getAllErrorLogs, getAllJournalEntries, getAllQuestions } from '../services/db';
import {
  loadGroqKeys,
  loadSettings,
  saveGroqKeys,
  saveSettings,
} from '../services/settingsService';
import { getDueSrsQuestionIds } from '../services/srsService';
import type { TopicId } from '../types/grammar';
import type { StoredQuestion } from '../types/questions';
import type { AppSettings, GroqKeyRecord, SessionHistoryEntry } from '../types/storage';

export type AppTab =
  | 'ladder'
  | 'practice'
  | 'articles'
  | 'chat'
  | 'writing'
  | 'reference'
  | 'mistakes'
  | 'generator'
  | 'settings';

export type LessonPhase = 'theory' | 'practice' | 'summary';

export interface SessionReward {
  earnedXp: number;
  isNewRecord: boolean;
  isFirstPerfect: boolean;
}

export interface PracticeSession {
  runId: string;
  summaryRecorded?: boolean;
  title: string;
  topics: TopicId[];
  questions: StoredQuestion[];
  currentIndex: number;
  blindMode: boolean;
  stepId?: string;
  isGuidedLesson?: boolean;
  lessonPhase?: LessonPhase;
  correctCount: number;
  answeredCount: number;
  blitzMode?: boolean;
  infiniteMode?: boolean;
  comboStreak?: number;
  prevComboStreak?: number;
  bestCombo?: number;
  infiniteEarnedXp?: number;
  lastSessionReward?: SessionReward;
}

type StartSessionInput = Omit<
  PracticeSession,
  | 'runId'
  | 'summaryRecorded'
  | 'currentIndex'
  | 'correctCount'
  | 'answeredCount'
  | 'comboStreak'
  | 'prevComboStreak'
  | 'bestCombo'
  | 'infiniteEarnedXp'
  | 'lastSessionReward'
>;

interface AppState {
  activeTab: AppTab;
  settings: AppSettings;
  groqKeys: GroqKeyRecord[];
  questionsCount: number;
  dueSrsCount: number;
  unreviewedJournalCount: number;
  errorPatternsCount: number;
  session: PracticeSession | null;
  cheatSheetOpen: boolean;

  initApp: () => Promise<void>;
  refreshCounts: () => Promise<void>;
  setActiveTab: (tab: AppTab) => void;
  toggleTheme: () => void;
  updateSettings: (patch: Partial<AppSettings>) => void;
  setGroqKeys: (keys: GroqKeyRecord[]) => void;
  toggleStepCompleted: (stepId: string) => void;
  completeStep: (stepId: string) => void;
  resetStepMastery: (stepId: string) => void;
  recordTopicAttempt: (topics: TopicId[], isCorrect: boolean, mode?: string) => void;
  startSession: (session: StartSessionInput) => void;
  setLessonPhase: (phase: LessonPhase) => void;
  recordSessionAnswer: (isCorrect: boolean) => void;
  overrideAnswerToCorrect: (topics: string[], mode?: string) => void;
  toggleBlitzMode: () => void;
  addXp: (amount: number) => void;
  recordCompletedSession: (entry: SessionHistoryEntry, stepId?: string) => void;
  replaySession: () => void;
  nextQuestion: () => void;
  removeQuestionFromSession: (questionId: string) => void;
  finishInfiniteSession: () => void;
  endSession: () => void;
  setCheatSheetOpen: (open: boolean) => void;
}

function getLocalDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function createRunId(): string {
  return `run_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function applyThemeToDom(theme: 'dark' | 'light') {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export const useAppStore = create<AppState>((set, get) => ({
  activeTab: 'ladder',
  settings: loadSettings(),
  groqKeys: loadGroqKeys(),
  questionsCount: 0,
  dueSrsCount: 0,
  unreviewedJournalCount: 0,
  errorPatternsCount: 0,
  session: null,
  cheatSheetOpen: false,

  initApp: async () => {
    const settings = loadSettings();
    applyThemeToDom(settings.theme);
    const groqKeys = loadGroqKeys();
    set({ settings, groqKeys });
    await get().refreshCounts();
  },

  refreshCounts: async () => {
    const [questions, dueIds, journal, errorLogs] = await Promise.all([
      getAllQuestions(),
      getDueSrsQuestionIds(),
      getAllJournalEntries(),
      getAllErrorLogs(),
    ]);
    set({
      questionsCount: questions.length,
      dueSrsCount: dueIds.length,
      unreviewedJournalCount: journal.filter((j) => j.status === 'unreviewed').length,
      errorPatternsCount: errorLogs.length,
    });
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  toggleTheme: () => {
    const current = get().settings;
    const nextTheme: 'dark' | 'light' = current.theme === 'dark' ? 'light' : 'dark';
    const next = { ...current, theme: nextTheme };
    saveSettings(next);
    applyThemeToDom(nextTheme);
    set({ settings: next });
  },

  updateSettings: (patch) => {
    const next = { ...get().settings, ...patch };
    saveSettings(next);
    if (patch.theme) {
      applyThemeToDom(patch.theme);
    }
    set({ settings: next });
  },

  setGroqKeys: (keys) => {
    saveGroqKeys(keys);
    set({ groqKeys: keys });
  },

  toggleStepCompleted: (stepId) => {
    const current = get().settings;
    const exists = current.completedStepIds.includes(stepId);
    const completedStepIds = exists
      ? current.completedStepIds.filter((id) => id !== stepId)
      : [...current.completedStepIds, stepId];
    const next = { ...current, completedStepIds };
    saveSettings(next);
    set({ settings: next });
  },

  completeStep: (stepId) => {
    const current = get().settings;
    if (current.completedStepIds.includes(stepId)) return;
    const next = {
      ...current,
      completedStepIds: [...current.completedStepIds, stepId],
    };
    saveSettings(next);
    set({ settings: next });
  },

  resetStepMastery: (stepId) => {
    const current = get().settings;
    const nextMastery = { ...(current.stepMastery ?? {}) };
    delete nextMastery[stepId];
    const next: AppSettings = {
      ...current,
      stepMastery: nextMastery,
      completedStepIds: current.completedStepIds.filter((id) => id !== stepId),
    };
    saveSettings(next);
    set({ settings: next });
  },

  recordTopicAttempt: (topics, isCorrect, mode) => {
    const current = get().settings;
    const today = getLocalDateKey();
    const updatedStats = { ...current.topicStats };
    for (const t of topics) {
      const prev = updatedStats[t] ?? { attempts: 0, correct: 0, lastPracticedAt: 0 };
      updatedStats[t] = {
        attempts: prev.attempts + 1,
        correct: prev.correct + (isCorrect ? 1 : 0),
        lastPracticedAt: Date.now(),
      };
    }

    const updatedModes = { ...(current.modeStats ?? {}) };
    if (mode) {
      const prevMode = updatedModes[mode] ?? { attempts: 0, errors: 0 };
      updatedModes[mode] = {
        attempts: prevMode.attempts + 1,
        errors: prevMode.errors + (isCorrect ? 0 : 1),
      };
    }

    const prevBestStreak = Math.max(current.bestStreakDays ?? 0, current.streakDays ?? 0);
    let streakDays = current.streakDays;
    if (current.lastPracticeDate !== today) {
      const yesterdayDate = new Date();
      yesterdayDate.setDate(yesterdayDate.getDate() - 1);
      const yesterday = getLocalDateKey(yesterdayDate);
      streakDays = current.lastPracticeDate === yesterday ? streakDays + 1 : 1;
    }

    const next: AppSettings = {
      ...current,
      topicStats: updatedStats,
      modeStats: updatedModes,
      streakDays,
      bestStreakDays: Math.max(prevBestStreak, streakDays),
      lastPracticeDate: today,
    };
    saveSettings(next);
    set({ settings: next });
  },

  startSession: (session) => {
    set({
      session: {
        ...session,
        runId: createRunId(),
        summaryRecorded: false,
        currentIndex: 0,
        correctCount: 0,
        answeredCount: 0,
        comboStreak: 0,
        prevComboStreak: undefined,
        bestCombo: 0,
        infiniteEarnedXp: 0,
        lessonPhase: session.lessonPhase ?? (session.isGuidedLesson ? 'theory' : 'practice'),
      },
      activeTab: 'practice',
    });
  },

  setLessonPhase: (phase) => {
    const s = get().session;
    if (!s) return;
    set({ session: { ...s, lessonPhase: phase } });
  },

  recordSessionAnswer: (isCorrect) => {
    const s = get().session;
    if (!s) return;
    if (s.infiniteMode) {
      const nextCombo = isCorrect ? (s.comboStreak ?? 0) + 1 : 0;
      const nextBestCombo = Math.max(s.bestCombo ?? 0, nextCombo);
      const deltaXp = isCorrect ? 10 + (nextCombo % 5 === 0 ? 15 : 0) : 0;
      if (deltaXp > 0) {
        const current = get().settings;
        const nextSettings: AppSettings = { ...current, xp: (current.xp ?? 0) + deltaXp };
        saveSettings(nextSettings);
        set({ settings: nextSettings });
      }
      set({
        session: {
          ...s,
          answeredCount: s.answeredCount + 1,
          correctCount: s.correctCount + (isCorrect ? 1 : 0),
          comboStreak: nextCombo,
          prevComboStreak: isCorrect ? undefined : (s.comboStreak ?? 0),
          bestCombo: nextBestCombo,
          infiniteEarnedXp: (s.infiniteEarnedXp ?? 0) + deltaXp,
        },
      });
      return;
    }
    set({
      session: {
        ...s,
        answeredCount: s.answeredCount + 1,
        correctCount: s.correctCount + (isCorrect ? 1 : 0),
      },
    });
  },

  overrideAnswerToCorrect: (topics, mode) => {
    const s = get().session;
    let deltaXp = 0;
    if (s) {
      if (s.infiniteMode) {
        const nextCombo = (s.prevComboStreak ?? s.comboStreak ?? 0) + 1;
        const nextBestCombo = Math.max(s.bestCombo ?? 0, nextCombo);
        deltaXp = 10 + (nextCombo % 5 === 0 ? 15 : 0);
        set({
          session: {
            ...s,
            correctCount: Math.min(s.answeredCount, s.correctCount + 1),
            comboStreak: nextCombo,
            prevComboStreak: undefined,
            bestCombo: nextBestCombo,
            infiniteEarnedXp: (s.infiniteEarnedXp ?? 0) + deltaXp,
          },
        });
      } else {
        set({
          session: {
            ...s,
            correctCount: Math.min(s.answeredCount, s.correctCount + 1),
          },
        });
      }
    }
    const current = get().settings;
    const updatedStats = { ...current.topicStats };
    for (const t of topics) {
      const prev = updatedStats[t];
      if (prev) {
        updatedStats[t] = {
          ...prev,
          correct: Math.min(prev.attempts, prev.correct + 1),
        };
      }
    }
    const updatedModes = { ...(current.modeStats ?? {}) };
    if (mode && updatedModes[mode]) {
      updatedModes[mode] = {
        ...updatedModes[mode],
        errors: Math.max(0, updatedModes[mode].errors - 1),
      };
    }
    const next: AppSettings = {
      ...current,
      topicStats: updatedStats,
      modeStats: updatedModes,
      xp: (current.xp ?? 0) + deltaXp,
    };
    saveSettings(next);
    set({ settings: next });
  },

  toggleBlitzMode: () => {
    const s = get().session;
    if (!s) return;
    set({ session: { ...s, blitzMode: !s.blitzMode } });
  },

  addXp: (amount) => {
    if (amount <= 0) return;
    const current = get().settings;
    const next: AppSettings = { ...current, xp: (current.xp ?? 0) + amount };
    saveSettings(next);
    set({ settings: next });
  },

  recordCompletedSession: (entry, stepId) => {
    const current = get().settings;
    const activeSession = get().session;
    if (activeSession?.summaryRecorded) return;
    const history = [...(current.sessionHistory ?? []), entry].slice(-30);

    if (activeSession?.infiniteMode) {
      const earnedXp = activeSession.infiniteEarnedXp ?? 0;
      const next: AppSettings = {
        ...current,
        sessionHistory: history,
      };
      saveSettings(next);
      set({
        settings: next,
        session: {
          ...activeSession,
          summaryRecorded: true,
          lastSessionReward: { earnedXp, isNewRecord: false, isFirstPerfect: false },
        },
      });
      return;
    }

    let earnedXp = entry.correct * 10 + (entry.total > 0 ? 30 : 0);
    let isNewRecord = false;
    let isFirstPerfect = false;

    const updatedMastery = { ...(current.stepMastery ?? {}) };
    let updatedCompleted = current.completedStepIds;

    if (stepId) {
      const prev = updatedMastery[stepId] ?? { bestAccuracy: 0, attempts: 0, perfectRuns: 0 };
      isNewRecord = entry.accuracy > prev.bestAccuracy;
      const isPerfect = entry.accuracy === 100 && entry.total > 0;
      if (isPerfect) {
        if (prev.perfectRuns === 0) {
          isFirstPerfect = true;
          earnedXp += 75;
        } else {
          earnedXp += 25;
        }
      }
      updatedMastery[stepId] = {
        bestAccuracy: Math.max(prev.bestAccuracy, entry.accuracy),
        attempts: prev.attempts + 1,
        perfectRuns: prev.perfectRuns + (isPerfect ? 1 : 0),
      };

      if (entry.accuracy >= 75 && !updatedCompleted.includes(stepId)) {
        updatedCompleted = [...updatedCompleted, stepId];
      }
    } else if (entry.accuracy === 100 && entry.total > 0) {
      earnedXp += 35;
    }

    const next: AppSettings = {
      ...current,
      sessionHistory: history,
      stepMastery: updatedMastery,
      completedStepIds: updatedCompleted,
      xp: (current.xp ?? 0) + earnedXp,
    };
    saveSettings(next);
    set({
      settings: next,
      session: activeSession
        ? {
            ...activeSession,
            summaryRecorded: true,
            lastSessionReward: { earnedXp, isNewRecord, isFirstPerfect },
          }
        : null,
    });
  },

  replaySession: () => {
    const s = get().session;
    if (!s) return;
    set({
      session: {
        ...s,
        runId: createRunId(),
        summaryRecorded: false,
        questions: [...s.questions].sort(() => Math.random() - 0.5),
        currentIndex: 0,
        correctCount: 0,
        answeredCount: 0,
        comboStreak: 0,
        prevComboStreak: undefined,
        bestCombo: 0,
        infiniteEarnedXp: 0,
        lessonPhase: 'practice',
        lastSessionReward: undefined,
      },
    });
  },

  nextQuestion: () => {
    const s = get().session;
    if (!s) return;
    if (s.infiniteMode) {
      if (s.currentIndex + 1 >= s.questions.length) {
        const shuffled = [...s.questions].sort(() => Math.random() - 0.5);
        if (shuffled.length > 1 && shuffled[0].id === s.questions[s.currentIndex]?.id) {
          [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
        }
        set({
          session: {
            ...s,
            runId: createRunId(),
            questions: shuffled,
            currentIndex: 0,
          },
        });
      } else {
        set({ session: { ...s, currentIndex: s.currentIndex + 1 } });
      }
      return;
    }
    if (s.currentIndex + 1 >= s.questions.length) {
      set({
        session: {
          ...s,
          currentIndex: s.questions.length,
          lessonPhase: 'summary',
        },
      });
    } else {
      set({ session: { ...s, currentIndex: s.currentIndex + 1 } });
    }
  },

  removeQuestionFromSession: (questionId) => {
    const s = get().session;
    if (!s) return;
    const removedIdx = s.questions.findIndex((q) => q.id === questionId);
    const nextQuestions = s.questions.filter((q) => q.id !== questionId);

    if (nextQuestions.length === 0) {
      if (s.answeredCount === 0) {
        get().endSession();
      } else {
        set({
          session: {
            ...s,
            questions: [],
            currentIndex: 0,
            lessonPhase: 'summary',
          },
        });
      }
      return;
    }

    const shiftedIndex =
      removedIdx !== -1 && removedIdx < s.currentIndex ? s.currentIndex - 1 : s.currentIndex;

    if (s.infiniteMode && shiftedIndex >= nextQuestions.length) {
      set({
        session: {
          ...s,
          runId: createRunId(),
          questions: nextQuestions,
          currentIndex: 0,
        },
      });
      return;
    }

    if (!s.infiniteMode && shiftedIndex >= nextQuestions.length) {
      set({
        session: {
          ...s,
          questions: nextQuestions,
          currentIndex: nextQuestions.length,
          lessonPhase: 'summary',
        },
      });
      return;
    }

    set({
      session: {
        ...s,
        questions: nextQuestions,
        currentIndex: shiftedIndex,
      },
    });
  },

  finishInfiniteSession: () => {
    const s = get().session;
    if (!s) return;
    if (s.answeredCount === 0) {
      get().endSession();
      return;
    }
    set({
      session: {
        ...s,
        currentIndex: s.questions.length,
        lessonPhase: 'summary',
      },
    });
  },

  endSession: () => set({ session: null, activeTab: 'ladder' }),

  setCheatSheetOpen: (open) => set({ cheatSheetOpen: open }),
}));
