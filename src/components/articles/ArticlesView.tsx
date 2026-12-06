import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Flame,
  RotateCcw,
  Scale,
  Sparkles,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ARTICLE_CATEGORY_LABELS,
  ARTICLE_RULES,
  ARTICLES_BANK,
  type ArticleCategory,
  type ArticleChoice,
  type ArticleQuestion,
} from '../../data/articlesBank';
import { checkAlternativeAnswerViaGroq } from '../../services/aiService';
import { useAppStore } from '../../stores/useAppStore';
import { TTSButton } from '../common/SpeechControls';

const CHOICE_BUTTONS: { value: ArticleChoice; label: string; shortLabel: string; hotkey: string }[] = [
  { value: 'a', label: 'a', shortLabel: 'a', hotkey: '1' },
  { value: 'an', label: 'an', shortLabel: 'an', hotkey: '2' },
  { value: 'the', label: 'the', shortLabel: 'the', hotkey: '3' },
  { value: 'none', label: '∅ (без артикля)', shortLabel: '∅', hotkey: '4' },
];

function shuffleAntiRepeat(pool: ArticleQuestion[], avoidFirstId?: string): ArticleQuestion[] {
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  if (avoidFirstId && copy.length > 1 && copy[0].id === avoidFirstId) {
    const swapIdx = 1 + Math.floor(Math.random() * (copy.length - 1));
    [copy[0], copy[swapIdx]] = [copy[swapIdx], copy[0]];
  }
  return copy;
}

function formatArticleDisplay(choice: ArticleChoice, isSentenceStart: boolean): string {
  if (choice === 'none') return '∅';
  if (isSentenceStart) {
    return choice.charAt(0).toUpperCase() + choice.slice(1);
  }
  return choice;
}

function buildSpokenSentence(q: ArticleQuestion, choice: ArticleChoice): string {
  const isStart = q.sentenceBefore.trim().length === 0;
  if (choice === 'none') {
    const raw = `${q.sentenceBefore}${q.sentenceAfter}`.replace(/\s+/g, ' ').trim();
    return isStart ? raw.charAt(0).toUpperCase() + raw.slice(1) : raw;
  }
  const inserted = isStart ? choice.charAt(0).toUpperCase() + choice.slice(1) : choice;
  return `${q.sentenceBefore}${inserted}${q.sentenceAfter}`.replace(/\s+/g, ' ').trim();
}

