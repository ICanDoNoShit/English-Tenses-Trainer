import { MessageCircleQuestion, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { askFollowUpViaGroq } from '../../services/aiService';
import { useAppStore } from '../../stores/useAppStore';
import type { FollowUpMessage } from '../../types/storage';
import { MarkdownText } from './MarkdownText';

interface FollowUpChatProps {
  promptContext: string;
  userAnswer: string;
  previousFeedbackSummary: string;
}

export function FollowUpChat({
  promptContext,
  userAnswer,
  previousFeedbackSummary,
}: FollowUpChatProps) {
  const setGroqKeys = useAppStore((s) => s.setGroqKeys);
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [history, setHistory] = useState<FollowUpMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const contextTokenRef = useRef(0);

  useEffect(() => {
    contextTokenRef.current += 1;
    setHistory([]);
    setQuestion('');
    setError('');
    setLoading(false);
  }, [promptContext, userAnswer]);

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = question.trim();
    if (!q || loading) return;
    const reqToken = contextTokenRef.current;
    setLoading(true);
    setError('');
    try {
      const answer = await askFollowUpViaGroq(
        {
          promptContext,
          userAnswer,
          previousFeedbackSummary,
          history,
          userQuestion: q,
        },
        setGroqKeys
      );
      if (contextTokenRef.current !== reqToken) return;
      setHistory((prev) => [
        ...prev,
        { role: 'user', content: q, createdAt: Date.now() },
        { role: 'assistant', content: answer, createdAt: Date.now() },
      ]);
      setQuestion('');
    } catch (err) {
      if (contextTokenRef.current !== reqToken) return;
      setError(err instanceof Error ? err.message : 'Ошибка запроса к Groq');
    } finally {
      if (contextTokenRef.current === reqToken) {
        setLoading(false);
      }
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-indigo-500/40 bg-indigo-500/10 px-3 py-1.5 text-xs font-medium text-indigo-700 transition hover:bg-indigo-500/20 dark:text-indigo-300"
      >
        <MessageCircleQuestion className="h-4 w-4" />
        <span>Уточнить у ИИ (почему так / я слышал иначе)</span>
      </button>
    );
  }

  return (
    <div className="mt-3 rounded-xl border border-indigo-500/30 bg-white p-3 dark:bg-slate-900">
      <div className="mb-2 flex items-center justify-between text-xs font-medium text-indigo-700 dark:text-indigo-300">
        <span className="flex items-center gap-1.5">
          <MessageCircleQuestion className="h-3.5 w-3.5" />
          Уточняющий вопрос по этому разбору
        </span>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
        >
          Свернуть
        </button>
      </div>

      {history.length > 0 && (
        <div className="mb-2.5 space-y-2 text-xs">
          {history.map((msg, idx) => (
            <div
              key={idx}
              className={`rounded-lg p-2.5 ${
                msg.role === 'user'
                  ? 'ml-6 bg-indigo-50 text-indigo-900 dark:bg-indigo-500/20 dark:text-indigo-100'
                  : 'mr-4 border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200'
              }`}
            >
              {msg.role === 'assistant' ? (
                <MarkdownText text={msg.content} />
              ) : (
                msg.content
              )}
            </div>
          ))}
        </div>
      )}

      {error && <p className="mb-2 text-xs text-rose-600 dark:text-rose-400">{error}</p>}

      <form onSubmit={handleAsk} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Например: а почему нельзя Past Simple? Я слышал так на YouTube..."
          className="flex-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
        />
        <button
          type="submit"
          disabled={loading || !question.trim()}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{loading ? '...' : 'Спросить'}</span>
        </button>
      </form>
    </div>
  );
}
