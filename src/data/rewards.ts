import type { AppSettings } from '../types/storage';
import { CURRICULUM_STEPS } from './curriculum';

export interface RankInfo {
  level: number;
  title: string;
  minXp: number;
}

export const RANKS: RankInfo[] = [
  { level: 1, title: 'Passive Watcher', minXp: 0 },
  { level: 2, title: 'Subtitle Reader', minXp: 250 },
  { level: 3, title: 'Tense Calibrator', minXp: 650 },
  { level: 4, title: 'Sentence Builder', minXp: 1200 },
  { level: 5, title: 'Active Responder', minXp: 2000 },
  { level: 6, title: 'Past & Present Pro', minXp: 3000 },
  { level: 7, title: 'Timeframe Tactician', minXp: 4300 },
  { level: 8, title: 'Perfect Aspect Hunter', minXp: 5800 },
  { level: 9, title: 'Aspect Strategist', minXp: 7600 },
  { level: 10, title: 'Future Architect', minXp: 9700 },
  { level: 11, title: 'Fluent Drafter', minXp: 12200 },
  { level: 12, title: 'B1 Solid Core', minXp: 15000 },
  { level: 13, title: 'Conditional Weaver', minXp: 18200 },
  { level: 14, title: 'Nuance Catcher', minXp: 21800 },
  { level: 15, title: 'B2 Upper Edge', minXp: 25800 },
  { level: 16, title: 'Grammar Commander', minXp: 30200 },
  { level: 17, title: 'Real-Time Speaker', minXp: 35000 },
  { level: 18, title: 'C1 Precisionist', minXp: 40000 },
  { level: 19, title: 'Near-Native Flow', minXp: 45000 },
  { level: 20, title: 'Native Instinct', minXp: 50000 },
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
  const mastery = settings.stepMastery ?? {};
  const masteryValues = Object.values(mastery);
  const perfectStepsCount = masteryValues.filter((m) => m.bestAccuracy === 100).length;
  const modeSum = Object.values(settings.modeStats ?? {}).reduce(
    (s, m) => s + m.attempts,
    0
  );
  const sessionTotal = (settings.sessionHistory ?? []).reduce(
    (s, h) => s + h.total,
    0
  );
  const totalAttempts = Math.max(modeSum, sessionTotal);
  const xp = settings.xp ?? 0;
  const streak = Math.max(settings.bestStreakDays ?? 0, settings.streakDays ?? 0);

  const isBlockPerfect = (blockId: string): boolean => {
    const steps = CURRICULUM_STEPS.filter((s) => s.blockId === blockId);
    return steps.length > 0 && steps.every((s) => mastery[s.id]?.bestAccuracy === 100);
  };

  return [
    {
      id: 'first_perfect',
      icon: '👑',
      title: 'Первый 100%',
      description: 'Пройти любой шаг на 100% без единой ошибки',
      unlocked: perfectStepsCount >= 1,
    },
    {
      id: 'three_perfects',
      icon: '🏆',
      title: 'Снайпер (3×100%)',
      description: 'Довести 3 разных шага до 100%',
      unlocked: perfectStepsCount >= 3,
    },
    {
      id: 'ten_perfects',
      icon: '🎯',
      title: 'Мастер (10×100%)',
      description: 'Довести 10 разных шагов до 100%',
      unlocked: perfectStepsCount >= 10,
    },
    {
      id: 'twenty_perfects',
      icon: '⚔️',
      title: 'Гроссмейстер (20×100%)',
      description: 'Довести 20 разных шагов до 100%',
      unlocked: perfectStepsCount >= 20,
    },
    {
      id: 'all_perfect',
      icon: '🌟',
      title: 'Абсолютный 100%',
      description: 'Закрыть на 100% весь 31 шаг лесенки',
      unlocked: perfectStepsCount >= CURRICULUM_STEPS.length,
    },
    {
      id: 'block_1_master',
      icon: '⚡',
      title: 'Идеальный Блок 1',
      description: 'Закрыть все шаги Настоящего на 100%',
      unlocked: isBlockPerfect('block_1'),
    },
    {
      id: 'block_2_master',
      icon: '⏳',
      title: 'Идеальный Блок 2',
      description: 'Закрыть все шаги Прошедшего на 100%',
      unlocked: isBlockPerfect('block_2'),
    },
    {
      id: 'block_3_master',
      icon: '🔗',
      title: 'Идеальный Блок 3',
      description: 'Закрыть все шаги Perfect на 100%',
      unlocked: isBlockPerfect('block_3'),
    },
    {
      id: 'block_4_master',
      icon: '🚀',
      title: 'Идеальный Блок 4',
      description: 'Закрыть все шаги Будущего на 100%',
      unlocked: isBlockPerfect('block_4'),
    },
    {
      id: 'block_5_master',
      icon: '🧩',
      title: 'Идеальный Блок 5',
      description: 'Закрыть весь Блок 5 (Продвинутый) на 100%',
      unlocked: isBlockPerfect('block_5'),
    },
    {
      id: 'block_6_master',
      icon: '🔀',
      title: 'Идеальный Блок 6',
      description: 'Закрыть все Conditionals на 100%',
      unlocked: isBlockPerfect('block_6'),
    },
    {
      id: 'block_7_master',
      icon: '🎙️',
      title: 'Идеальный Блок 7',
      description: 'Закрыть весь Блок 7 (Залог, герундий, модальные в прошлом и связки) на 100%',
      unlocked: isBlockPerfect('block_7'),
    },
    {
      id: 'streak_3',
      icon: '🔥',
      title: 'В ритме (3+ дня)',
      description: 'Заниматься 3 дня подряд',
      unlocked: streak >= 3,
    },
    {
      id: 'streak_7',
      icon: '☄️',
      title: 'Неделя огня (7+ дней)',
      description: 'Заниматься 7 дней подряд',
      unlocked: streak >= 7,
    },
    {
      id: 'streak_14',
      icon: '🌋',
      title: 'Привычка (14+ дней)',
      description: 'Заниматься 14 дней подряд',
      unlocked: streak >= 14,
    },
    {
      id: 'xp_500',
      icon: '💎',
      title: '500 XP',
      description: 'Набрать 500 очков опыта',
      unlocked: xp >= 500,
    },
    {
      id: 'xp_2500',
      icon: '💠',
      title: '2 500 XP',
      description: 'Набрать 2 500 очков опыта',
      unlocked: xp >= 2500,
    },
    {
      id: 'xp_10000',
      icon: '🔱',
      title: '10 000 XP',
      description: 'Набрать 10 000 очков опыта',
      unlocked: xp >= 10000,
    },
    {
      id: 'xp_25000',
      icon: '👑',
      title: '25 000 XP',
      description: 'Набрать 25 000 очков опыта',
      unlocked: xp >= 25000,
    },
    {
      id: 'marathon_500',
      icon: '🏃',
      title: 'Марафонец (500+ ответов)',
      description: 'Ответить минимум на 500 заданий',
      unlocked: totalAttempts >= 500,
    },
  ];
}
