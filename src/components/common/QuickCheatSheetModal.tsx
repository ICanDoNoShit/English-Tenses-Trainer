import { X } from 'lucide-react';
import { TOPIC_CATALOG } from '../../data/curriculum';
import { TOPIC_THEORY } from '../../data/theoryGuides';
import { useAppStore } from '../../stores/useAppStore';

export function QuickCheatSheetModal() {
  const open = useAppStore((s) => s.cheatSheetOpen);
  const setOpen = useAppStore((s) => s.setCheatSheetOpen);
  const session = useAppStore((s) => s.session);

  if (!open) return null;

  const activeTopics = session?.topics ?? [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-base font-semibold">Быстрая шпаргалка по текущим темам</h3>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3.5">
          {activeTopics.map((id) => {
            const theory = TOPIC_THEORY[id];
            const meta = TOPIC_CATALOG[id];
            if (!theory && !meta) return null;

            return (
              <div key={id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-indigo-300">
                    {theory?.title ?? meta?.title}
                  </span>
                  <code className="rounded bg-slate-800 px-2 py-0.5 text-xs text-amber-300">
                    {theory?.formulas.pos ?? meta?.formula}
                  </code>
                </div>

                <p className="text-xs leading-relaxed text-slate-300">
                  {theory?.coreIdeaRu ?? meta?.descriptionRu}
                </p>

                {theory && theory.whenToUse[0] && (
                  <p className="text-xs text-emerald-300">
                    Пример: {theory.whenToUse[0].exampleEn}{' '}
                    <span className="text-slate-400">({theory.whenToUse[0].translationRu})</span>
                  </p>
                )}

                {theory && theory.mistakes[0] && (
                  <p className="text-[11px] text-slate-300">
                    Ловушка:{' '}
                    <span className="text-rose-300 line-through">{theory.mistakes[0].wrongEn}</span>{' '}
                    → <span className="text-emerald-300">{theory.mistakes[0].rightEn}</span>
                  </p>
                )}
              </div>
            );
          })}

          {activeTopics.length === 0 && (
            <p className="text-sm text-slate-400">
              Открой раздел «Справочник → Конспекты», чтобы изучить любую тему.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
