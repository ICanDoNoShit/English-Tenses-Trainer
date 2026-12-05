import {
  AlertOctagon,
  BookOpen,
  Layers,
  MessageCircleQuestion,
  Send,
  Zap,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { DETAILED_TOPIC_THEORY } from '../../data/detailedTheoryGuides';
import type { TopicTheory } from '../../data/theoryGuides';
import { callGroqWithRotation } from '../../services/groqClient';
import { useAppStore } from '../../stores/useAppStore';
import { MarkdownText } from '../common/MarkdownText';
import { TTSButton } from '../common/SpeechControls';

export function TopicTheoryCard({ theory }: { theory: TopicTheory }) {
  const setGroqKeys = useAppStore((s) => s.setGroqKeys);
  const [tab, setTab] = useState<'short' | 'detailed'>('short');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const activeTopicIdRef = useRef(theory.id);

  useEffect(() => {
    activeTopicIdRef.current = theory.id;
    setQuestion('');
    setAnswer('');
    setError('');
    setLoading(false);
  }, [theory.id]);

  const detailed = DETAILED_TOPIC_THEORY[theory.id];
  const activeTab = tab === 'detailed' && detailed ? 'detailed' : 'short';

  const handleAskTheory = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || loading) return;
    const requestedTopicId = theory.id;
    setLoading(true);
    setError('');
    try {
      const res = await callGroqWithRotation(
        {
          messages: [
            {
              role: 'system',
              content:
                'You are a sharp, friendly ESL grammar tutor answering a B1-B2 Russian-speaking learner concisely in Russian (3-5 sentences max, with 1-2 vivid examples).',
            },
            {
              role: 'user',
              content: `Topic: ${theory.title}\nLearner's question about this grammar theory: ${q}`,
            },
          ],
          temperature: 0.35,
          maxTokens: 500,
          expectJson: false,
        },
        setGroqKeys
      );
      if (activeTopicIdRef.current !== requestedTopicId) return;
      setAnswer(res.content);
      setQuestion('');
    } catch (err) {
      if (activeTopicIdRef.current !== requestedTopicId) return;
      setError(err instanceof Error ? err.message : 'Не удалось получить ответ от Groq');
    } finally {
      if (activeTopicIdRef.current === requestedTopicId) {
        setLoading(false);
      }
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-3 dark:border-slate-800">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <BookOpen className="h-4 w-4" />
            <span>Конспект темы</span>
          </div>
          <h3 className="mt-1 text-xl font-bold text-slate-900 dark:text-white">{theory.title}</h3>
          <p className="mt-0.5 text-sm font-medium text-amber-600 dark:text-amber-300">
            {theory.taglineRu}
          </p>
        </div>

        {detailed && (
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs dark:border-slate-700 dark:bg-slate-950/70">
            <button
              type="button"
              onClick={() => setTab('short')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                activeTab === 'short'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Кратко</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('detailed')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold transition ${
                activeTab === 'detailed'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>Подробно</span>
            </button>
          </div>
        )}
      </div>

      {activeTab === 'short' ? (
        <>

      {/* Core Intuition */}
      <div className="rounded-xl border border-indigo-500/20 bg-indigo-50/70 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-indigo-950/30 dark:text-slate-200">
        <strong className="text-indigo-700 dark:text-indigo-300">Суть на пальцах: </strong>
        {theory.coreIdeaRu}
      </div>

      {/* Formulas (+ / - / ?) */}
      <div className="grid gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
          <span className="text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-400">
            + Утверждение
          </span>
          <code className="mt-1 block text-xs font-semibold text-slate-900 dark:text-amber-200">
            {theory.formulas.pos}
          </code>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
          <span className="text-[10px] font-bold uppercase text-rose-600 dark:text-rose-400">
            − Отрицание
          </span>
          <code className="mt-1 block text-xs font-semibold text-slate-900 dark:text-amber-200">
            {theory.formulas.neg}
          </code>
        </div>
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
          <span className="text-[10px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
            ? Вопрос
          </span>
          <code className="mt-1 block text-xs font-semibold text-slate-900 dark:text-amber-200">
            {theory.formulas.q}
          </code>
        </div>
      </div>

      {theory.formulas.spokenNote && (
        <p className="text-xs text-slate-600 dark:text-slate-400">
          <strong className="text-slate-800 dark:text-slate-200">Нюанс живой речи:</strong>{' '}
          {theory.formulas.spokenNote}
        </p>
      )}

      {/* When to Use Scenarios */}
      <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Когда использовать (живые примеры)
        </h4>
        <div className="space-y-2">
          {theory.whenToUse.map((item, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60"
            >
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {idx + 1}. {item.scenarioRu}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    {item.exampleEn}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {item.translationRu}
                  </p>
                </div>
                <TTSButton text={item.exampleEn} label="Слушать" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Common Traps */}
      {theory.mistakes.length > 0 && (
        <div className="space-y-2">
          <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            <AlertOctagon className="h-3.5 w-3.5" />
            <span>Частые ловушки</span>
          </h4>
          <div className="space-y-2">
            {theory.mistakes.map((m, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-rose-500/20 bg-rose-50/60 p-3 text-xs dark:bg-rose-950/20"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-rose-700 line-through dark:text-rose-300">
                    {m.wrongEn}
                  </span>
                  <span className="text-slate-400">→</span>
                  <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-semibold text-emerald-700 dark:text-emerald-300">
                    {m.rightEn}
                  </span>
                </div>
                <p className="mt-1.5 text-slate-700 dark:text-slate-300">{m.whyRu}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Markers */}
      <p className="text-xs text-slate-600 dark:text-slate-400">
        <strong className="text-slate-800 dark:text-slate-200">Типичные маркеры:</strong>{' '}
        {theory.markersRu}
      </p>
        </>
      ) : (
        detailed && (
          <div className="space-y-5">
            {/* 1. Deep Logic */}
            <div className="rounded-xl border border-indigo-500/25 bg-indigo-50/70 p-4 text-xs leading-relaxed text-slate-700 dark:bg-indigo-950/30 dark:text-slate-200">
              <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Глубокая логика (как думает носитель)
              </p>
              <p>{detailed.deepLogicRu}</p>
            </div>

            {/* 2. All Uses */}
            <div className="space-y-2.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Все случаи употребления ({detailed.allUses.length})
              </h4>
              <div className="space-y-3">
                {detailed.allUses.map((rule, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-white">
                      {idx + 1}. {rule.titleRu}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      {rule.explanationRu}
                    </p>
                    <div className="mt-2.5 space-y-2">
                      {rule.examples.map((ex, eIdx) => (
                        <div
                          key={eIdx}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200/80 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900/70"
                        >
                          <div>
                            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                              {ex.en}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {ex.ru}
                            </p>
                          </div>
                          <TTSButton text={ex.en} label="Слушать" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 3. Contrasts */}
            {detailed.contrasts.length > 0 && (
              <div className="space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  Контраст: не путай с похожими темами
                </h4>
                <div className="space-y-2.5">
                  {detailed.contrasts.map((c, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-amber-500/25 bg-amber-50/50 p-3.5 text-xs dark:bg-amber-950/15"
                    >
                      <p className="font-bold text-amber-800 dark:text-amber-300">{c.vsTitleRu}</p>
                      <p className="mt-1 leading-relaxed text-slate-700 dark:text-slate-300">
                        {c.explanationRu}
                      </p>
                      <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900/80">
                          <p className="font-medium text-indigo-700 dark:text-indigo-300">
                            {c.pairA.en}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {c.pairA.ru}
                          </p>
                        </div>
                        <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-900/80">
                          <p className="font-medium text-emerald-700 dark:text-emerald-300">
                            {c.pairB.en}
                          </p>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {c.pairB.ru}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Exceptions & Nuances */}
            {detailed.exceptionsAndNuancesRu.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Исключения, нюансы и живая речь
                </h4>
                <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                  {detailed.exceptionsAndNuancesRu.map((note, idx) => (
                    <li key={idx}>
                      <MarkdownText text={note} />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )
      )}

      {/* Ask Groq about this theory */}
      <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
        <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-300">
          <MessageCircleQuestion className="h-3.5 w-3.5" />
          <span>Непонятен нюанс? Спроси у ИИ по этой теме</span>
        </p>

        {answer && (
          <div className="mb-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            <MarkdownText text={answer} />
          </div>
        )}
        {error && <p className="mb-2 text-xs text-rose-500">{error}</p>}

        <form onSubmit={handleAskTheory} className="flex gap-2">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder={`Например: чем ${theory.title} отличается в разговорной речи?`}
            className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={loading || !question.trim()}
            className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            <span>{loading ? '...' : 'Спросить'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
