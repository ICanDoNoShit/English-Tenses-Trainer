import { BookOpen, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import { ALL_TOPIC_IDS, TOPIC_CATALOG } from '../../data/curriculum';
import {
  CONDITIONALS_REF,
  CONFUSION_PAIRS,
  STATIVE_TRAPS,
  TENSE_MATRIX,
  type Polarity,
} from '../../data/referenceData';
import { SYSTEM_OVERVIEW, TOPIC_THEORY } from '../../data/theoryGuides';
import type { TopicCategory } from '../../types/grammar';
import { TTSButton } from '../common/SpeechControls';
import { TopicTheoryCard } from './TopicTheoryCard';

type RefTab = 'guides' | 'matrix' | 'pairs' | 'conditionals' | 'stative';

const TIMES: ('Past' | 'Present' | 'Future')[] = ['Past', 'Present', 'Future'];
const ASPECTS: ('Simple' | 'Continuous' | 'Perfect' | 'Perfect Continuous')[] = [
  'Simple',
  'Continuous',
  'Perfect',
  'Perfect Continuous',
];

const CATEGORY_LABELS: { id: TopicCategory; label: string }[] = [
  { id: 'present', label: 'Настоящее' },
  { id: 'past', label: 'Прошедшее' },
  { id: 'future', label: 'Будущее' },
  { id: 'conditionals', label: 'Conditionals & wish' },
  { id: 'extensions', label: 'Расширения B2+' },
];

export function ReferenceView() {
  const [tab, setTab] = useState<RefTab>('guides');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('present_perfect');
  const [overviewOpen, setOverviewOpen] = useState(false);

  const [polarity, setPolarity] = useState<Polarity>('pos');
  const [selectedCellId, setSelectedCellId] = useState<string | null>(null);

  const selectedCell = TENSE_MATRIX.find((c) => c.id === selectedCellId);
  const selectedTheory = TOPIC_THEORY[selectedTopicId];

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['guides', 'Конспекты (Теория)'],
              ['matrix', 'Таблица 12 времён (3×4)'],
              ['pairs', 'Конфликтные пары'],
              ['conditionals', 'Conditionals & wish'],
              ['stative', 'Stative Verbs и ловушки'],
            ] as [RefTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === id
                  ? 'bg-indigo-600 text-white'
                  : 'border border-slate-300 bg-white text-slate-700 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === 'matrix' && (
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs dark:border-slate-700 dark:bg-slate-900">
            {(
              [
                ['pos', '+ Утверждение'],
                ['neg', '− Отрицание'],
                ['q', '? Вопрос'],
              ] as [Polarity, string][]
            ).map(([p, label]) => (
              <button
                key={p}
                type="button"
                onClick={() => setPolarity(p)}
                className={`rounded-lg px-2.5 py-1 font-medium transition ${
                  polarity === p
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 0. GUIDES (THEORY) */}
      {tab === 'guides' && (
        <div className="space-y-5">
          {/* Collapsible 2-minute overview */}
          <div className="rounded-2xl border border-indigo-500/30 bg-white p-4 dark:bg-slate-900/80">
            <button
              type="button"
              onClick={() => setOverviewOpen((v) => !v)}
              className="flex w-full items-center justify-between text-left"
            >
              <span className="flex items-center gap-2 text-sm font-bold text-indigo-600 dark:text-indigo-300">
                <BookOpen className="h-4 w-4" />
                <span>{SYSTEM_OVERVIEW.title}</span>
              </span>
              {overviewOpen ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {overviewOpen && (
              <div className="mt-3 space-y-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {SYSTEM_OVERVIEW.introRu}
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {SYSTEM_OVERVIEW.aspects.map((asp) => (
                    <div
                      key={asp.name}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <p className="font-bold text-slate-900 dark:text-white">{asp.name}</p>
                      <p className="mt-1 text-slate-600 dark:text-slate-400">{asp.meaningRu}</p>
                      <code className="mt-1.5 inline-block text-[11px] text-emerald-600 dark:text-emerald-300">
                        {asp.example}
                      </code>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Topic Selector + Active Theory Card */}
          <div className="grid gap-5 lg:grid-cols-[260px_1fr]">
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/70">
              {CATEGORY_LABELS.map((cat) => {
                const items = ALL_TOPIC_IDS.filter(
                  (id) => TOPIC_CATALOG[id].category === cat.id && TOPIC_THEORY[id]
                );
                if (items.length === 0) return null;
                return (
                  <div key={cat.id}>
                    <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {cat.label}
                    </p>
                    <div className="flex flex-wrap gap-1.5 lg:flex-col">
                      {items.map((id) => {
                        const active = selectedTopicId === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setSelectedTopicId(id)}
                            className={`rounded-lg px-2.5 py-1.5 text-left text-xs font-medium transition ${
                              active
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-950/60 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                          >
                            {TOPIC_CATALOG[id].title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div>{selectedTheory && <TopicTheoryCard theory={selectedTheory} />}</div>
          </div>
        </div>
      )}

      {/* 1. MATRIX 3x4 */}
      {tab === 'matrix' && (
        <div className="space-y-4">
          <div className="overflow-x-auto">
            <div className="grid min-w-[780px] grid-cols-5 gap-2.5">
              <div />
              {ASPECTS.map((aspect) => (
                <div
                  key={aspect}
                  className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-center text-xs font-bold uppercase tracking-wider text-indigo-700 dark:border-transparent dark:bg-slate-900 dark:text-indigo-300"
                >
                  {aspect}
                </div>
              ))}

              {TIMES.map((time) => (
                <div key={time} className="contents">
                  <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-2 text-xs font-bold uppercase tracking-wider text-amber-700 dark:border-transparent dark:bg-slate-900 dark:text-amber-300">
                    {time}
                  </div>
                  {ASPECTS.map((aspect) => {
                    const cell = TENSE_MATRIX.find(
                      (c) => c.time === time && c.aspect === aspect
                    )!;
                    const form = cell.forms[polarity];
                    const active = selectedCellId === cell.id;
                    return (
                      <button
                        key={cell.id}
                        type="button"
                        onClick={() => setSelectedCellId(active ? null : cell.id)}
                        className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                          active
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
                            : 'border-slate-200 bg-white hover:border-indigo-500/60 dark:border-slate-800 dark:bg-slate-900/80'
                        }`}
                      >
                        <div>
                          <code className="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:bg-slate-800 dark:text-amber-300">
                            {form.formula}
                          </code>
                          <p className="mt-1.5 text-[11px] text-slate-600 dark:text-slate-400">
                            {cell.meaningRu}
                          </p>
                        </div>
                        <p className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                          {form.example}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {selectedCell && (
            <div className="rounded-2xl border border-indigo-500/40 bg-white p-4 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {selectedCell.time} {selectedCell.aspect}
                </h3>
                <div className="flex items-center gap-2">
                  <TTSButton
                    text={selectedCell.forms[polarity].example}
                    label="Озвучить пример"
                  />
                  {TOPIC_THEORY[selectedCell.id] && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTopicId(selectedCell.id);
                        setTab('guides');
                      }}
                      className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-500"
                    >
                      Открыть полный конспект →
                    </button>
                  )}
                </div>
              </div>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                {selectedCell.meaningRu}
              </p>
              <p className="mt-2 text-xs text-emerald-700 dark:text-emerald-300">
                {selectedCell.forms[polarity].example}{' '}
                <span className="text-slate-600 dark:text-slate-400">
                  — {selectedCell.forms[polarity].translationRu}
                </span>
              </p>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                <strong className="text-slate-900 dark:text-slate-200">Маркеры:</strong>{' '}
                {selectedCell.markers}
              </p>
              <p className="mt-1 text-xs text-amber-700 dark:text-amber-300">
                <strong>Ловушка:</strong> {selectedCell.commonTrapRu}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2. CONFUSION PAIRS */}
      {tab === 'pairs' && (
        <div className="grid gap-4 md:grid-cols-2">
          {CONFUSION_PAIRS.map((pair) => (
            <div
              key={pair.id}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90"
            >
              <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-300">
                {pair.title}
              </h3>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] font-bold text-amber-700 dark:text-amber-300">
                    {pair.leftLabel}
                  </span>
                  <p className="mt-1 text-xs font-medium text-slate-900 dark:text-white">
                    {pair.leftExample}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {pair.leftMeaningRu}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    {pair.rightLabel}
                  </span>
                  <p className="mt-1 text-xs font-medium text-slate-900 dark:text-white">
                    {pair.rightExample}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {pair.rightMeaningRu}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-300">
                <strong className="text-indigo-700 dark:text-indigo-300">Правило:</strong>{' '}
                {pair.ruleOfThumbRu}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* 3. CONDITIONALS */}
      {tab === 'conditionals' && (
        <div className="grid gap-3 md:grid-cols-2">
          {CONDITIONALS_REF.map((item) => (
            <div
              key={item.name}
              className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{item.name}</h3>
                <span className="rounded bg-indigo-500/15 px-2 py-0.5 text-[11px] text-indigo-700 dark:text-indigo-300">
                  {item.reality}
                </span>
              </div>
              <code className="block rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs text-amber-700 dark:bg-slate-950 dark:text-amber-300">
                {item.formula}
              </code>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  {item.example}
                </p>
                <TTSButton text={item.example} label="" />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">{item.translationRu}</p>
              <p className="text-[11px] text-slate-700 dark:text-slate-300">{item.notesRu}</p>
            </div>
          ))}
        </div>
      )}

      {/* 4. STATIVE VERBS */}
      {tab === 'stative' && (
        <div className="space-y-3">
          <div className="rounded-xl border border-amber-500/30 bg-amber-50 p-4 text-xs text-amber-950 dark:bg-amber-950/30 dark:text-slate-200">
            <strong>Главный принцип:</strong> глаголы состояния (<em>know, want, believe, belong,
            understand, seem</em>) описывают факт, а не процесс, поэтому обычно не ставятся в
            Continuous. Но у части глаголов есть два значения — состояние vs действие:
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {STATIVE_TRAPS.map((item) => (
              <div
                key={item.verb}
                className="space-y-2 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900/90"
              >
                <h3 className="text-base font-bold text-indigo-700 dark:text-indigo-300">
                  {item.verb}
                </h3>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-transparent dark:bg-slate-950/60">
                  <span className="text-slate-600 dark:text-slate-400">
                    Состояние ({item.stativeMeaning}):
                  </span>
                  <p className="mt-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                    {item.stativeExample}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs dark:border-transparent dark:bg-slate-950/60">
                  <span className="text-slate-600 dark:text-slate-400">
                    Действие ({item.actionMeaning}):
                  </span>
                  <p className="mt-0.5 font-medium text-amber-700 dark:text-amber-300">
                    {item.actionExample}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
