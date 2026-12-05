import type { AppSettings } from '../types/storage';

export interface RankInfo {
  level: number;
  title: string;
  minXp: number;
}

export const RANKS: RankInfo[] = [
  { level: 1, title: 'Passive Watcher', minXp: 0 },
  { level: 2, title: 'Subtitle Reader', minXp: 150 },
  { level: 3, title: 'Tense Calibrator', minXp: 400 },
  { level: 4, title: 'Active Speaker', minXp: 800 },
  { level: 5, title: 'Grammar Tactician', minXp: 1400 },
  { level: 6, title: 'B2 Exam Ready', minXp: 2300 },
  { level: 7, title: 'Native Instinct', minXp: 3500 },
];

export function getRankProgress(xp: number): {
  current: RankInfo;
  next: RankInfo | null;
  progressPct: number;
  xpToNext: number;
} {
  let current = RANKS[0];
  let next: RankInfo | null = RANKS[1];
  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] ?? null;
    }
  }
  if (!next) {
    return { current, next: null, progressPct: 100, xpToNext: 0 };
  }
  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  return {
    current,
    next,
    progressPct: Math.min(100, Math.max(0, Math.round((gained / span) * 100))),
    xpToNext: Math.max(0, next.minXp - xp),
  };
}

export type MasteryTier = 'none' | 'attempted' | 'silver' | 'gold' | 'perfect';

export function getMasteryTier(bestAccuracy?: number): MasteryTier {
  if (bestAccuracy === undefined) return 'none';
  if (bestAccuracy === 100) return 'perfect';
  if (bestAccuracy >= 90) return 'gold';
  if (bestAccuracy >= 75) return 'silver';
  return 'attempted';
}

export interface AchievementBadge {
  id: string;
  icon: string;
  title: string;
  description: string;
  unlocked: boolean;
}

export function computeBadges(settings: AppSettings): AchievementBadge[] {
  const masteryValues = Object.values(settings.stepMastery ?? {});
  const perfectStepsCount = masteryValues.filter((m) => m.bestAccuracy === 100).length;
  const block1Done =
    (settings.stepMastery?.step_1_1?.bestAccuracy ?? 0) === 100 &&
    (settings.stepMastery?.step_1_2?.bestAccuracy ?? 0) === 100 &&
    (settings.stepMastery?.step_1_3?.bestAccuracy ?? 0) === 100;

  return [
    {
      id: 'first_perfect',
      icon: '👑',
      title: 'Первый 100%',
      description: 'Пройти любой шаг на 100% без единой ошибки',
      unlocked: perfectStepsCount >= 1,
    },
    {
      id: 'block_1_master',
      icon: '⚡',
      title: 'Идеальный Блок 1',
      description: 'Закрыть все 3 шага Настоящего на 100%',
      unlocked: block1Done,
    },
    {
      id: 'three_perfects',
      icon: '🏆',
      title: 'Снайпер (3×100%)',
      description: 'Довести 3 разных шага до 100%',
      unlocked: perfectStepsCount >= 3,
    },
    {
      id: 'streak_3',
      icon: '🔥',
      title: 'В ритме (3+ дня)',
      description: 'Заниматься 3 дня подряд',
      unlocked: (settings.streakDays ?? 0) >= 3,
    },
    {
      id: 'xp_500',
      icon: '💎',
      title: '500 XP',
      description: 'Набрать 500 очков опыта за практику',
      unlocked: (settings.xp ?? 0) >= 500,
    },
  ];
}
