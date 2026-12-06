import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Play,
  RotateCcw,
  Target,
  TrendingDown,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ALL_TOPIC_IDS, TOPIC_CATALOG } from '../../data/curriculum';
import { getAllErrorLogs, getAllQuestions, getAllSrsRecords } from '../../services/db';
import { resetErrorLogs } from '../../services/errorLogService';
import { getDueSrsQuestionIds } from '../../services/srsService';
import { useAppStore } from '../../stores/useAppStore';
import type { StoredQuestion } from '../../types/questions';
import type { ErrorLogEntry, SrsRecord } from '../../types/storage';
import { pickBalancedLesson } from '../../utils/sessionPicker';

const MODE_LABELS: Record<string, string> = {
  translation: 'Перевод RU → EN',
  micro_dialogue: 'Micro-Dialogue',
  rewriting: 'Rewriting',
  cloze: 'Cloze (скобки)',
  mc: 'Разминка MC',
  free_writing: 'Свободное письмо',
};

function pluralAttempts(n: number): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (mod100 >= 11 && mod100 <= 14) return `${n} попыток`;
  if (mod10 === 1) return `${n} попытка`;
  if (mod10 >= 2 && mod10 <= 4) return `${n} попытки`;
  return `${n} попыток`;
}

export function MistakesView() {
  const settings = useAppStore((s) => s.settings);
  const startSession = useAppStore((s) => s.startSession);
  const refreshCounts = useAppStore((s) => s.refreshCounts);

  const [dueQuestions, setDueQuestions] = useState<StoredQuestion[]>([]);
  const [srsAll, setSrsAll] = useState<SrsRecord[]>([]);
  const [errorLogs, setErrorLogs] = useState<ErrorLogEntry[]>([]);
  const [onlyWithErrors, setOnlyWithErrors] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadData = async () => {
    const [dueIds, allQ, allSrs, logs] = await Promise.all([
      getDueSrsQuestionIds(),
      getAllQuestions(),
      getAllSrsRecords(),
      getAllErrorLogs(),
    ]);
    const existingIds = new Set(allQ.map((q) => q.id));
    setDueQuestions(allQ.filter((q) => dueIds.includes(q.id)));
    setSrsAll(allSrs.filter((r) => existingIds.has(r.questionId)));
    setErrorLogs(logs);
  };

  useEffect(() => {
    void loadData();
  }, []);

  const analytics = useMemo(() => {
    const topicRows = ALL_TOPIC_IDS.map((id) => {
      const stat = settings.topicStats[id];
      const attempts = stat?.attempts ?? 0;
      const correct = stat?.correct ?? 0;
      const errors = Math.max(0, attempts - correct);
      const accuracy = attempts > 0 ? Math.round((correct / attempts) * 100) : null;
      return {
        id,
        title: TOPIC_CATALOG[id].title,
        shortTitle: TOPIC_CATALOG[id].shortTitle,
        attempts,
        correct,
        errors,
        accuracy,
      };
    });

    const practicedTopics = topicRows.filter((r) => r.attempts > 0);
    const totalAttempts = practicedTopics.reduce((acc, r) => acc + r.attempts, 0);
    const totalCorrect = practicedTopics.reduce((acc, r) => acc + r.correct, 0);
    const totalTopicErrors = practicedTopics.reduce((acc, r) => acc + r.errors, 0);
    const overallAccuracy =
      totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

    // Sort weakest first: most errors, then lowest accuracy
    const sortedTopics = [...topicRows].sort((a, b) => {
      if (a.attempts === 0 && b.attempts === 0) return 0;
      if (a.attempts === 0) return 1;
      if (b.attempts === 0) return -1;
      if (b.errors !== a.errors) return b.errors - a.errors;
      return (a.accuracy ?? 100) - (b.accuracy ?? 100);
    });

    const topProblemTopic = sortedTopics.find((t) => t.errors > 0) ?? null;
    const totalPatternHits = errorLogs.reduce((acc, e) => acc + e.count, 0);
    const topPattern = errorLogs[0] ?? null;

    const modeRows = Object.entries(settings.modeStats ?? {})
      .map(([mode, stat]) => {
        const errorRate =
          stat.attempts > 0 ? Math.round((stat.errors / stat.attempts) * 100) : 0;
        const accuracy = 100 - errorRate;
        return {
          mode,
          label: MODE_LABELS[mode] ?? mode,
          attempts: stat.attempts,
          errors: stat.errors,
          errorRate,
          accuracy,
        };
      })
      .sort((a, b) => b.errorRate - a.errorRate);

    return {
      overallAccuracy,
      totalAttempts,
      totalTopicErrors,
      sortedTopics,
      topProblemTopic,
      totalPatternHits,
      topPattern,
      modeRows,
    };
  }, [settings.topicStats, settings.modeStats, errorLogs]);

  const handleStartSrs = () => {
    if (dueQuestions.length === 0) return;
    const topics = Array.from(new Set(dueQuestions.flatMap((q) => q.topics)));
    startSession({
      title: 'Работа над ошибками (SRS)',
      topics,
      questions: dueQuestions,
      blindMode: true,
    });
  };

  const handleStartTargetedPractice = async () => {
    const weakTopics = analytics.sortedTopics
      .filter((t) => t.errors > 0)
      .slice(0, 3)
      .map((t) => t.id);

    const targetTopics =
      weakTopics.length > 0 ? weakTopics : ['past_simple', 'present_perfect'];

    const allQ = await getAllQuestions();
    const matching = allQ.filter((q) => q.topics.some((t) => targetTopics.includes(t)));
    const picked = pickBalancedLesson(matching, 8);
    if (picked.length > 0) {
      startSession({
        title: 'Прицельная тренировка слабых мест',
        topics: targetTopics,
        questions: picked,
        blindMode: true,
      });
    } else {
      setStatusMsg('В локальной базе пока нет заданий для выбранных тем.');
    }
  };

  const handleStartWeakTopic = async (topicId: string) => {
    const allQ = await getAllQuestions();
    const matching = allQ.filter((q) => q.topics.includes(topicId));
    const picked = pickBalancedLesson(matching, 8);
    if (picked.length > 0) {
      startSession({
        title: `Отработка: ${TOPIC_CATALOG[topicId]?.title ?? topicId}`,
        topics: [topicId],
        questions: picked,
        blindMode: false,
      });
    } else {
      setStatusMsg('В локальной базе пока нет заданий по этой теме.');
    }
  };

  const handleResetErrors = async () => {
    await resetErrorLogs();
    await loadData();
    await refreshCounts();
  };

  const visibleTopics = onlyWithErrors
    ? analytics.sortedTopics.filter((t) => t.errors > 0)
    : analytics.sortedTopics;

  return (
    <div className="space-y-6">
      {/* Top 4 KPI Summary Cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Общая точность</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
            {analytics.overallAccuracy !== null ? `${analytics.overallAccuracy}%` : '—'}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Всего ответов по темам: {analytics.totalAttempts}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Зафиксировано ошибок</span>
            <TrendingDown className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400">
            {analytics.totalPatternHits}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Ошибок по темам: {analytics.totalTopicErrors} · В очереди SRS: {dueQuestions.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Самая проблемная тема</span>
            <Target className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 truncate text-base font-bold text-amber-600 dark:text-amber-300">
            {analytics.topProblemTopic ? analytics.topProblemTopic.shortTitle : 'Пока нет данных'}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {analytics.topProblemTopic
              ? `Ошибок: ${analytics.topProblemTopic.errors} · Точность ${analytics.topProblemTopic.accuracy}%`
              : 'Появится после первых ошибок'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Главный паттерн промахов</span>
            <AlertTriangle className="h-4 w-4 text-rose-500" />
          </div>
          <p className="mt-2 line-clamp-2 text-xs font-bold text-slate-900 dark:text-white">
            {analytics.topPattern ? analytics.topPattern.labelRu : 'Пока нет данных'}
          </p>
          {analytics.topPattern && analytics.totalPatternHits > 0 && (
            <p className="mt-1 text-[11px] text-rose-500 dark:text-rose-300">
              ×{analytics.topPattern.count} (
              {Math.round((analytics.topPattern.count / analytics.totalPatternHits) * 100)}% всех
              ошибок)
            </p>
          )}
        </div>
      </div>

      {/* Section 1: Where You Make Mistakes Most (Pattern Share Bar Chart) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
              <BarChart3 className="h-4 w-4 text-indigo-500" />
              <span>Где ты ошибаешься чаще всего (доля в % от всех ошибок)</span>
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Собирается автоматически из разборов Groq, а также из ошибок в MC и Cloze.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleStartTargetedPractice}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              <Play className="h-3.5 w-3.5" />
              <span>Тренировка слабых мест (8 заданий)</span>
            </button>

            {errorLogs.length > 0 && (
              <button
                type="button"
                onClick={handleResetErrors}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-600 hover:border-rose-500 hover:text-rose-500 dark:border-slate-700 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Сбросить</span>
              </button>
            )}
          </div>
        </div>

        {statusMsg && (
          <div className="mb-3 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 text-xs text-indigo-700 dark:text-indigo-200">
            {statusMsg}
          </div>
        )}

        {errorLogs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-800">
            Статистика паттернов пока пустая. Пройди несколько переводов или тестов — как только
            появится ошибка, здесь отобразится точный рейтинг слабых мест с примерами.
          </p>
        ) : (
          <div className="space-y-3">
            {errorLogs.map((item) => {
              const sharePct =
                analytics.totalPatternHits > 0
                  ? Math.round((item.count / analytics.totalPatternHits) * 100)
                  : 0;
              return (
                <div
                  key={item.tag}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.labelRu}
                      </span>
                      <span className="ml-2 font-mono text-[10px] text-slate-400">
                        {item.tag}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-rose-600 dark:text-rose-400">
                        {sharePct}%
                      </span>
                      <span className="rounded-md bg-rose-500/15 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-300">
                        ×{item.count}
                      </span>
                    </div>
                  </div>

                  {/* Share Progress Bar */}
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all"
                      style={{ width: `${Math.max(4, sharePct)}%` }}
                    />
                  </div>

                  {item.lastExample && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                      <span>Последний пример:</span>
                      <span className="rounded bg-rose-500/10 px-1.5 py-0.5 text-rose-600 line-through dark:text-rose-300">
                        {item.lastExample.userText}
                      </span>
                      <span>→</span>
                      <span className="rounded bg-emerald-500/10 px-1.5 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                        {item.lastExample.correctedText}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Accuracy by Exercise Mode */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
        <h3 className="mb-1 text-base font-bold text-slate-900 dark:text-white">
          Процент ошибок по типам заданий
        </h3>
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          Сравнивай пассивное узнавание (MC) с активным выводом (перевод, диалоги, Cloze).
        </p>

        {analytics.modeRows.length === 0 ? (
          <p className="text-xs text-slate-500">Пока нет завершённых попыток по режимам.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {analytics.modeRows.map((m) => (
              <div
                key={m.mode}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {m.label}
                  </span>
                  <span className="text-[11px] text-slate-500">{pluralAttempts(m.attempts)}</span>
                </div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-lg font-bold text-rose-600 dark:text-rose-400">
                    {m.errorRate}% ошибок
                  </span>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400">
                    точность {m.accuracy}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${m.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 3: Topic Rating (Weakest to Strongest) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Рейтинг тем: от самых слабых к уверенным
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Сверху показаны темы с наибольшим числом ошибок и самой низкой точностью.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <input
              type="checkbox"
              checked={onlyWithErrors}
              onChange={(e) => setOnlyWithErrors(e.target.checked)}
            />
            <span>Только с ошибками</span>
          </label>
        </div>

        {visibleTopics.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500 dark:border-slate-800">
            Пока нет тем с зафиксированными ошибками.
          </p>
        ) : (
          <div className="grid items-start gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {visibleTopics.map((t) => {
              const barColor =
                t.accuracy === null
                  ? 'bg-slate-400'
                  : t.accuracy >= 85
                    ? 'bg-emerald-500'
                    : t.accuracy >= 60
                      ? 'bg-amber-500'
                      : 'bg-rose-500';

              return (
                <div
                  key={t.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                      {t.shortTitle}
                    </span>
                    {t.accuracy !== null ? (
                      <span
                        className={`font-bold ${
                          t.accuracy >= 85
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : t.accuracy >= 60
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {t.accuracy}% ({t.errors} ош.)
                      </span>
                    ) : (
                      <span className="text-slate-400">Нет попыток</span>
                    )}
                  </div>

                  {t.accuracy !== null && (
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className={`h-full ${barColor}`} style={{ width: `${t.accuracy}%` }} />
                    </div>
                  )}

                  {t.errors > 0 && (
                    <button
                      type="button"
                      onClick={() => handleStartWeakTopic(t.id)}
                      className="mt-2.5 inline-flex items-center justify-center gap-1 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-600 hover:bg-indigo-500/20 dark:text-indigo-300"
                    >
                      <Play className="h-3 w-3" />
                      <span>Отработать тему</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 4: Session History Chart */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          История тренировок (последние сессии)
        </h3>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Динамика точности по завершённым урокам и тренировкам.
        </p>

        {(settings.sessionHistory ?? []).length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            Заверши первый урок, чтобы увидеть график прогресса.
          </p>
        ) : (
          <div className="mt-4 flex items-end gap-2 overflow-x-auto pb-1">
            {(settings.sessionHistory ?? []).slice(-14).map((sess) => {
              const barColor =
                sess.accuracy >= 85
                  ? 'bg-emerald-500'
                  : sess.accuracy >= 60
                    ? 'bg-amber-500'
                    : 'bg-rose-500';
              return (
                <div
                  key={sess.id}
                  title={`${sess.title}: ${sess.accuracy}% (${sess.correct}/${sess.total})`}
                  className="flex min-w-[44px] flex-1 flex-col items-center gap-1"
                >
                  <span className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                    {sess.accuracy}%
                  </span>
                  <div className="flex h-20 w-full items-end rounded-lg bg-slate-100 p-1 dark:bg-slate-950">
                    <div
                      className={`w-full rounded ${barColor}`}
                      style={{ height: `${Math.max(10, sess.accuracy)}%` }}
                    />
                  </div>
                  <span className="max-w-[54px] truncate text-[9px] text-slate-400">
                    {new Date(sess.finishedAt).toLocaleDateString('ru-RU', {
                      day: '2-digit',
                      month: '2-digit',
                    })}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 5: SRS Queue */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Очередь «Работа над ошибками» (SRS)
            </h3>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Вопросы с ошибками возвращаются на повтор через 1 и 3 дня (всего на закреплении:{' '}
              {srsAll.length}).
            </p>
          </div>

          <button
            type="button"
            disabled={dueQuestions.length === 0}
            onClick={handleStartSrs}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-40"
          >
            <Play className="h-4 w-4" />
            <span>Повторить сейчас ({dueQuestions.length})</span>
          </button>
        </div>
      </div>
    </div>
  );
}
