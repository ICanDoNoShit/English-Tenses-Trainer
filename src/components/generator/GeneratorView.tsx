import { BookOpen, FileJson, Search, Trash2, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { ALL_TOPIC_IDS, TOPIC_CATALOG } from '../../data/curriculum';
import {
  clearNonBuiltinQuestions,
  deleteQuestionById,
  getAllQuestions,
  saveQuestions,
} from '../../services/db';
import { parseAndValidateQuestionPack } from '../../services/jsonImportService';
import { useAppStore } from '../../stores/useAppStore';
import type { ImportReport, QuestionType, StoredQuestion } from '../../types/questions';

const ALL_TYPES: { id: QuestionType; label: string }[] = [
  { id: 'mc', label: 'MC (выбор)' },
  { id: 'cloze', label: 'Cloze (скобки)' },
  { id: 'translation', label: 'Перевод RU → EN' },
  { id: 'rewriting', label: 'Rewriting' },
  { id: 'micro_dialogue', label: 'Micro-Dialogue' },
];

export function GeneratorView() {
  const refreshCounts = useAppStore((s) => s.refreshCounts);

  const [questions, setQuestions] = useState<StoredQuestion[]>([]);
  const [filterTopic, setFilterTopic] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [manualJson, setManualJson] = useState('');
  const [previewReport, setPreviewReport] = useState<ImportReport | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const loadAll = async () => {
    const qList = await getAllQuestions();
    setQuestions(qList);
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const statsByType = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const q of questions) {
      counts[q.type] = (counts[q.type] ?? 0) + 1;
    }
    return counts;
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (filterTopic !== 'all' && !q.topics.includes(filterTopic)) return false;
      if (filterType !== 'all' && q.type !== filterType) return false;
      if (!needle) return true;
      const text =
        q.type === 'translation'
          ? q.ru
          : q.type === 'rewriting'
            ? q.sourceSentence
            : q.type === 'micro_dialogue'
              ? q.incomingMessage
              : q.prompt;
      return text.toLowerCase().includes(needle) || q.id.toLowerCase().includes(needle);
    });
  }, [questions, filterTopic, filterType, searchQuery]);

  const handlePreviewJson = () => {
    const existingHashes = new Set(questions.map((q) => q.contentHash));
    const report = parseAndValidateQuestionPack(manualJson, 'manual_import', existingHashes);
    setPreviewReport(report);
    setStatusMsg('');
  };

  const handleConfirmManualImport = async () => {
    if (!previewReport || previewReport.validItems.length === 0) return;
    await saveQuestions(previewReport.validItems);
    setManualJson('');
    setPreviewReport(null);
    setStatusMsg(`Импортировано заданий: ${previewReport.validItems.length}`);
    await loadAll();
    await refreshCounts();
  };

  const handleDeleteOne = async (id: string) => {
    await deleteQuestionById(id);
    await loadAll();
    await refreshCounts();
  };

  const handleClearCustom = async () => {
    await clearNonBuiltinQuestions();
    await loadAll();
    await refreshCounts();
  };

  return (
    <div className="space-y-6">
      {/* 1. Curated Bank Summary */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <BookOpen className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
              <span>Курируемая база заданий ({questions.length})</span>
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Проверенный вручную банк вопросов по всем темам программы — используется в Лесенке и в Бесконечном режиме.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {ALL_TYPES.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-slate-800 dark:bg-slate-950/70"
            >
              <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.label}</p>
              <p className="mt-0.5 text-lg font-bold text-slate-900 dark:text-white">{statsByType[t.id] ?? 0}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Question Bank Browser */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Просмотр базы ({filteredQuestions.length} из {questions.length})
          </h3>
          {questions.some((q) => q.source !== 'builtin') && (
            <button
              type="button"
              onClick={handleClearCustom}
              className="text-xs text-rose-600 hover:text-rose-500 dark:text-rose-400 dark:hover:text-rose-300"
            >
              Удалить импортированные вручную
            </button>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Поиск по тексту или ID..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:placeholder:text-slate-500"
            />
          </div>

          <select
            value={filterTopic}
            onChange={(e) => setFilterTopic(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">Все темы</option>
            {ALL_TOPIC_IDS.map((id) => (
              <option key={id} value={id}>
                {TOPIC_CATALOG[id].shortTitle} — {TOPIC_CATALOG[id].title}
              </option>
            ))}
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="all">Все форматы</option>
            {ALL_TYPES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
          {filteredQuestions.map((q) => {
            const preview =
              q.type === 'translation'
                ? q.ru
                : q.type === 'rewriting'
                  ? q.sourceSentence
                  : q.type === 'micro_dialogue'
                    ? q.incomingMessage
                    : q.prompt;
            return (
              <div
                key={q.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] text-indigo-700 dark:text-indigo-300">
                      {q.type}
                    </span>
                    <span className="rounded bg-slate-200 px-1.5 py-0.5 text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      {q.level}
                    </span>
                    <span className="text-[10px] text-slate-500">{q.source}</span>
                    {q.topics.map((t) => (
                      <span key={t} className="text-[10px] text-slate-500 dark:text-slate-400">
                        #{TOPIC_CATALOG[t]?.shortTitle ?? t}
                      </span>
                    ))}
                  </div>
                  <p className="mt-1 truncate text-slate-800 dark:text-slate-200">{preview}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteOne(q.id)}
                  className="text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400"
                  title="Удалить"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Manual JSON Import */}
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
        <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <FileJson className="h-4 w-4 text-emerald-500 dark:text-emerald-400" />
          <span>Ручной импорт своих заданий (JSON)</span>
        </h3>
        <textarea
          rows={4}
          value={manualJson}
          onChange={(e) => {
            setManualJson(e.target.value);
            setPreviewReport(null);
          }}
          placeholder='При желании вставь JSON-массив или объект {"items": [...]} со своими вопросами...'
          className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:placeholder:text-slate-500"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!manualJson.trim()}
            onClick={handlePreviewJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 hover:border-indigo-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Проверить (Zod) и показать превью</span>
          </button>
          {previewReport && previewReport.validItems.length > 0 && (
            <button
              type="button"
              onClick={handleConfirmManualImport}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              Сохранить {previewReport.validItems.length} заданий в базу
            </button>
          )}
        </div>

        {statusMsg && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-50 px-3.5 py-2 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
            {statusMsg}
          </div>
        )}

        {previewReport && (
          <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-700 dark:bg-slate-950/70">
            <p className="text-slate-800 dark:text-slate-200">
              Валидных: <strong className="text-emerald-600 dark:text-emerald-400">{previewReport.validItems.length}</strong> ·
              Дублей: <strong className="text-amber-600 dark:text-amber-300">{previewReport.duplicateCount}</strong> ·
              Отклонено: <strong className="text-rose-600 dark:text-rose-400">{previewReport.skippedCount}</strong>
            </p>
            {previewReport.errors.length > 0 && (
              <ul className="list-disc pl-4 text-rose-600 dark:text-rose-300">
                {previewReport.errors.slice(0, 5).map((e, i) => (
                  <li key={i}>{e}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
