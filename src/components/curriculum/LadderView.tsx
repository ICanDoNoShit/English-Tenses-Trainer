import {
  BookOpen,
  CheckCircle2,
  Circle,
  Flame,
  Infinity as InfinityIcon,
  Play,
  RotateCcw,
  SlidersHorizontal,
  X,
  Zap,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  ALL_TOPIC_IDS,
  CURRICULUM_BLOCKS,
  CURRICULUM_STEPS,
  TOPIC_CATALOG,
} from '../../data/curriculum';
import { computeBadges, getMasteryTier, getRankProgress } from '../../data/rewards';
import { TOPIC_THEORY } from '../../data/theoryGuides';
import { getAllQuestions } from '../../services/db';
import { loadSeenQuestionIds } from '../../services/settingsService';
import { getDueSrsQuestionIds } from '../../services/srsService';
import { useAppStore } from '../../stores/useAppStore';
import type { CurriculumStep } from '../../types/grammar';
import type { QuestionType, StoredQuestion } from '../../types/questions';
import { pickBalancedLesson } from '../../utils/sessionPicker';
import { TopicTheoryCard } from '../reference/TopicTheoryCard';

const ACTIVE_TYPES_DEFAULT: QuestionType[] = [
  'translation',
  'micro_dialogue',
  'rewriting',
  'cloze',
  'mc',
];

const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mc: 'Тест MC',
  cloze: 'Пропуски',
  rewriting: 'Перефразирование',
  translation: 'Перевод',
  micro_dialogue: 'Микро-диалог',
};

