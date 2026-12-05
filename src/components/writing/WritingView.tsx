import {
  CheckSquare,
  Copy,
  PenLine,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ALL_TOPIC_IDS, TOPIC_CATALOG } from '../../data/curriculum';
import { buildExternalBatchReviewPrompt } from '../../data/prompts';
import { evaluateActiveOutputViaGroq, reviewJournalEntriesViaGroq } from '../../services/aiService';
import {
  deleteJournalEntry,
  getAllJournalEntries,
  saveJournalEntry,
} from '../../services/db';
import { useAppStore } from '../../stores/useAppStore';
import type { JournalEntry } from '../../types/storage';
import { FollowUpChat } from '../common/FollowUpChat';
import { MarkdownText } from '../common/MarkdownText';
import { MicButton, TTSButton } from '../common/SpeechControls';

const WRITING_IDEAS = [
  'Опиши в 1–2 предложениях последнюю серию аниме или видео на YouTube (Past Simple + Past Continuous).',
  'Напиши о чём-то, что ты давно пытаешься доделать или учишь (Present Perfect Continuous).',
  'Придумай «что было бы, если бы...» про любимую игру (2nd или 3rd Conditional).',
  'Напиши о своих ближайших планах на эту неделю (going to / Present Continuous).',
];

export function WritingView() {
  const setGroqKeys = useAppStore((s) => s.setGroqKeys);
  const refreshCounts = useAppStore((s) => s.refreshCounts);
  const recordTopicAttempt = useAppStore((s) => s.recordTopicAttempt);

  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['past_simple', 'present_perfect']);
  const [ideaIdx, setIdeaIdx] = useState(0);
  const [userText, setUserText] = useState('');
  const [filterUnreviewed, setFilterUnreviewed] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  const loadJournal = async () => {
    const all = await getAllJournalEntries();
    setEntries(all);
  };

  useEffect(() => {
    void loadJournal();
  }, []);

  const handleSaveEntry = async (checkNow: boolean) => {
    const text = userText.trim();
    if (!text) return;

    const newEntry: JournalEntry = {
      id: `j_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      createdAt: Date.now(),
      topics: selectedTopics.length > 0 ? selectedTopics : ['present_simple'],
      sourceMode: 'free_writing',
      promptContext: WRITING_IDEAS[ideaIdx],
      userText: text,
      status: 'unreviewed',
    };

    if (!checkNow) {
      await saveJournalEntry(newEntry);
      setUserText('');
      await loadJournal();
      await refreshCounts();
      setStatusMsg('Сохранено в дневник. Можешь накопить несколько и проверить пачкой!');
      return;
    }

    setLoading(true);
    setStatusMsg('');
    try {
      const { result } = await evaluateActiveOutputViaGroq(
        {
          exerciseType: 'free_writing',
          promptContext: WRITING_IDEAS[ideaIdx],
          topics: newEntry.topics,
          references: [],
          userAnswer: text,
        },
        setGroqKeys
      );
      await saveJournalEntry({
        ...newEntry,
        status: 'reviewed_groq',
        aiFeedback: result,
      });
      const passed = result.status === 'perfect' || result.status === 'acceptable';
      recordTopicAttempt(newEntry.topics, passed, 'free_writing');
      setUserText('');
      await loadJournal();
      await refreshCounts();
    } catch (err) {
      await saveJournalEntry(newEntry);
      await loadJournal();
      await refreshCounts();
      setStatusMsg(
        `Предложение сохранено, но Groq вернул ошибку: ${err instanceof Error ? err.message : 'ошибка'}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleBatchGroqCheck = async () => {
    const targets = entries.filter((e) =>
      selectedIds.length > 0 ? selectedIds.includes(e.id) : e.status === 'unreviewed'
    );
    if (targets.length === 0) {
      setStatusMsg('Нет непроверенных или отмеченных предложений.');
      return;
    }
    setLoading(true);
    setStatusMsg('');
    try {
      const count = await reviewJournalEntriesViaGroq(targets, setGroqKeys);
      setSelectedIds([]);
      await loadJournal();
      await refreshCounts();
      setStatusMsg(`Проверено через Groq: ${count} предл.`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Ошибка пакетной проверки');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyBatchPrompt = async () => {
    const targets = entries.filter((e) =>
      selectedIds.length > 0 ? selectedIds.includes(e.id) : e.status === 'unreviewed'
    );
    if (targets.length === 0) {
      setStatusMsg('Нет предложений для экспорта (напиши или выбери галочками).');
      return;
    }
    const prompt = buildExternalBatchReviewPrompt(targets);
    await navigator.clipboard.writeText(prompt);
    setStatusMsg(`Скопирован промпт с ${targets.length} предложениями — вставь в любой чат ИИ!`);
  };

  const handleDelete = async (id: string) => {
    await deleteJournalEntry(id);
    setSelectedIds((prev) => prev.filter((x) => x !== id));
    await loadJournal();
    await refreshCounts();
  };

  const visibleEntries = filterUnreviewed
    ? entries.filter((e) => e.status === 'unreviewed')
    : entries;

  return (
    <div className="space-y-6">
      {/* Writing Composer */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <PenLine className="h-5 w-5 text-indigo-400" />
            <span>Тренажёр свободного письма и дневник</span>
          </h2>
          <button
            type="button"
            onClick={() => setIdeaIdx((i) => (i + 1) % WRITING_IDEAS.length)}
            className="text-xs font-medium text-indigo-400 hover:text-indigo-300"
          >
            Другая мини-ситуация →
          </button>
        </div>

        <p className="mt-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs text-slate-300">
          <strong className="text-amber-300">Идея:</strong> {WRITING_IDEAS[ideaIdx]}
        </p>

        <div className="mt-3">
          <p className="mb-1.5 text-[11px] font-medium text-slate-400">
            Какие времена/конструкции тренируешь:
          </p>
          <div className="flex flex-wrap gap-1.5">
            {ALL_TOPIC_IDS.slice(0, 19).map((id) => {
              const active = selectedTopics.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() =>
                    setSelectedTopics((prev) =>
                      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
                    )
                  }
                  className={`rounded-md border px-2 py-0.5 text-[11px] transition ${
                    active
                      ? 'border-indigo-500 bg-indigo-600 text-white'
                      : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  {TOPIC_CATALOG[id].shortTitle}
                </button>
              );
            })}
          </div>
        </div>

        <textarea
          rows={3}
          value={userText}
          onChange={(e) => setUserText(e.target.value)}
          placeholder="Напиши 1–3 предложения на английском или надиктуй голосом..."
          className="mt-3 w-full rounded-xl border border-slate-700 bg-slate-950 p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <MicButton
            onTranscript={(t) =>
              setUserText((prev) => (prev.trim() ? `${prev.trim()} ${t}` : t))
            }
            onStatusMessage={setStatusMsg}
          />
          <button
            type="button"
            disabled={loading || !userText.trim()}
            onClick={() => handleSaveEntry(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>{loading ? 'Проверяю...' : 'Сохранить и проверить (Groq)'}</span>
          </button>
          <button
            type="button"
            disabled={loading || !userText.trim()}
            onClick={() => handleSaveEntry(false)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-indigo-500 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>Просто сохранить в дневник</span>
          </button>
        </div>

        {statusMsg && (
          <p className="mt-3 rounded-lg border border-indigo-500/30 bg-indigo-950/40 px-3 py-2 text-xs text-indigo-200">
            {statusMsg}
          </p>
        )}
      </div>

      {/* Journal List & Batch Actions */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-bold text-white">
              Дневник предложений ({entries.length})
            </h3>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={filterUnreviewed}
                onChange={(e) => setFilterUnreviewed(e.target.checked)}
              />
              <span>Только непроверенные</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={handleBatchGroqCheck}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              <span>
                Проверить через Groq{' '}
                {selectedIds.length > 0 ? `(${selectedIds.length})` : '(непроверенные)'}
              </span>
            </button>
            <button
              type="button"
              onClick={handleCopyBatchPrompt}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-indigo-500"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Скопировать промпт для любого ИИ</span>
            </button>
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Пока пусто. Напиши своё первое предложение выше!
          </p>
        ) : (
          <div className="space-y-3">
            {visibleEntries.map((entry) => {
              const checked = selectedIds.includes(entry.id);
              return (
                <div
                  key={entry.id}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <label className="flex cursor-pointer items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setSelectedIds((prev) =>
                            prev.includes(entry.id)
                              ? prev.filter((x) => x !== entry.id)
                              : [...prev, entry.id]
                          )
                        }
                        className="mt-1"
                      />
                      <div>
                        <p className="text-sm font-medium text-white">{entry.userText}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {entry.topics.map((t) => (
                            <span
                              key={t}
                              className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-indigo-300"
                            >
                              {TOPIC_CATALOG[t]?.shortTitle ?? t}
                            </span>
                          ))}
                          <span
                            className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                              entry.status === 'unreviewed'
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-emerald-500/15 text-emerald-300'
                            }`}
                          >
                            {entry.status === 'unreviewed' ? 'Не проверено' : 'Проверено'}
                          </span>
                          <span className="text-[10px] text-slate-500">
                            {new Date(entry.createdAt).toLocaleDateString('ru-RU')}
                          </span>
                        </div>
                      </div>
                    </label>

                    <button
                      type="button"
                      onClick={() => handleDelete(entry.id)}
                      className="text-slate-500 hover:text-rose-400"
                      title="Удалить запись"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {entry.aiFeedback && (
                    <div className="mt-3 space-y-2 border-t border-slate-800 pt-3 text-xs text-slate-300">
                      <div>
                        <strong className="text-indigo-300">Время:</strong>
                        <MarkdownText text={entry.aiFeedback.tenseFeedbackRu} className="mt-0.5" />
                      </div>
                      <div>
                        <strong className="text-slate-200">Грамматика:</strong>
                        <MarkdownText text={entry.aiFeedback.grammarFeedbackRu} className="mt-0.5" />
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-900 p-2">
                        <span>
                          <strong className="text-emerald-300">Носитель:</strong>{' '}
                          {entry.aiFeedback.nativeVersion}
                        </span>
                        <TTSButton text={entry.aiFeedback.nativeVersion} label="Слушать" />
                      </div>
                      <FollowUpChat
                        promptContext={entry.promptContext ?? 'Free writing'}
                        userAnswer={entry.userText}
                        previousFeedbackSummary={`${entry.aiFeedback.tenseFeedbackRu} ${entry.aiFeedback.grammarFeedbackRu}`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