export function ArticlesView() {
  const addXp = useAppStore((s) => s.addXp);
  const setGroqKeys = useAppStore((s) => s.setGroqKeys);
  const globalCheatSheetOpen = useAppStore((s) => s.cheatSheetOpen);

  const [category, setCategory] = useState<'all' | ArticleCategory>('all');
  const [cheatSheetOpen, setCheatSheetOpen] = useState(false);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  const [mistakesOnlyMode, setMistakesOnlyMode] = useState(false);

  const filteredPool = useMemo(() => {
    if (mistakesOnlyMode) {
      const missedSet = new Set(missedIds);
      const subset = ARTICLES_BANK.filter((q) => missedSet.has(q.id));
      if (subset.length > 0) return subset;
    }
    return category === 'all' ? ARTICLES_BANK : ARTICLES_BANK.filter((q) => q.category === category);
  }, [category, mistakesOnlyMode, missedIds]);

  const [deck, setDeck] = useState<ArticleQuestion[]>(() => shuffleAntiRepeat(ARTICLES_BANK));
  const [deckIdx, setDeckIdx] = useState(0);

  const [selected, setSelected] = useState<ArticleChoice | null>(null);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [streak, setStreak] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);

  const [appealLoading, setAppealLoading] = useState(false);
  const [appealError, setAppealError] = useState<string | null>(null);
  const [appealResult, setAppealResult] = useState<{
    acceptable: boolean;
    verdictRu: string;
    nuanceRu: string;
  } | null>(null);

  const currentQuestion = deck[deckIdx] ?? filteredPool[0];
  const activeQuestionIdRef = useRef<string | undefined>(currentQuestion?.id);
  activeQuestionIdRef.current = currentQuestion?.id;
  const prevStreakRef = useRef(0);
  const isSentenceStart = currentQuestion.sentenceBefore.trim().length === 0;

  const isCorrectSelection = useCallback(
    (choice: ArticleChoice, q: ArticleQuestion) =>
      choice === q.answer || Boolean(q.acceptedAlso?.includes(choice)),
    []
  );

  const handleCategoryChange = (nextCategory: 'all' | ArticleCategory) => {
    setMistakesOnlyMode(false);
    setCategory(nextCategory);
    const nextPool =
      nextCategory === 'all'
        ? ARTICLES_BANK
        : ARTICLES_BANK.filter((q) => q.category === nextCategory);
    setDeck(shuffleAntiRepeat(nextPool, currentQuestion?.id));
    setDeckIdx(0);
    setSelected(null);
    setAppealLoading(false);
    setAppealError(null);
    setAppealResult(null);
  };

  const handleStartMistakesMode = () => {
    const missedSet = new Set(missedIds);
    const subset = ARTICLES_BANK.filter((q) => missedSet.has(q.id));
    if (subset.length === 0) return;
    setMistakesOnlyMode(true);
    setDeck(shuffleAntiRepeat(subset, currentQuestion?.id));
    setDeckIdx(0);
    setSelected(null);
    setAppealLoading(false);
    setAppealError(null);
    setAppealResult(null);
  };

  const handleAnswer = useCallback(
    (choice: ArticleChoice) => {
      if (selected !== null || !currentQuestion) return;
      setSelected(choice);
      setAnsweredCount((c) => c + 1);
      setAppealError(null);
      setAppealResult(null);

      if (isCorrectSelection(choice, currentQuestion)) {
        const nextStreak = streak + 1;
        const bonus = nextStreak % 5 === 0 ? 15 : 0;
        const gained = 5 + bonus;
        prevStreakRef.current = 0;
        setCorrectCount((c) => c + 1);
        setStreak(nextStreak);
        setSessionXp((x) => x + gained);
        addXp(gained);
        setMissedIds((prev) => prev.filter((id) => id !== currentQuestion.id));
      } else {
        prevStreakRef.current = streak;
        setStreak(0);
        setMissedIds((prev) =>
          prev.includes(currentQuestion.id) ? prev : [...prev, currentQuestion.id]
        );
      }
    },
    [selected, currentQuestion, isCorrectSelection, streak, addXp]
  );

  const handleNext = useCallback(() => {
    if (!currentQuestion) return;
    setSelected(null);
    setAppealLoading(false);
    setAppealError(null);
    setAppealResult(null);

    if (mistakesOnlyMode && missedIds.length === 0) {
      setMistakesOnlyMode(false);
      const fallbackPool =
        category === 'all'
          ? ARTICLES_BANK
          : ARTICLES_BANK.filter((q) => q.category === category);
      setDeck(shuffleAntiRepeat(fallbackPool, currentQuestion.id));
      setDeckIdx(0);
      return;
    }

    if (deckIdx + 1 < deck.length) {
      setDeckIdx((i) => i + 1);
    } else {
      setDeck(shuffleAntiRepeat(filteredPool, currentQuestion.id));
      setDeckIdx(0);
    }
  }, [currentQuestion, mistakesOnlyMode, missedIds.length, category, deckIdx, deck.length, filteredPool]);

  const handleAppeal = async () => {
    if (!currentQuestion || selected === null || appealLoading || appealResult !== null) return;
    const reqQuestionId = currentQuestion.id;
    setAppealLoading(true);
    setAppealError(null);
    try {
      const promptWithBlank = `${currentQuestion.sentenceBefore}___${currentQuestion.sentenceAfter}`;
      const userAnswerText =
        selected === 'none' ? 'no article (zero article)' : selected;
      const refAnswerText =
        currentQuestion.answer === 'none'
          ? 'no article (zero article)'
          : currentQuestion.answer;

      const res = await checkAlternativeAnswerViaGroq(
        {
          exerciseType: 'cloze',
          prompt: promptWithBlank,
          userAnswer: userAnswerText,
          referenceAnswers: [refAnswerText],
          explanation: currentQuestion.explanationRu,
        },
        setGroqKeys
      );
      if (activeQuestionIdRef.current !== reqQuestionId) return;
      setAppealResult(res);
      if (res.acceptable) {
        const nextStreak = prevStreakRef.current + 1;
        prevStreakRef.current = 0;
        const bonus = nextStreak % 5 === 0 ? 15 : 0;
        const gained = 5 + bonus;
        setCorrectCount((c) => c + 1);
        setStreak(nextStreak);
        setSessionXp((x) => x + gained);
        addXp(gained);
        setMissedIds((prev) => prev.filter((id) => id !== reqQuestionId));
      }
    } catch (err) {
      if (activeQuestionIdRef.current !== reqQuestionId) return;
      setAppealError(err instanceof Error ? err.message : 'Ошибка проверки через Groq');
    } finally {
      if (activeQuestionIdRef.current === reqQuestionId) {
        setAppealLoading(false);
      }
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (globalCheatSheetOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (selected === null) {
        if (e.key === '1') {
          e.preventDefault();
          handleAnswer('a');
        } else if (e.key === '2') {
          e.preventDefault();
          handleAnswer('an');
        } else if (e.key === '3') {
          e.preventDefault();
          handleAnswer('the');
        } else if (e.key === '4') {
          e.preventDefault();
          handleAnswer('none');
        }
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (tag === 'BUTTON' || tag === 'A') return;
        if (e.key === ' ' && cheatSheetOpen) return;
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [globalCheatSheetOpen, selected, handleAnswer, handleNext]);

  const accuracy = answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : 100;
  const answeredCorrectly =
    selected !== null &&
    (isCorrectSelection(selected, currentQuestion) || Boolean(appealResult?.acceptable));

  const blankDisplay =
    selected === null
      ? '___'
      : answeredCorrectly
        ? formatArticleDisplay(selected, isSentenceStart)
        : formatArticleDisplay(currentQuestion.answer, isSentenceStart);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      {/* Header & Live Stats */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 sm:text-xl dark:text-white">
              Тренажёр артиклей: <span className="font-mono text-indigo-500">a / an / the / ∅</span>
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              {ARTICLES_BANK.length} живых примеров от базы до реальных исключений — без лишнего жаргона.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCheatSheetOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-500/20 dark:text-indigo-300"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Шпаргалка ({ARTICLE_RULES.length} правил и исключений)</span>
            {cheatSheetOpen ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
            Цикл {deckIdx + 1}/{deck.length}
          </span>
          <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
            Верно: {correctCount}/{answeredCount} ({accuracy}%)
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 font-semibold text-amber-700 dark:text-amber-300">
            <Flame className="h-3.5 w-3.5" />
            <span>Серия: {streak}</span>
          </span>
          {sessionXp > 0 && (
            <span className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-bold text-emerald-700 dark:text-emerald-300">
              +{sessionXp} XP
            </span>
          )}
        </div>
      </div>

      {/* Collapsible 5-Rule Cheat Sheet */}
      {cheatSheetOpen && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ARTICLE_RULES.map((rule) => (
            <div
              key={rule.id}
              className="rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="inline-block rounded-md bg-indigo-500/15 px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-700 dark:text-indigo-300">
                {rule.badge}
              </span>
              <h3 className="mt-2 text-xs font-bold text-slate-900 dark:text-white">
                {rule.title}
              </h3>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">
                {rule.summary}
              </p>
              <div className="mt-2 space-y-1 border-t border-slate-100 pt-2 dark:border-slate-800">
                {rule.examples.map((ex, i) => (
                  <div key={i} className="text-[11px]">
                    <p className="font-mono font-medium text-slate-800 dark:text-slate-200">
                      {ex.en}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400">{ex.ru}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(ARTICLE_CATEGORY_LABELS) as ('all' | ArticleCategory)[]).map((cat) => {
          const count =
            cat === 'all'
              ? ARTICLES_BANK.length
              : ARTICLES_BANK.filter((q) => q.category === cat).length;
          const active = !mistakesOnlyMode && category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'bg-indigo-600 text-white shadow'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-indigo-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {ARTICLE_CATEGORY_LABELS[cat]} ({count})
            </button>
          );
        })}

        {missedIds.length > 0 && (
          <button
            type="button"
            onClick={handleStartMistakesMode}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              mistakesOnlyMode
                ? 'bg-rose-600 text-white shadow'
                : 'border border-rose-500/40 bg-rose-500/10 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Повторить ошибки ({missedIds.length})</span>
          </button>
        )}
      </div>

      {mistakesOnlyMode && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-200">
          Режим: работа над ошибками — ответь верно, чтобы убрать вопрос из списка.
        </div>
      )}

      {/* Main Drill Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        {currentQuestion.contextHintRu && (
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-xs text-sky-800 dark:text-sky-200">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>{currentQuestion.contextHintRu}</span>
          </div>
        )}

        <p className="text-lg font-medium leading-relaxed text-slate-900 sm:text-xl dark:text-white">
          {currentQuestion.sentenceBefore}
          <span
            className={`mx-1 inline-block rounded-lg border px-2.5 py-0.5 font-mono text-base font-bold ${
              selected === null
                ? 'border-indigo-500/50 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300'
                : answeredCorrectly
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300'
            }`}
          >
            {blankDisplay}
          </span>
          {currentQuestion.sentenceAfter}
        </p>

        {/* 4 Choice Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {CHOICE_BUTTONS.map((btn) => {
            const isChosen = selected === btn.value;
            const isRightOption = isCorrectSelection(btn.value, currentQuestion);
            let style =
              'border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200';
            if (selected !== null) {
              if (isRightOption) {
                style =
                  'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200';
              } else if (isChosen) {
                style =
                  'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200';
              } else {
                style =
                  'border-slate-200 bg-slate-50/50 text-slate-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-500';
              }
            }

            return (
              <button
                key={btn.value}
                type="button"
                disabled={selected !== null}
                onClick={() => handleAnswer(btn.value)}
                className={`flex items-center justify-between rounded-xl border px-3.5 py-3 text-sm font-semibold transition ${style}`}
              >
                <span>
                  <span className="mr-2 font-mono text-xs text-slate-400">[{btn.hotkey}]</span>
                  {btn.label}
                </span>
                {selected !== null && isRightOption && (
                  <Check className="h-4 w-4 shrink-0 text-emerald-500" />
                )}
                {selected !== null && isChosen && !isRightOption && (
                  <X className="h-4 w-4 shrink-0 text-rose-500" />
                )}
              </button>
            );
          })}
        </div>

        {/* Feedback Panel */}
        {selected !== null && (
          <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div
              className={`rounded-xl border p-3.5 ${
                answeredCorrectly
                  ? 'border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/25'
                  : 'border-rose-500/30 bg-rose-50 dark:bg-rose-950/25'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p
                  className={`text-xs font-bold ${
                    answeredCorrectly
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {appealResult?.acceptable
                    ? '⚖️ Зачтено через Groq!'
                    : answeredCorrectly
                      ? 'Точно в цель! (+5 XP)'
                      : `Не совсем — здесь нужно «${formatArticleDisplay(currentQuestion.answer, isSentenceStart)}»`}
                </p>
                <span className="rounded-md bg-white/70 px-2 py-0.5 text-[11px] font-semibold text-slate-700 dark:bg-slate-900/70 dark:text-slate-300">
                  {currentQuestion.ruleTagRu}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                {currentQuestion.explanationRu}
              </p>
            </div>

            {appealError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{appealError}</p>
            )}

            {appealResult && (
              <div className="rounded-xl border border-indigo-500/30 bg-indigo-50 p-3 text-xs dark:bg-indigo-950/30">
                <p className="font-bold text-indigo-700 dark:text-indigo-300">
                  {appealResult.acceptable ? 'Вариант допустим:' : 'Почему вариант не подходит:'}
                </p>
                <p className="mt-1 text-slate-700 dark:text-slate-200">{appealResult.verdictRu}</p>
                {appealResult.nuanceRu && (
                  <p className="mt-1 text-slate-500 dark:text-slate-400">{appealResult.nuanceRu}</p>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <TTSButton
                  text={buildSpokenSentence(currentQuestion, currentQuestion.answer)}
                  label="Озвучить фразу"
                />
                {!answeredCorrectly && appealResult === null && (
                  <button
                    type="button"
                    disabled={appealLoading}
                    onClick={handleAppeal}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-500/20 disabled:opacity-50 dark:text-amber-300"
                  >
                    <Scale className="h-3.5 w-3.5" />
                    <span>{appealLoading ? 'Проверяю...' : 'Спорно? Проверить через Groq'}</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow hover:bg-indigo-500"
              >
                <span>Следующее задание</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
