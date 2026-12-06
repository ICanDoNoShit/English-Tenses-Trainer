import { CheckCircle2, MessageSquare, RotateCcw, Send, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';
import { ALL_TOPIC_IDS, TOPIC_CATALOG } from '../../data/curriculum';
import {
  reviewRoleplayTranscriptViaGroq,
  sendRoleplayTurnViaGroq,
  type RoleplayReviewResult,
} from '../../services/aiService';
import { useAppStore } from '../../stores/useAppStore';
import { MarkdownText } from '../common/MarkdownText';
import { MicButton, TTSButton } from '../common/SpeechControls';

interface ScenarioPreset {
  id: string;
  title: string;
  scenario: string;
  defaultTopics: string[];
  openerEn: string;
}

const SCENARIOS: ScenarioPreset[] = [
  {
    id: 'anime_debate',
    title: 'Discord: спор про финал аниме',
    scenario: 'Two friends in Discord arguing about an anime season finale and spoilers',
    defaultTopics: ['present_simple', 'present_perfect', 'past_simple'],
    openerEn: "Bro, tell me you didn't just skip the post-credits scene. Have you watched the finale yet?",
  },
  {
    id: 'late_raid',
    title: 'Объясняешь, почему опоздал на рейд/созвон',
    scenario: 'Explaining to a teammate why you were late to a gaming raid or group call',
    defaultTopics: ['past_simple', 'past_continuous', 'past_perfect'],
    openerEn: 'Dude, we were waiting for 20 minutes! What happened to you?',
  },
  {
    id: 'youtube_habits',
    title: 'YouTube и привычки дня',
    scenario: 'Casual chat about daily routines, YouTube channels, and learning English',
    defaultTopics: ['present_simple', 'present_continuous'],
    openerEn: 'I feel like my YouTube feed has been full of 3-hour video essays lately. What do you usually watch?',
  },
  {
    id: 'plans_future',
    title: 'Планы на выходные / год',
    scenario: 'Discussing weekend plans, upcoming games, and personal goals',
    defaultTopics: ['future_simple', 'future_going_to', 'cond_first'],
    openerEn: 'Got any plans for this weekend, or are you just going to chill at home?',
  },
  {
    id: 'regrets_if',
    title: '«Что было бы, если бы...» (Conditionals)',
    scenario: 'Imagining alternate life choices and gaming regrets using 2nd and 3rd Conditionals',
    defaultTopics: ['cond_second', 'cond_third', 'wish_if_only'],
    openerEn: 'If you could go back two years and change one decision, what would you do differently?',
  },
];

export function RoleplayChatView() {
  const setGroqKeys = useAppStore((s) => s.setGroqKeys);
  const refreshCounts = useAppStore((s) => s.refreshCounts);
  const recordTopicAttempt = useAppStore((s) => s.recordTopicAttempt);
  const addXp = useAppStore((s) => s.addXp);

  const [selectedPresetId, setSelectedPresetId] = useState<string>(SCENARIOS[0].id);
  const [customScenario, setCustomScenario] = useState('');
  const [topics, setTopics] = useState<string[]>(SCENARIOS[0].defaultTopics);

  const [active, setActive] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [review, setReview] = useState<RoleplayReviewResult | null>(null);
  const [error, setError] = useState('');
  const sessionTokenRef = useRef(0);

  const activePreset = SCENARIOS.find((s) => s.id === selectedPresetId) ?? SCENARIOS[0];
  const scenarioText = customScenario.trim() || activePreset.scenario;
  const userTurns = messages.filter((m) => m.role === 'user').length;

  const handleStart = async () => {
    const token = ++sessionTokenRef.current;
    setReview(null);
    setError('');
    setInput('');
    setActive(true);

    if (!customScenario.trim()) {
      setLoading(false);
      setReviewLoading(false);
      setMessages([{ role: 'assistant', content: activePreset.openerEn }]);
      return;
    }

    setMessages([]);
    setLoading(true);
    try {
      const opener = await sendRoleplayTurnViaGroq(
        {
          scenario: customScenario.trim(),
          topics,
          messages: [
            {
              role: 'user',
              content:
                '(Start the roleplay with 1-2 natural opening sentences in character based on the scenario.)',
            },
          ],
        },
        setGroqKeys
      );
      if (sessionTokenRef.current !== token) return;
      setMessages([{ role: 'assistant', content: opener }]);
    } catch (err) {
      if (sessionTokenRef.current !== token) return;
      // Fallback: let the user send the first message, but surface the error
      setMessages([]);
      setError(
        err instanceof Error
          ? `Не удалось сгенерировать первую реплику: ${err.message}. Можешь начать диалог сам.`
          : 'Не удалось сгенерировать первую реплику. Можешь начать диалог сам.'
      );
    } finally {
      if (sessionTokenRef.current === token) {
        setLoading(false);
      }
    }
  };

  const handleSendTurn = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading || reviewLoading) return;

    const token = sessionTokenRef.current;
    const nextMessages = [...messages, { role: 'user' as const, content: text }];
    setMessages(nextMessages);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const reply = await sendRoleplayTurnViaGroq(
        {
          scenario: scenarioText,
          topics,
          messages: nextMessages,
        },
        setGroqKeys
      );
      if (sessionTokenRef.current !== token) return;
      setMessages([...nextMessages, { role: 'assistant', content: reply }]);
    } catch (err) {
      if (sessionTokenRef.current !== token) return;
      setError(err instanceof Error ? err.message : 'Ошибка ответа Groq');
    } finally {
      if (sessionTokenRef.current === token) {
        setLoading(false);
      }
    }
  };

  const handleFinishAndReview = async () => {
    if (userTurns === 0 || loading || reviewLoading) return;
    const token = sessionTokenRef.current;
    setReviewLoading(true);
    setError('');
    try {
      const result = await reviewRoleplayTranscriptViaGroq(
        {
          scenario: scenarioText,
          topics,
          messages,
        },
        setGroqKeys
      );
      if (sessionTokenRef.current !== token) return;
      setReview(result);
      recordTopicAttempt(topics, result.overallScore >= 75, 'micro_dialogue');
      addXp(25);
      await refreshCounts();
    } catch (err) {
      if (sessionTokenRef.current !== token) return;
      setError(err instanceof Error ? err.message : 'Ошибка разбора диалога');
    } finally {
      if (sessionTokenRef.current === token) {
        setReviewLoading(false);
      }
    }
  };

  if (!active) {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
            <MessageSquare className="h-5 w-5 text-indigo-500" />
            <span>Ролевой мини-чат с ИИ (4–5 реплик)</span>
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Переписка с живым собеседником на английском: тренирует реакцию и выбор времён в потоке,
            а в конце Groq разбирает все твои реплики целиком.
          </p>

          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Выбери ситуацию:
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {SCENARIOS.map((sc) => {
                const chosen = selectedPresetId === sc.id;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setSelectedPresetId(sc.id);
                      setTopics(sc.defaultTopics);
                      setCustomScenario('');
                    }}
                    className={`rounded-xl border p-3 text-left text-xs transition ${
                      chosen
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-900 dark:bg-indigo-950/40 dark:text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300'
                    }`}
                  >
                    <p className="font-semibold">{sc.title}</p>
                    <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                      «{sc.openerEn}»
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
              Или опиши свою сцену (опционально):
            </label>
            <input
              type="text"
              value={customScenario}
              onChange={(e) => setCustomScenario(e.target.value)}
              placeholder="Например: Explaining to a friend why I dropped a game..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <div className="mt-4">
            <p className="mb-1.5 text-xs font-medium text-slate-600 dark:text-slate-400">
              Целевые времена (ИИ будет мягко подводить диалог к ним):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {ALL_TOPIC_IDS.map((id) => {
                const chosen = topics.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      setTopics((prev) =>
                        prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                      )
                    }
                    className={`rounded-md border px-2 py-0.5 text-[11px] transition ${
                      chosen
                        ? 'border-indigo-500 bg-indigo-600 text-white'
                        : 'border-slate-300 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400'
                    }`}
                  >
                    {TOPIC_CATALOG[id].shortTitle}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            <Sparkles className="h-4 w-4" />
            <span>Начать диалог</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
            {customScenario.trim() || activePreset.title}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Твоих реплик: {userTurns} / 5 (можно завершить в любой момент)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!review && (
            <button
              type="button"
              disabled={userTurns === 0 || loading || reviewLoading}
              onClick={handleFinishAndReview}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{reviewLoading ? 'Разбираю...' : 'Завершить и разобрать'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              sessionTokenRef.current += 1;
              setLoading(false);
              setReviewLoading(false);
              setActive(false);
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-600 hover:border-indigo-500 dark:border-slate-700 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Сменить сцену</span>
          </button>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-200 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
              }`}
            >
              <p>{msg.content}</p>
              {msg.role === 'assistant' && (
                <div className="mt-1.5">
                  <TTSButton text={msg.content} label="Слушать" />
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="text-xs italic text-slate-400">Собеседник печатает...</div>
        )}
        {error && <p className="text-xs text-rose-500">{error}</p>}

        {!review && (
          <form onSubmit={handleSendTurn} className="mt-3 flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <MicButton
              onTranscript={(txt) =>
                setInput((prev) => (prev.trim() ? `${prev.trim()} ${txt}` : txt))
              }
              onStatusMessage={setError}
            />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ответь на английском (старайся использовать целевые времена)..."
              className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
            <button
              type="submit"
              disabled={loading || reviewLoading || !input.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Отправить</span>
            </button>
          </form>
        )}
      </div>

      {/* Review Card */}
      {review && (
        <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-white p-5 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Разбор переписки от Groq
            </h3>
            <span className="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">
              {review.overallScore}/100
            </span>
          </div>

          <MarkdownText
            text={review.summaryRu}
            className="text-xs text-slate-700 dark:text-slate-300"
          />

          {review.corrections.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                Разбор реплик:
              </p>
              {review.corrections.map((c, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <p className="text-rose-600 line-through dark:text-rose-300">{c.original}</p>
                  <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-300">
                      {c.improved}
                    </p>
                    <TTSButton text={c.improved} label="Shadowing" />
                  </div>
                  <MarkdownText
                    text={c.explanationRu}
                    className="mt-1 text-slate-600 dark:text-slate-400"
                  />
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={handleStart}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
          >
            Начать новый диалог
          </button>
        </div>
      )}
    </div>
  );
}