function pluralTopics(n: number): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${n} тем`;
  if (mod10 === 1) return `${n} тема`;
  if (mod10 >= 2 && mod10 <= 4) return `${n} темы`;
  return `${n} тем`;
}

function prioritizeActiveMix(questions: StoredQuestion[], limit = 10): StoredQuestion[] {
  const buckets = new Map<QuestionType, StoredQuestion[]>();
  for (const t of ACTIVE_TYPES_DEFAULT) {
    buckets.set(t, []);
  }
  const shuffled = [...questions].sort(() => Math.random() - 0.5);
  for (const q of shuffled) {
    const bucket = buckets.get(q.type);
    if (bucket) {
      bucket.push(q);
    }
  }

  const result: StoredQuestion[] = [];
  const types = ACTIVE_TYPES_DEFAULT;
  while (result.length < limit) {
    let addedInRound = false;
    for (const t of types) {
      if (result.length >= limit) break;
      const bucket = buckets.get(t);
      if (bucket && bucket.length > 0) {
        result.push(bucket.shift()!);
        addedInRound = true;
      }
    }
    if (!addedInRound) break;
  }
  return result;
}

export function LadderView() {
  const settings = useAppStore((s) => s.settings);
  const toggleStepCompleted = useAppStore((s) => s.toggleStepCompleted);
  const resetStepMastery = useAppStore((s) => s.resetStepMastery);
  const startSession = useAppStore((s) => s.startSession);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  const [questions, setQuestions] = useState<StoredQuestion[]>([]);
  const [customOpen, setCustomOpen] = useState(false);
  const [customTopics, setCustomTopics] = useState<string[]>(['past_simple', 'present_perfect']);
  const [customTypes, setCustomTypes] = useState<QuestionType[]>(ACTIVE_TYPES_DEFAULT);
  const [blindMode, setBlindMode] = useState(true);
  const [examMcOnly, setExamMcOnly] = useState(false);
  const [infiniteScope, setInfiniteScope] = useState<'all' | 'completed' | 'weak'>('all');
  const [infiniteFormat, setInfiniteFormat] = useState<'all' | 'active' | 'mc'>('all');
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [theoryStep, setTheoryStep] = useState<CurriculumStep | null>(null);
  const [theoryTopicId, setTheoryTopicId] = useState<string>('');
  const [showAllBadges, setShowAllBadges] = useState(false);

  useEffect(() => {
    void getAllQuestions().then(setQuestions);
  }, []);

  useEffect(() => {
    if (!theoryStep) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setTheoryStep(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [theoryStep]);

  const getMatchingForTopics = (topics: string[], types?: QuestionType[]) => {
    return questions.filter(
      (q) =>
        q.topics.some((t) => topics.includes(t)) && (!types || types.includes(q.type))
    );
  };

  const getMatchingForStep = (step: CurriculumStep, types?: QuestionType[]) => {
    const filtered = questions.filter((q) => !types || types.includes(q.type));

    if (step.stepType === 'study') {
      // Strict single-topic match so multi-topic contrast questions never leak into 1.1/1.2/2.1/2.2
      return filtered.filter((q) => q.topics.every((t) => step.topics.includes(t)));
    }

    if (step.stepType === 'contrast') {
      // Prefer strict multi-topic contrast items so 1.3/2.3/3.3/3.4 don't replay 1.1/1.2/2.1/2.2 items
      const strictContrast = filtered.filter(
        (q) =>
          q.topics.length >= 2 &&
          step.topics.every((t) => q.topics.includes(t)) &&
          q.topics.every((t) => step.topics.includes(t))
      );
      if (strictContrast.length >= 4) {
        return strictContrast;
      }
      return filtered.filter(
        (q) => q.topics.length > 0 && q.topics.every((t) => step.topics.includes(t))
      );
    }

    return filtered.filter(
      (q) => q.topics.length > 0 && q.topics.every((t) => step.topics.includes(t))
    );
  };

  const handleStartStep = async (
    step: CurriculumStep,
    initialPhase: 'theory' | 'practice' = 'theory'
  ) => {
    setStatusMsg('');
    if (examMcOnly) {
      const mcMatching = getMatchingForStep(step, ['mc']);
      if (mcMatching.length >= 4) {
        const seen = loadSeenQuestionIds();
        const picked = [...mcMatching]
          .sort((a, b) => {
            const aSeen = seen.has(a.id) ? 1 : 0;
            const bSeen = seen.has(b.id) ? 1 : 0;
            if (aSeen !== bSeen) return aSeen - bSeen;
            return Math.random() - 0.5;
          })
          .slice(0, 8);
        startSession({
          title: `${step.stepNumber} ${step.title} (Тесты MC)`,
          topics: step.topics,
          questions: picked,
          blindMode: step.stepType !== 'study',
          stepId: step.id,
          isGuidedLesson: true,
          lessonPhase: initialPhase,
        });
        return;
      }
      setStatusMsg('Для этого шага пока нет MC-тестов в базе.');
      return;
    }

    const matching = getMatchingForStep(step);
    if (matching.length > 0) {
      startSession({
        title: `${step.stepNumber} ${step.title}`,
        topics: step.topics,
        questions: pickBalancedLesson(matching, 8),
        blindMode: step.stepType !== 'study',
        stepId: step.id,
        isGuidedLesson: true,
        lessonPhase: initialPhase,
      });
      return;
    }

    setStatusMsg('Для этого шага пока нет подходящих заданий в базе.');
  };

  const getInfiniteTopicsAndPool = (): {
    poolTopics: string[];
    matching: StoredQuestion[];
  } => {
    let poolTopics: string[] = [...ALL_TOPIC_IDS];

    if (infiniteScope === 'completed') {
      const completedSet = new Set<string>();
      for (const s of CURRICULUM_STEPS) {
        if (settings.completedStepIds.includes(s.id)) {
          s.topics.forEach((t) => completedSet.add(t));
        }
      }
      poolTopics = Array.from(completedSet);
    } else if (infiniteScope === 'weak') {
      const weakTopics = ALL_TOPIC_IDS.map((id) => {
        const st = settings.topicStats[id];
        const errors = st ? Math.max(0, st.attempts - st.correct) : 0;
        return { id, errors };
      })
        .filter((x) => x.errors > 0)
        .sort((a, b) => b.errors - a.errors)
        .map((x) => x.id);
      if (weakTopics.length > 0) {
        poolTopics = weakTopics;
      }
    }

    const allowedTypes: QuestionType[] =
      infiniteFormat === 'mc'
        ? ['mc']
        : infiniteFormat === 'active'
          ? ['cloze', 'translation', 'rewriting', 'micro_dialogue']
          : ACTIVE_TYPES_DEFAULT;

    const matching = questions.filter(
      (q) =>
        (infiniteScope === 'completed'
          ? q.topics.length > 0 && q.topics.every((t) => poolTopics.includes(t))
          : q.topics.some((t) => poolTopics.includes(t))) && allowedTypes.includes(q.type)
    );
    return { poolTopics, matching };
  };

  const handleStartInfiniteMode = () => {
    setStatusMsg('');
    const { poolTopics, matching } = getInfiniteTopicsAndPool();
    if (infiniteScope === 'completed' && poolTopics.length === 0) {
      setStatusMsg('У тебя пока нет пройденных шагов — выбери «Все темы» или закрой первый шаг.');
      return;
    }
    if (matching.length === 0) {
      setStatusMsg('Для выбранного фильтра пока нет заданий в базе.');
      return;
    }
    const seen = loadSeenQuestionIds();
    const orderedPool = [...matching].sort(
      (a, b) => (seen.has(a.id) ? 1 : 0) - (seen.has(b.id) ? 1 : 0) || Math.random() - 0.5
    );
    startSession({
      title: '♾️ Бесконечный режим',
      topics: poolTopics,
      questions: orderedPool,
      blindMode: true,
      infiniteMode: true,
    });
  };

  const handleDailySession = async () => {
    setStatusMsg('');
    const dueIds = await getDueSrsQuestionIds();
    const typeFilter = (q: StoredQuestion) => (!examMcOnly ? true : q.type === 'mc');

    const dueItems = questions
      .filter((q) => dueIds.includes(q.id) && typeFilter(q))
      .slice(0, 3);

    const nextStep =
      CURRICULUM_STEPS.find((s) => !settings.completedStepIds.includes(s.id)) ??
      CURRICULUM_STEPS[0];

    const stepPool = questions.filter(
      (q) =>
        q.topics.length > 0 &&
        q.topics.every((t) => nextStep.topics.includes(t)) &&
        !dueIds.includes(q.id) &&
        typeFilter(q)
    );
    const usedFallbackPool = stepPool.length === 0;
    const activePool = !usedFallbackPool
      ? stepPool
      : questions.filter((q) => !dueIds.includes(q.id) && typeFilter(q));
    const picked = prioritizeActiveMix(activePool, 7);

    const combined = [...dueItems, ...picked];
    if (combined.length === 0) {
      setStatusMsg('В базе пока нет подходящих заданий — проверь вкладку «База вопросов».');
      return;
    }

    const canAttributeStep =
      !usedFallbackPool &&
      dueItems.every(
        (q) => q.topics.length > 0 && q.topics.every((t) => nextStep.topics.includes(t))
      );

    startSession({
      title: `Сессия дня (${nextStep.stepNumber} ${nextStep.title})${examMcOnly ? ' (Тесты MC)' : ''}`,
      topics: nextStep.topics,
      questions: combined,
      blindMode: true,
      ...(canAttributeStep ? { stepId: nextStep.id } : {}),
    });
  };

  const handleStartCustomMix = () => {
    const matching = getMatchingForTopics(customTopics, customTypes);
    if (matching.length === 0) {
      setStatusMsg('Для выбранного сочетания тем/типов пока нет заданий в базе.');
      return;
    }
    startSession({
      title: `Свободный микс (${pluralTopics(customTopics.length)})`,
      topics: customTopics,
      questions: prioritizeActiveMix(matching, 12),
      blindMode,
    });
  };

  const rank = getRankProgress(settings.xp ?? 0);
  const badges = computeBadges(settings);
  const perfectStepsCount = Object.values(settings.stepMastery ?? {}).filter(
    (m) => m.bestAccuracy === 100
  ).length;

  return (
    <div className="space-y-6">
      {/* Top Hero Banner: Daily 15-min & Rewards */}
      <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-indigo-950/60 via-slate-900 to-slate-900 p-5 shadow-lg">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
              <Zap className="h-4 w-4" />
              <span>Active-Output-First · Уровень B1–B2</span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-white">
              Маршрут «Лесенка» и Сессия дня
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Закрывай каждый шаг на <strong className="text-amber-300">👑 100%</strong>, чтобы
              получать бонус +75 XP и открывать достижения.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950/70 p-1 text-xs">
              <button
                type="button"
                onClick={() => setExamMcOnly(false)}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  !examMcOnly ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Микс (Тесты + Письмо)
              </button>
              <button
                type="button"
                onClick={() => setExamMcOnly(true)}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  examMcOnly ? 'bg-amber-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Только тесты (Магистратура)
              </button>
            </div>
            <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300">
              <Flame className="h-4 w-4" />
              <span>Стрик: {settings.streakDays} дн.</span>
            </div>
            <button
              type="button"
              onClick={handleDailySession}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow transition hover:bg-indigo-500"
            >
              <Play className="h-4 w-4" />
              <span>Старт «15 мин сегодня»</span>
            </button>
          </div>
        </div>

        {/* Rank, XP Progress & Badges */}
        <div className="mt-4 flex flex-col gap-3 border-t border-slate-800/80 pt-3.5 md:flex-row md:items-center md:justify-between">
          <div className="flex-1 max-w-md">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-indigo-300">
                Lv.{rank.current.level} · {rank.current.title}
              </span>
              <span className="text-slate-300">
                <strong>{settings.xp ?? 0} XP</strong>
                {rank.next ? ` (до Lv.${rank.next.level}: ${rank.xpToNext} XP)` : ' (MAX)'}
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-amber-400 transition-all"
                style={{ width: `${Math.max(4, rank.progressPct)}%` }}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
              👑 100% шагов: {perfectStepsCount} / {CURRICULUM_STEPS.length}
            </span>
            <button
              type="button"
              onClick={() => setShowAllBadges((v) => !v)}
              className="rounded-lg border border-indigo-500/35 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold text-indigo-200 hover:border-indigo-400"
            >
              🏅 Награды: {badges.filter((b) => b.unlocked).length} / {badges.length}{' '}
              {showAllBadges ? '▲' : '▼'}
            </button>
            {!showAllBadges &&
              [...badges.filter((b) => b.unlocked), ...badges.filter((b) => !b.unlocked)]
                .slice(0, 4)
                .map((b) => (
                  <span
                    key={b.id}
                    title={b.description}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-medium ${
                      b.unlocked
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                        : 'border-slate-800 bg-slate-950/60 text-slate-500 opacity-60'
                    }`}
                  >
                    {b.icon} {b.title}
                  </span>
                ))}
          </div>
        </div>

        {showAllBadges && (
          <div className="mt-3 grid gap-2 border-t border-slate-800/80 pt-3 sm:grid-cols-2 lg:grid-cols-4">
            {badges.map((b) => (
              <div
                key={b.id}
                className={`rounded-xl border p-2.5 text-xs ${
                  b.unlocked
                    ? 'border-emerald-500/40 bg-emerald-950/20 text-emerald-100'
                    : 'border-slate-800 bg-slate-950/50 text-slate-500 opacity-70'
                }`}
              >
                <p className="font-bold">
                  {b.icon} {b.title}
                </p>
                <p className="mt-0.5 text-[11px] opacity-85">{b.description}</p>
              </div>
            ))}
          </div>
        )}

        {statusMsg && (
          <div className="mt-3 rounded-xl border border-indigo-400/30 bg-indigo-950/60 px-3.5 py-2 text-xs text-indigo-200">
            {statusMsg}
          </div>
        )}
      </div>

      {/* Infinite Mode Card */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/35 via-slate-900 to-slate-900 p-4 shadow-md">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <InfinityIcon className="h-5 w-5 text-emerald-400" />
              <h3 className="text-base font-bold text-white">Бесконечный режим</h3>
              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                {getInfiniteTopicsAndPool().matching.length} заданий в пуле
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-300">
              Бесконечный поток вслепую с серией комбо: +10 XP за верный ответ и +15 XP бонус за каждые 5 подряд.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950/70 p-1 text-[11px]">
              {(
                [
                  { id: 'all', label: 'Все темы' },
                  { id: 'completed', label: 'Пройденные' },
                  { id: 'weak', label: 'Слабые места' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setInfiniteScope(opt.id)}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    infiniteScope === opt.id
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-xl border border-slate-700 bg-slate-950/70 p-1 text-[11px]">
              {(
                [
                  { id: 'all', label: 'Все форматы' },
                  { id: 'active', label: 'Без MC' },
                  { id: 'mc', label: 'Только MC' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setInfiniteFormat(opt.id)}
                  className={`rounded-lg px-2.5 py-1 font-medium transition ${
                    infiniteFormat === opt.id
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleStartInfiniteMode}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow transition hover:bg-emerald-500"
            >
              <InfinityIcon className="h-4 w-4" />
              <span>Запустить поток</span>
            </button>
          </div>
        </div>
      </div>

      {/* Custom Mix Builder Toggle */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCustomOpen((v) => !v)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100"
          >
            <SlidersHorizontal className="h-4 w-4 text-indigo-400" />
            <span>Свободный режим (Custom Mix — выбери любые темы и типы)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('generator')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-500 dark:border-slate-700 dark:text-slate-300"
          >
            <BookOpen className="h-3.5 w-3.5 text-indigo-400" />
            <span>Открыть базу вопросов</span>
          </button>
        </div>

        {customOpen && (
          <div className="mt-4 space-y-4 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div>
              <p className="mb-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                Темы для микса:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {ALL_TOPIC_IDS.map((id) => {
                  const meta = TOPIC_CATALOG[id];
                  const active = customTopics.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() =>
                        setCustomTopics((prev) =>
                          prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                        )
                      }
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                        active
                          ? 'border-indigo-500 bg-indigo-600 text-white'
                          : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {meta.shortTitle}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {ACTIVE_TYPES_DEFAULT.map((type) => {
                  const active = customTypes.includes(type);
                  return (
                    <label
                      key={type}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 px-2.5 py-1 text-xs dark:border-slate-700"
                    >
                      <input
                        type="checkbox"
                        checked={active}
                        onChange={() =>
                          setCustomTypes((prev) =>
                            prev.includes(type)
                              ? prev.filter((t) => t !== type)
                              : [...prev, type]
                          )
                        }
                      />
                      <span>{QUESTION_TYPE_LABELS[type]}</span>
                    </label>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={blindMode}
                    onChange={(e) => setBlindMode(e.target.checked)}
                  />
                  <span>Вслепую (скрывать подсказку времени)</span>
                </label>
                <button
                  type="button"
                  onClick={handleStartCustomMix}
                  disabled={customTopics.length === 0 || customTypes.length === 0}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  Запустить микс ({getMatchingForTopics(customTopics, customTypes).length} в базе)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 6 Blocks + Block 7 Extension */}
      <div className="space-y-6">
        {CURRICULUM_BLOCKS.map((block) => {
          const steps = CURRICULUM_STEPS.filter((s) => s.blockId === block.id);
          return (
            <section
              key={block.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    {block.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{block.subtitle}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {block.isExtension && (
                    <span className="rounded-full border border-purple-500/30 bg-purple-500/10 px-2.5 py-0.5 text-[11px] font-medium text-purple-700 dark:text-purple-300">
                      Расширение B2+
                    </span>
                  )}
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                {steps.map((step) => {
                  const done = settings.completedStepIds.includes(step.id);
                  const mastery = settings.stepMastery?.[step.id];
                  const tier = getMasteryTier(mastery?.bestAccuracy);
                  const countInDb = getMatchingForStep(
                    step,
                    examMcOnly ? ['mc'] : undefined
                  ).length;

                  const badgeColor =
                    step.stepType === 'contrast'
                      ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                      : step.stepType === 'cumulative' || step.stepType === 'master'
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-300 bg-slate-200 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';

                  const cardBorder =
                    tier === 'perfect'
                      ? 'border-amber-400/70 bg-amber-50/40 shadow-sm shadow-amber-500/10 dark:border-amber-500/50 dark:bg-amber-950/15'
                      : done
                        ? 'border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-950/15'
                        : 'border-slate-200 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-950/50';

                  return (
                    <div
                      key={step.id}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition ${cardBorder}`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleStepCompleted(step.id)}
                              title="Отметить шаг пройденным"
                              className="text-slate-400 hover:text-emerald-400"
                            >
                              {done ? (
                                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                              ) : (
                                <Circle className="h-5 w-5" />
                              )}
                            </button>
                            <div>
                              <span className="text-xs font-mono text-indigo-400">
                                Шаг {step.stepNumber}
                              </span>
                              <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {step.title}
                              </h4>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            {tier === 'perfect' && (
                              <span className="rounded-md border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                👑 100%
                              </span>
                            )}
                            {tier === 'gold' && (
                              <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                                🥇 {mastery?.bestAccuracy}%
                              </span>
                            )}
                            {tier === 'silver' && (
                              <span className="rounded-md border border-slate-400/40 bg-slate-500/10 px-2 py-0.5 text-[10px] font-bold text-slate-600 dark:text-slate-300">
                                🥈 {mastery?.bestAccuracy}%
                              </span>
                            )}
                            {tier === 'attempted' && (
                              <span className="rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-medium text-rose-600 dark:text-rose-300">
                                Лучший: {mastery?.bestAccuracy}%
                              </span>
                            )}
                            <span
                              className={`rounded-md border px-2 py-0.5 text-[10px] font-medium ${badgeColor}`}
                            >
                              {step.stepType === 'study'
                                ? 'Изучение'
                                : step.stepType === 'contrast'
                                  ? 'Контраст'
                                  : step.stepType === 'master'
                                    ? 'Мастер-микс'
                                    : 'Микс'}
                            </span>
                          </div>
                        </div>

                        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {step.summaryRu}
                        </p>
                        {tier !== 'perfect' && mastery && (
                          <p className="mt-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                            До 👑 100% (+75 XP бонус за идеал)
                          </p>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 dark:border-slate-800/80">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            В базе: <strong className="text-slate-800 dark:text-slate-200">{countInDb}</strong> зад.
                          </span>
                          {(mastery || done) && (
                            <button
                              type="button"
                              onClick={() => resetStepMastery(step.id)}
                              title="Сбросить результат этого шага"
                              className="inline-flex items-center gap-0.5 text-[11px] text-slate-400 hover:text-rose-400"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Сброс</span>
                            </button>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setTheoryStep(step);
                              setTheoryTopicId(step.topics[0] ?? '');
                            }}
                            title="Открыть конспект с теорией по этому шагу"
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                          >
                            <BookOpen className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
                            <span>Теория</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleStartStep(step)}
                            className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
                          >
                            <Play className="h-3.5 w-3.5" />
                            <span>Пройти урок</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Step Theory Modal */}
      {theoryStep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-slate-100 p-5 shadow-2xl dark:border-slate-700 dark:bg-slate-950">
            <div className="mb-4 flex items-center justify-between gap-3">
              <div>
                <span className="text-xs font-mono text-indigo-500 dark:text-indigo-400">
                  Шаг {theoryStep.stepNumber}
                </span>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {theoryStep.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setTheoryStep(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {theoryStep.topics.length > 1 && (
              <div className="mb-4 flex flex-wrap gap-1.5">
                {theoryStep.topics.map((tId) => {
                  const active = theoryTopicId === tId;
                  return (
                    <button
                      key={tId}
                      type="button"
                      onClick={() => setTheoryTopicId(tId)}
                      className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-indigo-600 text-white'
                          : 'border border-slate-300 bg-white text-slate-700 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {TOPIC_CATALOG[tId]?.title ?? tId}
                    </button>
                  );
                })}
              </div>
            )}

            {TOPIC_THEORY[theoryTopicId] ? (
              <TopicTheoryCard theory={TOPIC_THEORY[theoryTopicId]} />
            ) : (
              <p className="text-xs text-slate-500">Конспект для этой темы пока не найден.</p>
            )}

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTheoryStep(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                Закрыть
              </button>
              <button
                type="button"
                onClick={() => {
                  const step = theoryStep;
                  setTheoryStep(null);
                  void handleStartStep(step, 'practice');
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Понятно, к практике →</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
