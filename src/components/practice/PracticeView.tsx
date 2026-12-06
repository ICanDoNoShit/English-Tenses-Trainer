import {
  ArrowRight,
  Award,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  HelpCircle,
  Play,
  Sparkles,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TOPIC_CATALOG } from '../../data/curriculum';
import { buildExternalBatchReviewPrompt } from '../../data/prompts';
import { TOPIC_THEORY } from '../../data/theoryGuides';
import { checkAlternativeAnswerViaGroq, evaluateActiveOutputViaGroq } from '../../services/aiService';
import { deleteQuestionById, deleteSrsRecord, getAllQuestions, saveJournalEntry } from '../../services/db';
import {
  decrementCanonicalErrorTag,
  inferErrorTagFromTopics,
  recordCanonicalErrorTags,
} from '../../services/errorLogService';
import { loadSeenQuestionIds, markQuestionSeen } from '../../services/settingsService';
import { markSrsResult } from '../../services/srsService';
import { useAppStore } from '../../stores/useAppStore';
import type { StoredQuestion } from '../../types/questions';
import type { AiEvaluationResult } from '../../types/storage';
import { pickBalancedLesson } from '../../utils/sessionPicker';
import { isClozeMatch } from '../../utils/textNormalize';
import { FollowUpChat } from '../common/FollowUpChat';
import { MarkdownText } from '../common/MarkdownText';
import { MicButton, TTSButton } from '../common/SpeechControls';
import { TopicTheoryCard } from '../reference/TopicTheoryCard';

const BLITZ_SECONDS = 15;

const AI_STATUS_LABELS: Record<AiEvaluationResult['status'], string> = {
  perfect: 'Идеально',
  acceptable: 'Зачтено',
  tense_error: 'Ошибка времени',
  grammar_error: 'Грамматика',
};

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getShuffledOptionOrder(seedKey: string, count = 4): number[] {
  const order = Array.from({ length: count }, (_, i) => i);
  let state = hashSeed(seedKey) || 1;
  for (let i = order.length - 1; i > 0; i--) {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    const j = (state >>> 0) % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

function fillPromptBlanks(prompt: string, answer: string): string {
  const parts = answer.split(' / ').map((s) => s.trim());
  let idx = 0;
  return prompt.replace(/___(?:\s*\([^)]*\))?/g, () => parts[idx++] ?? parts[0] ?? '');
}

export function PracticeView() {
  const session = useAppStore((s) => s.session);
  const nextQuestion = useAppStore((s) => s.nextQuestion);
  const finishInfiniteSession = useAppStore((s) => s.finishInfiniteSession);
  const endSession = useAppStore((s) => s.endSession);
  const cheatSheetOpen = useAppStore((s) => s.cheatSheetOpen);
  const setCheatSheetOpen = useAppStore((s) => s.setCheatSheetOpen);
  const recordTopicAttempt = useAppStore((s) => s.recordTopicAttempt);
  const recordSessionAnswer = useAppStore((s) => s.recordSessionAnswer);
  const overrideAnswerToCorrect = useAppStore((s) => s.overrideAnswerToCorrect);
  const setLessonPhase = useAppStore((s) => s.setLessonPhase);
  const toggleBlitzMode = useAppStore((s) => s.toggleBlitzMode);
  const completeStep = useAppStore((s) => s.completeStep);
  const recordCompletedSession = useAppStore((s) => s.recordCompletedSession);
  const replaySession = useAppStore((s) => s.replaySession);
  const startSession = useAppStore((s) => s.startSession);
  const removeQuestionFromSession = useAppStore((s) => s.removeQuestionFromSession);
  const setGroqKeys = useAppStore((s) => s.setGroqKeys);
  const refreshCounts = useAppStore((s) => s.refreshCounts);
  const setActiveTab = useAppStore((s) => s.setActiveTab);

  const [theoryTabId, setTheoryTabId] = useState<string>('');
  const [blindOverride, setBlindOverride] = useState<boolean | null>(null);
  const [textInput, setTextInput] = useState('');
  const [mcSelected, setMcSelected] = useState<number | null>(null);
  const [showOtherMc, setShowOtherMc] = useState(false);

  const [clozeInputs, setClozeInputs] = useState<string[]>(['']);
  const [clozeResult, setClozeResult] = useState<{ correct: boolean } | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiResult, setAiResult] = useState<AiEvaluationResult | null>(null);
  const [offlineRevealed, setOfflineRevealed] = useState(false);
  const [offlineGraded, setOfflineGraded] = useState<boolean | null>(null);
  const [savedToJournal, setSavedToJournal] = useState(false);
  const [appealLoading, setAppealLoading] = useState(false);
  const [appealError, setAppealError] = useState('');
  const [appealResult, setAppealResult] = useState<{
    acceptable: boolean;
    verdictRu: string;
    nuanceRu: string;
  } | null>(null);
  const [speechNotice, setSpeechNotice] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [blitzLeft, setBlitzLeft] = useState(BLITZ_SECONDS);
  const [answeredKey, setAnsweredKey] = useState<string>('');

  const activeKeyRef = useRef<string>('');
  const scoredKeyRef = useRef<string | null>(null);

  const currentQuestion: StoredQuestion | undefined =
    session && session.currentIndex < session.questions.length
      ? session.questions[session.currentIndex]
      : undefined;

  const activeKey = session
    ? `${session.runId}:${session.currentIndex}:${currentQuestion?.id ?? 'summary'}`
    : '';
  activeKeyRef.current = activeKey;

  const isCurrentAnswer = answeredKey === activeKey;
  const effectiveMcSelected = isCurrentAnswer ? mcSelected : null;
  const effectiveClozeResult = isCurrentAnswer ? clozeResult : null;
  const effectiveAiResult = isCurrentAnswer ? aiResult : null;
  const effectiveOfflineRevealed = isCurrentAnswer ? offlineRevealed : false;
  const effectiveOfflineGraded = isCurrentAnswer ? offlineGraded : null;
  const effectiveAppealResult = isCurrentAnswer ? appealResult : null;

  const mcOptionOrder = useMemo(() => {
    if (!currentQuestion || currentQuestion.type !== 'mc') return [0, 1, 2, 3];
    const seedKey = `${session?.runId ?? ''}:${currentQuestion.id}`;
    return getShuffledOptionOrder(seedKey, currentQuestion.options.length);
  }, [session?.runId, currentQuestion]);

  const clozeBlankCount =
    currentQuestion?.type === 'cloze'
      ? Math.max(1, (currentQuestion.prompt.match(/___/g) ?? []).length)
      : 1;

  const isBlind = blindOverride ?? session?.blindMode ?? false;
  const isQuestionAnswered =
    effectiveMcSelected !== null ||
    effectiveClozeResult !== null ||
    effectiveAiResult !== null ||
    effectiveOfflineRevealed;
  const canProceed =
    effectiveMcSelected !== null ||
    effectiveClozeResult !== null ||
    effectiveAiResult !== null ||
    (effectiveOfflineRevealed && effectiveOfflineGraded !== null);

  useEffect(() => {
    if (session?.topics.length) {
      setTheoryTabId(session.topics[0]);
    }
  }, [session?.title, session?.topics]);

  const resetLocalQuestionState = useCallback(() => {
    setAnsweredKey('');
    setTextInput('');
    setMcSelected(null);
    setShowOtherMc(false);
    setClozeResult(null);
    setAiLoading(false);
    setAiError('');
    setAiResult(null);
    setOfflineRevealed(false);
    setOfflineGraded(null);
    setSavedToJournal(false);
    setAppealLoading(false);
    setAppealError('');
    setAppealResult(null);
    setSpeechNotice('');
    setCopiedPrompt(false);
    setBlitzLeft(BLITZ_SECONDS);
  }, []);

  const goNextQuestion = useCallback(() => {
    resetLocalQuestionState();
    setClozeInputs(['']);
    nextQuestion();
  }, [resetLocalQuestionState, nextQuestion]);

  useEffect(() => {
    resetLocalQuestionState();
    setClozeInputs(Array(clozeBlankCount).fill(''));
    scoredKeyRef.current = null;
  }, [activeKey, clozeBlankCount, resetLocalQuestionState]);

  useEffect(() => {
    setBlindOverride(null);
  }, [session?.runId]);

  useEffect(
    () => () => {
      activeKeyRef.current = '';
    },
    []
  );

  // Speed Blitz countdown
  useEffect(() => {
    if (
      !session?.blitzMode ||
      session.lessonPhase === 'theory' ||
      !currentQuestion ||
      isQuestionAnswered ||
      aiLoading
    ) {
      return;
    }
    if (blitzLeft <= 0) return;

    const timer = window.setInterval(() => {
      setBlitzLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [session?.blitzMode, session?.lessonPhase, currentQuestion, isQuestionAnswered, aiLoading, blitzLeft]);

  // Record session history once when reaching summary
  useEffect(() => {
    if (!session || currentQuestion || session.summaryRecorded) return;

    const total = session.infiniteMode
      ? session.answeredCount
      : session.answeredCount || session.questions.length;
    const accuracy = total > 0 ? Math.round((session.correctCount / total) * 100) : 0;

    recordCompletedSession(
      {
        id: `sess_${Date.now()}`,
        finishedAt: Date.now(),
        title: session.title,
        total,
        correct: session.correctCount,
        accuracy,
        topics: session.topics,
      },
      session.stepId
    );
  }, [session, currentQuestion, recordCompletedSession]);

  const handleMcSelect = useCallback(
    async (idx: number) => {
      if (!currentQuestion || currentQuestion.type !== 'mc' || effectiveMcSelected !== null) return;
      setAnsweredKey(activeKey);
      setMcSelected(idx);
      const isCorrect = idx === currentQuestion.correctIndex;
      recordTopicAttempt(currentQuestion.topics, isCorrect, currentQuestion.type);
      recordSessionAnswer(isCorrect);
      markQuestionSeen(currentQuestion.id);
      if (!isCorrect) {
        const inferred = inferErrorTagFromTopics(currentQuestion.topics);
        if (inferred) {
          await recordCanonicalErrorTags([inferred], {
            userText: currentQuestion.options[idx],
            correctedText: currentQuestion.options[currentQuestion.correctIndex],
          });
        }
      }
      await markSrsResult(currentQuestion.id, isCorrect);
      await refreshCounts();
    },
    [currentQuestion, effectiveMcSelected, activeKey, recordTopicAttempt, recordSessionAnswer, refreshCounts]
  );

  // Hotkeys 1-4 for MC and Enter to proceed
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!currentQuestion || session?.lessonPhase === 'theory') return;
      if (cheatSheetOpen || e.ctrlKey || e.metaKey || e.altKey) return;
      const targetTag = (e.target as HTMLElement)?.tagName;
      const inInput = targetTag === 'INPUT' || targetTag === 'TEXTAREA';

      if (currentQuestion.type === 'mc' && effectiveMcSelected === null && !inInput) {
        if (['1', '2', '3', '4'].includes(e.key)) {
          const origIdx = mcOptionOrder[Number(e.key) - 1];
          if (origIdx !== undefined) {
            e.preventDefault();
            void handleMcSelect(origIdx);
          }
          return;
        }
      }

      if (
        e.key === 'Enter' &&
        !e.shiftKey &&
        !inInput &&
        targetTag !== 'BUTTON' &&
        targetTag !== 'A' &&
        canProceed
      ) {
        e.preventDefault();
        goNextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    currentQuestion,
    session?.lessonPhase,
    cheatSheetOpen,
    effectiveMcSelected,
    mcOptionOrder,
    canProceed,
    handleMcSelect,
    goNextQuestion,
  ]);

  if (!session) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900/60">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Активная сессия не выбрана</h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Выбери шаг в «Лесенке» или запусти «15 мин сегодня», чтобы начать тренировку.
        </p>
        <button
          type="button"
          onClick={() => setActiveTab('ladder')}
          className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          Перейти к «Лесенке»
        </button>
      </div>
    );
  }

  // GUIDED LESSON PHASE 1: THEORY
  if (session.lessonPhase === 'theory') {
    const activeTopic = theoryTabId || session.topics[0] || '';
    const theory = TOPIC_THEORY[activeTopic];

    return (
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-white px-4 py-3 dark:bg-slate-900">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Этап 1 из 2 · Теория урока
            </span>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">{session.title}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={endSession}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
            >
              Выйти
            </button>
            <button
              type="button"
              onClick={() => setLessonPhase('practice')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Play className="h-3.5 w-3.5" />
              <span>К практике ({session.questions.length} зад.) →</span>
            </button>
          </div>
        </div>

        {session.topics.length > 1 && (
          <div className="flex flex-wrap gap-1.5">
            {session.topics.map((tId) => (
              <button
                key={tId}
                type="button"
                onClick={() => setTheoryTabId(tId)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeTopic === tId
                    ? 'bg-indigo-600 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {TOPIC_CATALOG[tId]?.title ?? tId}
              </button>
            ))}
          </div>
        )}

        {theory && <TopicTheoryCard theory={theory} />}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setLessonPhase('practice')}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-indigo-500"
          >
            <Play className="h-4 w-4" />
            <span>Понятно, переходим к практике →</span>
          </button>
        </div>
      </div>
    );
  }

  // SUMMARY SCREEN
  if (!currentQuestion) {
    const total = session.infiniteMode
      ? session.answeredCount
      : session.answeredCount || session.questions.length;
    const accuracy = total > 0 ? Math.round((session.correctCount / total) * 100) : 0;
    const autoPassed = Boolean(session.stepId && accuracy >= 75);
    const isPerfect = !session.infiniteMode && accuracy === 100 && total > 0;
    const reward = session.lastSessionReward;

    return (
      <div
        className={`mx-auto max-w-2xl rounded-2xl border bg-white p-8 text-center shadow-lg dark:bg-slate-900 ${
          isPerfect ? 'border-amber-400/70' : 'border-emerald-500/30'
        }`}
      >
        <div
          className={`mx-auto flex h-12 w-12 items-center justify-center rounded-2xl ${
            isPerfect
              ? 'bg-amber-500/20 text-amber-400'
              : 'bg-emerald-500/15 text-emerald-500'
          }`}
        >
          <Award className="h-6 w-6" />
        </div>
        <h2 className="mt-3 text-2xl font-bold text-slate-900 dark:text-white">
          {session.infiniteMode
            ? '♾️ Бесконечная сессия завершена!'
            : isPerfect
              ? '👑 Идеально — 100%!'
              : 'Урок завершён!'}
        </h2>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{session.title}</p>

        {reward && (
          <div className="mt-3 inline-flex flex-wrap items-center justify-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
            <span>+{reward.earnedXp} XP заработано</span>
            {reward.isFirstPerfect && <span>· Бонус за первый 100%!</span>}
            {reward.isNewRecord && !reward.isFirstPerfect && <span>· Новый рекорд шага!</span>}
          </div>
        )}

        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] text-slate-500">Точность</p>
            <p
              className={`mt-1 text-xl font-bold ${
                isPerfect
                  ? 'text-amber-500 dark:text-amber-300'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {accuracy}%
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] text-slate-500">Верно</p>
            <p className="mt-1 text-xl font-bold text-slate-900 dark:text-white">
              {session.correctCount}/{total}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <p className="text-[11px] text-slate-500">
              {session.infiniteMode ? 'Лучшая серия' : 'Статус шага'}
            </p>
            <p className="mt-1 text-xs font-bold text-indigo-600 dark:text-indigo-300">
              {session.infiniteMode
                ? `🔥 ${session.bestCombo ?? 0} подряд`
                : isPerfect
                  ? '👑 Мастер (100%)'
                  : autoPassed
                    ? 'Засчитан (≥75%)'
                    : 'Можно повторить'}
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {session.infiniteMode ? (
            <button
              type="button"
              onClick={replaySession}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-4 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-200"
            >
              <span>♾️ Ещё заход</span>
            </button>
          ) : (
            !isPerfect && (
            <button
              type="button"
              onClick={async () => {
                if (session.stepId) {
                  const all = await getAllQuestions();
                  const seen = loadSeenQuestionIds();
                  const mcOnly = session.title.includes('(Тесты MC)');
                  const pool = all.filter(
                    (q) =>
                      (!mcOnly || q.type === 'mc') &&
                      q.topics.every((t) => session.topics.includes(t))
                  );
                  if (pool.length > session.questions.length) {
                    const fresh = mcOnly
                      ? [...pool]
                          .sort((a, b) => {
                            const aS = seen.has(a.id) ? 1 : 0;
                            const bS = seen.has(b.id) ? 1 : 0;
                            if (aS !== bS) return aS - bS;
                            return Math.random() - 0.5;
                          })
                          .slice(0, session.questions.length)
                      : pickBalancedLesson(pool, session.questions.length);
                    startSession({
                      title: session.title,
                      topics: session.topics,
                      questions: fresh,
                      blindMode: session.blindMode,
                      stepId: session.stepId,
                      isGuidedLesson: session.isGuidedLesson,
                      lessonPhase: 'practice',
                      blitzMode: session.blitzMode,
                    });
                    return;
                  }
                }
                replaySession();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/50 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-700 hover:bg-amber-500/25 dark:text-amber-200"
            >
              <span>👑 Перепройти на 100% (+75 XP)</span>
            </button>
            )
          )}
          {session.stepId && !autoPassed && (
            <button
              type="button"
              onClick={() => completeStep(session.stepId!)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Отметить шаг пройденным</span>
            </button>
          )}
          <button
            type="button"
            onClick={endSession}
            className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Вернуться к «Лесенке»
          </button>
        </div>
      </div>
    );
  }

  const handleAppealAnswer = async (
    exerciseType: 'mc' | 'cloze',
    userAnswer: string,
    referenceAnswers: string[],
    explanation: string
  ) => {
    if (!currentQuestion || appealLoading || effectiveAppealResult) return;
    const reqKey = activeKey;
    setAppealLoading(true);
    setAppealError('');
    try {
      const promptText = 'prompt' in currentQuestion ? currentQuestion.prompt : '';
      const res = await checkAlternativeAnswerViaGroq(
        {
          exerciseType,
          prompt: promptText,
          userAnswer,
          referenceAnswers,
          explanation,
        },
        setGroqKeys
      );
      if (activeKeyRef.current !== reqKey) return;
      setAppealResult(res);
      if (res.acceptable) {
        overrideAnswerToCorrect(currentQuestion.topics, currentQuestion.type);
        await markSrsResult(currentQuestion.id, true, { revertWrong: true });
        const inferred = inferErrorTagFromTopics(currentQuestion.topics);
        if (inferred) {
          await decrementCanonicalErrorTag(inferred.tag);
        }
        await refreshCounts();
        if (exerciseType === 'cloze') {
          setClozeResult({ correct: true });
        }
      }
    } catch (err) {
      if (activeKeyRef.current !== reqKey) return;
      setAppealError(err instanceof Error ? err.message : 'Ошибка проверки через Groq');
    } finally {
      if (activeKeyRef.current === reqKey) {
        setAppealLoading(false);
      }
    }
  };

  const handleCheckCloze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (currentQuestion.type !== 'cloze' || effectiveClozeResult !== null) return;
    const filled = clozeInputs.slice(0, clozeBlankCount).map((v) => v.trim());
    if (filled.some((v) => !v)) return;
    const submitted = clozeBlankCount > 1 ? filled.join(' / ') : filled[0];
    const isCorrect = isClozeMatch(submitted, currentQuestion.acceptedAnswers);
    setAnsweredKey(activeKey);
    setClozeResult({ correct: isCorrect });
    recordTopicAttempt(currentQuestion.topics, isCorrect, currentQuestion.type);
    recordSessionAnswer(isCorrect);
    markQuestionSeen(currentQuestion.id);
    if (!isCorrect) {
      const inferred = inferErrorTagFromTopics(currentQuestion.topics);
      if (inferred) {
        await recordCanonicalErrorTags([inferred], {
          userText: submitted,
          correctedText: currentQuestion.acceptedAnswers[0],
        });
      }
    }
    await markSrsResult(currentQuestion.id, isCorrect);
    await refreshCounts();
  };

  const getPromptContextAndRefs = (q: StoredQuestion) => {
    if (q.type === 'translation') {
      return {
        exerciseType: 'translation' as const,
        promptContext: q.ru,
        references: q.referenceAnswers,
      };
    }
    if (q.type === 'rewriting') {
      return {
        exerciseType: 'rewriting' as const,
        promptContext: `${q.sourceSentence} — Задача: ${q.instruction}`,
        references: q.referenceAnswers,
      };
    }
    if (q.type === 'micro_dialogue') {
      return {
        exerciseType: 'micro_dialogue' as const,
        promptContext: `${q.contextLabel}: "${q.incomingMessage}" (${q.taskHintRu})`,
        references: q.sampleAnswers,
      };
    }
    return null;
  };

  const handleCheckWithGroq = async () => {
    const info = getPromptContextAndRefs(currentQuestion);
    if (
      !info ||
      !textInput.trim() ||
      aiLoading ||
      effectiveAiResult !== null ||
      effectiveOfflineGraded !== null ||
      scoredKeyRef.current === activeKey
    ) {
      return;
    }

    const reqKey = activeKey;
    setAiLoading(true);
    setAiError('');
    try {
      const { result } = await evaluateActiveOutputViaGroq(
        {
          exerciseType: info.exerciseType,
          promptContext: info.promptContext,
          topics: currentQuestion.topics,
          references: info.references,
          userAnswer: textInput.trim(),
        },
        setGroqKeys
      );
      if (activeKeyRef.current !== reqKey) return;
      setAnsweredKey(reqKey);
      setAiResult(result);
      if (scoredKeyRef.current !== reqKey) {
        scoredKeyRef.current = reqKey;
        const passed = result.status === 'perfect' || result.status === 'acceptable';
        recordTopicAttempt(currentQuestion.topics, passed, currentQuestion.type);
        recordSessionAnswer(passed);
        markQuestionSeen(currentQuestion.id);
        await markSrsResult(currentQuestion.id, passed);
        await refreshCounts();
      }
    } catch (err) {
      if (activeKeyRef.current !== reqKey) return;
      setAiError(err instanceof Error ? err.message : 'Ошибка проверки через Groq');
    } finally {
      if (activeKeyRef.current === reqKey) {
        setAiLoading(false);
      }
    }
  };

  const handleSaveToJournal = async () => {
    const info = getPromptContextAndRefs(currentQuestion);
    if (!info || !textInput.trim()) return;
    await saveJournalEntry({
      id: `j_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
      topics: currentQuestion.topics,
      sourceMode: info.exerciseType === 'micro_dialogue' ? 'micro_dialogue' : 'translation',
      promptContext: info.promptContext,
      userText: textInput.trim(),
      status: aiResult ? 'reviewed_groq' : 'unreviewed',
      aiFeedback: aiResult ?? undefined,
    });
    setSavedToJournal(true);
    await refreshCounts();
  };

  const handleCopyForExternalAi = async () => {
    const info = getPromptContextAndRefs(currentQuestion);
    if (!info) return;
    const prompt = buildExternalBatchReviewPrompt([
      {
        userText: textInput.trim() || '(ответ ещё не написан)',
        topics: currentQuestion.topics,
        promptContext: info.promptContext,
      },
    ]);
    await navigator.clipboard.writeText(prompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2000);
  };

  const typeLabels: Record<StoredQuestion['type'], string> = {
    translation: 'Перевод RU → EN',
    micro_dialogue: 'Micro-Dialogue (ответ на реплику)',
    rewriting: 'Rewriting (трансформация)',
    cloze: 'Cloze (раскрой скобки)',
    mc: 'Разминка (выбор варианта)',
  };

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Session Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900/70">
        <div>
          <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {session.title}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {session.infiniteMode ? (
              <>
                Решено: {session.answeredCount} · Точность:{' '}
                {session.answeredCount > 0
                  ? Math.round((session.correctCount / session.answeredCount) * 100)
                  : 100}
                % · Серия: 🔥 {session.comboStreak ?? 0} ·{' '}
              </>
            ) : (
              <>Задание {session.currentIndex + 1} из {session.questions.length} · </>
            )}
            <span className="font-medium text-slate-800 dark:text-slate-200">
              {typeLabels[currentQuestion.type]}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleBlitzMode}
            title="Блиц 15 секунд на ответ (убирает ступор перед речью)"
            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
              session.blitzMode
                ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                : 'border-slate-300 bg-slate-50 text-slate-700 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            <span>Блиц 15с</span>
          </button>

          <button
            type="button"
            onClick={() => setBlindOverride(!isBlind)}
            title="Скрывать/показывать подсказку темы"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {isBlind ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{isBlind ? 'Вслепую' : 'С темой'}</span>
          </button>

          <button
            type="button"
            onClick={() => setCheatSheetOpen(true)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-700 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <HelpCircle className="h-3.5 w-3.5 text-amber-500" />
            <span>Шпаргалка</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              await deleteQuestionById(currentQuestion.id);
              await deleteSrsRecord(currentQuestion.id);
              resetLocalQuestionState();
              removeQuestionFromSession(currentQuestion.id);
              await refreshCounts();
            }}
            title="Удалить битый/неподходящий вопрос из базы"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-500 hover:border-rose-500 hover:text-rose-500 dark:border-slate-700 dark:text-slate-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>

          {session.infiniteMode ? (
            <button
              type="button"
              onClick={finishInfiniteSession}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Завершить и забрать итог
            </button>
          ) : (
            <button
              type="button"
              onClick={endSession}
              className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-500 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white"
            >
              Выйти
            </button>
          )}
        </div>
      </div>

      {/* Speed Blitz Countdown Bar */}
      {session.blitzMode && !isQuestionAnswered && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-50/70 px-3.5 py-2 dark:bg-amber-950/20">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-amber-700 dark:text-amber-300">
              {blitzLeft > 0 ? `Блиц-таймер: ${blitzLeft} сек.` : 'Время вышло — дописывай и проверяй!'}
            </span>
            <span className="text-[11px] text-slate-500">Цель: отвечать не зависая</span>
          </div>
          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div
              className={`h-full transition-all duration-1000 ${
                blitzLeft <= 4 ? 'bg-rose-500' : 'bg-amber-500'
              }`}
              style={{ width: `${(blitzLeft / BLITZ_SECONDS) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Topic Tags (hidden in blind mode until answered) */}
      {(!isBlind || isQuestionAnswered) && (
        <div className="flex flex-wrap gap-1.5">
          {currentQuestion.topics.map((t) => (
            <span
              key={t}
              className="rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300"
            >
              {TOPIC_CATALOG[t]?.title ?? t}
            </span>
          ))}
          <span className="rounded-md border border-slate-300 bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
            {currentQuestion.level}
          </span>
        </div>
      )}

      {/* Main Exercise Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl dark:border-slate-800 dark:bg-slate-900">
        {/* 1. MULTIPLE CHOICE */}
        {currentQuestion.type === 'mc' && (
          <div className="space-y-4">
            <p className="text-lg font-medium leading-relaxed text-slate-900 dark:text-white">
              {currentQuestion.prompt}
            </p>
            <div className="grid gap-2.5">
              {mcOptionOrder.map((origIdx, displayIdx) => {
                const opt = currentQuestion.options[origIdx];
                const chosen = effectiveMcSelected === origIdx;
                const isCorrect = origIdx === currentQuestion.correctIndex;
                let style =
                  'border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-200';
                if (effectiveMcSelected !== null) {
                  if (isCorrect) {
                    style =
                      'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-500/15 dark:text-emerald-200';
                  } else if (chosen) {
                    style =
                      'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-500/15 dark:text-rose-200';
                  } else {
                    style =
                      'border-slate-200 bg-slate-50/50 text-slate-400 dark:border-slate-800 dark:bg-slate-950/40 dark:text-slate-500';
                  }
                }
                return (
                  <button
                    key={origIdx}
                    type="button"
                    disabled={effectiveMcSelected !== null}
                    onClick={() => handleMcSelect(origIdx)}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition ${style}`}
                  >
                    <span>
                      <span className="mr-2.5 font-mono text-xs text-slate-400">
                        [{displayIdx + 1}]
                      </span>
                      {opt}
                    </span>
                    {effectiveMcSelected !== null && isCorrect && (
                      <Check className="h-4 w-4 text-emerald-500" />
                    )}
                    {effectiveMcSelected !== null && chosen && !isCorrect && (
                      <X className="h-4 w-4 text-rose-500" />
                    )}
                  </button>
                );
              })}
            </div>

            {effectiveMcSelected !== null && (
              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                {effectiveMcSelected !== currentQuestion.correctIndex ? (
                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-rose-500/30 bg-rose-50 p-3.5 dark:bg-rose-950/25">
                      <p className="text-xs font-bold text-rose-700 dark:text-rose-300">
                        Почему твой вариант «{currentQuestion.options[effectiveMcSelected]}» не подходит:
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                        {
                          currentQuestion.optionExplanations[
                            String(effectiveMcSelected) as '0' | '1' | '2' | '3'
                          ]
                        }
                      </p>
                    </div>
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 p-3.5 dark:bg-emerald-950/25">
                      <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        Почему «{currentQuestion.options[currentQuestion.correctIndex]}» — правильно:
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                        {currentQuestion.correctExplanation}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 p-3.5 dark:bg-emerald-950/25">
                    <p className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      Точно в цель!
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {currentQuestion.correctExplanation}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <TTSButton
                      text={fillPromptBlanks(
                        currentQuestion.prompt,
                        currentQuestion.options[currentQuestion.correctIndex]
                      )}
                      label="Озвучить верную фразу"
                    />
                    <button
                      type="button"
                      onClick={() => setShowOtherMc((v) => !v)}
                      className="text-xs text-slate-500 underline hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                    >
                      {showOtherMc ? 'Скрыть остальные варианты' : 'Разбор всех 4 вариантов'}
                    </button>
                    {effectiveMcSelected !== currentQuestion.correctIndex &&
                      effectiveAppealResult === null && (
                        <button
                          type="button"
                          disabled={appealLoading}
                          onClick={() =>
                            void handleAppealAnswer(
                              'mc',
                              currentQuestion.options[effectiveMcSelected],
                              [currentQuestion.options[currentQuestion.correctIndex]],
                              currentQuestion.correctExplanation
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-purple-500/40 bg-purple-500/10 px-2.5 py-1 text-xs font-semibold text-purple-700 hover:bg-purple-500/20 disabled:opacity-50 dark:text-purple-300"
                        >
                          <Sparkles className="h-3 w-3" />
                          <span>{appealLoading ? 'Проверяю...' : '⚖️ Спорно? Проверить через Groq'}</span>
                        </button>
                      )}
                  </div>

                  <button
                    type="button"
                    onClick={goNextQuestion}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    <span>Дальше</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {appealError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{appealError}</p>
                )}
                {effectiveAppealResult && (
                  <div
                    className={`space-y-1 rounded-xl border p-3.5 text-xs ${
                      effectiveAppealResult.acceptable
                        ? 'border-emerald-500/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                        : 'border-amber-500/40 bg-amber-50 text-amber-900 dark:bg-amber-950/25 dark:text-amber-200'
                    }`}
                  >
                    <p className="font-bold">
                      {effectiveAppealResult.acceptable
                        ? '✓ Засчитано через ИИ! Очко возвращено в статистику.'
                        : 'ИИ подтвердил ошибку:'}
                    </p>
                    <p>{effectiveAppealResult.verdictRu}</p>
                    {effectiveAppealResult.nuanceRu && (
                      <p className="text-slate-600 dark:text-slate-300">
                        {effectiveAppealResult.nuanceRu}
                      </p>
                    )}
                  </div>
                )}

                {showOtherMc && (
                  <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60">
                    {mcOptionOrder.map((origIdx) => (
                      <div key={origIdx} className="text-slate-700 dark:text-slate-300">
                        <strong className="text-indigo-600 dark:text-indigo-300">
                          {currentQuestion.options[origIdx]}:
                        </strong>{' '}
                        {currentQuestion.optionExplanations[String(origIdx) as '0' | '1' | '2' | '3']}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 2. CLOZE */}
        {currentQuestion.type === 'cloze' && (
          <div className="space-y-4">
            <p className="text-lg font-medium leading-relaxed text-slate-900 dark:text-white">
              {currentQuestion.prompt}
            </p>
            <form onSubmit={handleCheckCloze} className="space-y-2.5">
              {clozeBlankCount === 1 ? (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    disabled={effectiveClozeResult !== null}
                    value={clozeInputs[0] ?? ''}
                    onChange={(e) => setClozeInputs([e.target.value])}
                    placeholder="Впиши форму глагола..."
                    className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                  {effectiveClozeResult === null && (
                    <button
                      type="submit"
                      disabled={!(clozeInputs[0] ?? '').trim()}
                      className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                    >
                      Проверить
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {Array.from({ length: clozeBlankCount }, (_, idx) => (
                      <div key={idx}>
                        <label className="mb-1 block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          Пропуск {idx + 1}
                        </label>
                        <input
                          type="text"
                          disabled={effectiveClozeResult !== null}
                          value={clozeInputs[idx] ?? ''}
                          onChange={(e) =>
                            setClozeInputs((prev) => {
                              const next = [...prev];
                              next[idx] = e.target.value;
                              return next;
                            })
                          }
                          placeholder={`${idx + 1}-й пропуск...`}
                          className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                        />
                      </div>
                    ))}
                  </div>
                  {effectiveClozeResult === null && (
                    <button
                      type="submit"
                      disabled={clozeInputs.slice(0, clozeBlankCount).some((v) => !v.trim())}
                      className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                    >
                      Проверить
                    </button>
                  )}
                </div>
              )}
            </form>

            {effectiveClozeResult !== null && (
              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div
                  className={`rounded-xl border p-3.5 ${
                    effectiveClozeResult.correct
                      ? 'border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/25'
                      : 'border-rose-500/30 bg-rose-50 dark:bg-rose-950/25'
                  }`}
                >
                  <p
                    className={`text-xs font-bold ${
                      effectiveClozeResult.correct
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {effectiveClozeResult.correct
                      ? 'Верно!'
                      : `Не совсем. Эталон: ${currentQuestion.acceptedAnswers.join('  или  ')}`}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {currentQuestion.explanation}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <TTSButton
                      text={fillPromptBlanks(
                        currentQuestion.prompt,
                        currentQuestion.acceptedAnswers[0]
                      )}
                      label="Озвучить"
                    />
                    {!effectiveClozeResult.correct && effectiveAppealResult === null && (
                      <button
                        type="button"
                        disabled={appealLoading}
                        onClick={() => {
                          const filled = clozeInputs.slice(0, clozeBlankCount).map((v) => v.trim());
                          const submitted = clozeBlankCount > 1 ? filled.join(' / ') : filled[0];
                          void handleAppealAnswer(
                            'cloze',
                            submitted,
                            currentQuestion.acceptedAnswers,
                            currentQuestion.explanation
                          );
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-purple-500/40 bg-purple-500/10 px-2.5 py-1 text-xs font-semibold text-purple-700 hover:bg-purple-500/20 disabled:opacity-50 dark:text-purple-300"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{appealLoading ? 'Проверяю...' : '⚖️ Спорно? Проверить через Groq'}</span>
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={goNextQuestion}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
                  >
                    <span>Дальше</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>

                {appealError && (
                  <p className="text-xs text-rose-600 dark:text-rose-400">{appealError}</p>
                )}
                {effectiveAppealResult && (
                  <div
                    className={`space-y-1 rounded-xl border p-3.5 text-xs ${
                      effectiveAppealResult.acceptable
                        ? 'border-emerald-500/40 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200'
                        : 'border-amber-500/40 bg-amber-50 text-amber-900 dark:bg-amber-950/25 dark:text-amber-200'
                    }`}
                  >
                    <p className="font-bold">
                      {effectiveAppealResult.acceptable
                        ? '✓ Засчитано через ИИ! Очко возвращено в статистику.'
                        : 'ИИ подтвердил ошибку:'}
                    </p>
                    <p>{effectiveAppealResult.verdictRu}</p>
                    {effectiveAppealResult.nuanceRu && (
                      <p className="text-slate-600 dark:text-slate-300">
                        {effectiveAppealResult.nuanceRu}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 3. TRANSLATION / REWRITING / MICRO_DIALOGUE */}
        {(currentQuestion.type === 'translation' ||
          currentQuestion.type === 'rewriting' ||
          currentQuestion.type === 'micro_dialogue') && (
          <div className="space-y-4">
            {currentQuestion.type === 'translation' && (
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Переведи на английский:
                </p>
                <p className="mt-1.5 text-lg font-medium leading-relaxed text-slate-900 dark:text-white">
                  {currentQuestion.ru}
                </p>
              </div>
            )}

            {currentQuestion.type === 'rewriting' && (
              <div className="space-y-2">
                <p className="text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Трансформируй предложение:
                </p>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-base font-medium text-slate-900 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-100">
                  {currentQuestion.sourceSentence}
                </div>
                <p className="text-sm font-medium text-amber-600 dark:text-amber-300">
                  Задача: {currentQuestion.instruction}
                </p>
              </div>
            )}

            {currentQuestion.type === 'micro_dialogue' && (
              <div className="space-y-2">
                <span className="inline-block rounded-md border border-indigo-500/30 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                  {currentQuestion.contextLabel}
                </span>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-base text-slate-900 dark:border-slate-700 dark:bg-slate-950/80 dark:text-slate-100">
                  «{currentQuestion.incomingMessage}»
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  {currentQuestion.taskHintRu}
                </p>
              </div>
            )}

            <textarea
              rows={3}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Напиши свой вариант на английском или надиктуй голосом..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />

            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Чек-лист перед отправкой: артикли (<span className="font-mono">a / the / ∅</span>) ·{' '}
              <span className="font-mono">-s / has</span> · формы <span className="font-mono">V2 / V3</span>
            </p>

            {speechNotice && <p className="text-xs text-amber-500">{speechNotice}</p>}

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <MicButton
                  key={activeKey}
                  onTranscript={(txt) =>
                    setTextInput((prev) => (prev.trim() ? `${prev.trim()} ${txt}` : txt))
                  }
                  onStatusMessage={setSpeechNotice}
                />

                <button
                  type="button"
                  disabled={
                    aiLoading ||
                    !textInput.trim() ||
                    effectiveAiResult !== null ||
                    effectiveOfflineGraded !== null
                  }
                  onClick={handleCheckWithGroq}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{aiLoading ? 'Проверяю через Groq...' : 'Проверить через Groq'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAnsweredKey(activeKey);
                    setOfflineRevealed(true);
                  }}
                  className="rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Показать эталон
                </button>

                <button
                  type="button"
                  onClick={handleCopyForExternalAi}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:border-indigo-500 dark:border-slate-700 dark:text-slate-300"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copiedPrompt ? 'Скопировано!' : 'Для внеш. ИИ'}</span>
                </button>
              </div>

              {textInput.trim() && (
                <button
                  type="button"
                  disabled={savedToJournal}
                  onClick={handleSaveToJournal}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-600 hover:border-emerald-500 disabled:text-emerald-600 dark:border-slate-700 dark:text-slate-300 dark:disabled:text-emerald-400"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  <span>{savedToJournal ? 'В дневнике' : 'Сохранить в дневник'}</span>
                </button>
              )}
            </div>

            {aiError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-50 p-3 text-xs text-rose-700 dark:bg-rose-950/30 dark:text-rose-200">
                {aiError}
              </div>
            )}

            {/* Groq Evaluation Result */}
            {effectiveAiResult && (
              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <div
                  className={`rounded-xl border p-4 ${
                    effectiveAiResult.status === 'perfect' ||
                    effectiveAiResult.status === 'acceptable'
                      ? 'border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/20'
                      : 'border-amber-500/30 bg-amber-50 dark:bg-amber-950/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-300">
                      Разбор от Groq ({AI_STATUS_LABELS[effectiveAiResult.status] ?? effectiveAiResult.status})
                    </span>
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-bold text-white">
                      {effectiveAiResult.score}/100
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    <div>
                      <strong className="text-indigo-600 dark:text-indigo-300">Выбор времени:</strong>
                      <MarkdownText text={effectiveAiResult.tenseFeedbackRu} className="mt-0.5" />
                    </div>
                    <div>
                      <strong className="text-slate-900 dark:text-slate-300">
                        Грамматика и лексика:
                      </strong>
                      <MarkdownText text={effectiveAiResult.grammarFeedbackRu} className="mt-0.5" />
                    </div>
                    <div className="rounded-lg bg-white p-2.5 dark:bg-slate-950/70">
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Твой исправленный вариант:
                      </p>
                      <p className="mt-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                        {effectiveAiResult.correctedUserVersion}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white p-2.5 dark:bg-slate-950/70">
                      <div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Как сказал бы носитель:
                        </p>
                        <p className="mt-0.5 font-medium text-indigo-700 dark:text-indigo-200">
                          {effectiveAiResult.nativeVersion}
                        </p>
                      </div>
                      <TTSButton text={effectiveAiResult.nativeVersion} label="Shadowing" />
                    </div>
                  </div>

                  <FollowUpChat
                    promptContext={getPromptContextAndRefs(currentQuestion)?.promptContext ?? ''}
                    userAnswer={textInput}
                    previousFeedbackSummary={`${effectiveAiResult.tenseFeedbackRu} ${effectiveAiResult.grammarFeedbackRu}`}
                  />
                </div>
              </div>
            )}

            {/* Offline Reference Fallback */}
            {effectiveOfflineRevealed && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-700 dark:bg-slate-950/70">
                <p className="font-bold text-slate-800 dark:text-slate-200">Эталон / ориентир:</p>
                <ul className="mt-1.5 list-disc space-y-1 pl-4 text-emerald-700 dark:text-emerald-300">
                  {(currentQuestion.type === 'micro_dialogue'
                    ? currentQuestion.sampleAnswers
                    : currentQuestion.referenceAnswers
                  ).map((ans, idx) => (
                    <li key={idx} className="flex items-center justify-between gap-2">
                      <span>{ans}</span>
                      <TTSButton text={ans} label="Слушать" />
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-slate-600 dark:text-slate-300">
                  {currentQuestion.type === 'translation'
                    ? currentQuestion.tenseLogicHint
                    : currentQuestion.type === 'rewriting'
                      ? currentQuestion.explanation
                      : currentQuestion.taskHintRu}
                </p>
                {!effectiveAiResult && (
                  <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Самооценка (для статистики и SRS):
                    </span>
                    <button
                      type="button"
                      disabled={effectiveOfflineGraded !== null || aiLoading || effectiveAiResult !== null}
                      onClick={async () => {
                        if (scoredKeyRef.current === activeKey) return;
                        scoredKeyRef.current = activeKey;
                        setAnsweredKey(activeKey);
                        setOfflineGraded(true);
                        recordTopicAttempt(currentQuestion.topics, true, currentQuestion.type);
                        recordSessionAnswer(true);
                        await markSrsResult(currentQuestion.id, true);
                        await refreshCounts();
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                        effectiveOfflineGraded === true
                          ? 'border-emerald-500 bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                          : 'border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 disabled:opacity-40 dark:text-emerald-300'
                      }`}
                    >
                      Ответил верно
                    </button>
                    <button
                      type="button"
                      disabled={effectiveOfflineGraded !== null || aiLoading || effectiveAiResult !== null}
                      onClick={async () => {
                        if (scoredKeyRef.current === activeKey) return;
                        scoredKeyRef.current = activeKey;
                        setAnsweredKey(activeKey);
                        setOfflineGraded(false);
                        recordTopicAttempt(currentQuestion.topics, false, currentQuestion.type);
                        recordSessionAnswer(false);
                        await markSrsResult(currentQuestion.id, false);
                        await refreshCounts();
                      }}
                      className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                        effectiveOfflineGraded === false
                          ? 'border-rose-500 bg-rose-500/20 text-rose-700 dark:text-rose-300'
                          : 'border-rose-500/40 text-rose-700 hover:bg-rose-500/10 disabled:opacity-40 dark:text-rose-300'
                      }`}
                    >
                      Ошибся
                    </button>
                  </div>
                )}
              </div>
            )}

            {(effectiveAiResult !== null || effectiveOfflineRevealed) && (
              <div className="flex flex-col items-end gap-1.5">
                {effectiveOfflineRevealed && !effectiveAiResult && effectiveOfflineGraded === null && (
                  <p className="text-[11px] text-amber-600 dark:text-amber-400">
                    Сначала выбери самооценку выше («Ответил верно» или «Ошибся»)
                  </p>
                )}
                <button
                  type="button"
                  disabled={
                    effectiveOfflineRevealed && !effectiveAiResult && effectiveOfflineGraded === null
                  }
                  onClick={goNextQuestion}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <span>Следующее задание</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
