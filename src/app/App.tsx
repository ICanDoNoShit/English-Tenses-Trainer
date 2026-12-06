import {
  AlertTriangle,
  BookOpen,
  Compass,
  MessageSquare,
  PenLine,
  PlayCircle,
  Settings,
  Sparkles,
  Type,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { ArticlesView } from '../components/articles/ArticlesView';
import { RoleplayChatView } from '../components/chat/RoleplayChatView';
import { QuickCheatSheetModal } from '../components/common/QuickCheatSheetModal';
import { getRankProgress } from '../data/rewards';
import { LadderView } from '../components/curriculum/LadderView';
import { GeneratorView } from '../components/generator/GeneratorView';
import { MistakesView } from '../components/mistakes/MistakesView';
import { PracticeView } from '../components/practice/PracticeView';
import { ReferenceView } from '../components/reference/ReferenceView';
import { SettingsView } from '../components/settings/SettingsView';
import { WritingView } from '../components/writing/WritingView';
import { useAppStore, type AppTab } from '../stores/useAppStore';

export function App() {
  const activeTab = useAppStore((s) => s.activeTab);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const initApp = useAppStore((s) => s.initApp);
  const dueSrsCount = useAppStore((s) => s.dueSrsCount);
  const unreviewedJournalCount = useAppStore((s) => s.unreviewedJournalCount);
  const questionsCount = useAppStore((s) => s.questionsCount);
  const groqKeys = useAppStore((s) => s.groqKeys);
  const session = useAppStore((s) => s.session);
  const settings = useAppStore((s) => s.settings);
  const rank = getRankProgress(settings.xp ?? 0);
  const [initError, setInitError] = useState<string | null>(null);

  useEffect(() => {
    initApp().catch((err) => {
      setInitError(err instanceof Error ? err.message : 'Не удалось инициализировать приложение');
    });
  }, [initApp]);

  const readyKeys = groqKeys.filter(
    (k) => k.enabled && k.status !== 'invalid' && (k.cooldownUntil ?? 0) <= Date.now()
  ).length;

  const navItems: {
    id: AppTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'ladder', label: 'Лесенка', icon: <Compass className="h-4 w-4" /> },
    {
      id: 'practice',
      label: 'Тренировка',
      icon: <PlayCircle className="h-4 w-4" />,
      badge:
        session && !session.infiniteMode
          ? Math.max(0, session.questions.length - session.currentIndex)
          : undefined,
    },
    { id: 'articles', label: 'Артикли a/the', icon: <Type className="h-4 w-4" /> },
    { id: 'chat', label: 'Диалог с ИИ', icon: <MessageSquare className="h-4 w-4" /> },
    {
      id: 'writing',
      label: 'Письмо и дневник',
      icon: <PenLine className="h-4 w-4" />,
      badge: unreviewedJournalCount > 0 ? unreviewedJournalCount : undefined,
    },
    { id: 'reference', label: 'Справочник', icon: <BookOpen className="h-4 w-4" /> },
    {
      id: 'mistakes',
      label: 'Ошибки и SRS',
      icon: <AlertTriangle className="h-4 w-4" />,
      badge: dueSrsCount > 0 ? dueSrsCount : undefined,
    },
    {
      id: 'generator',
      label: 'База вопросов',
      icon: <Sparkles className="h-4 w-4" />,
      badge: questionsCount,
    },
    { id: 'settings', label: 'Настройки', icon: <Settings className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar / Top Nav */}
        <aside className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-xs lg:h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0 lg:p-4 dark:border-slate-800 dark:bg-slate-900/95">
          <div className="flex items-center justify-between gap-2 lg:block">
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-indigo-500 sm:text-lg dark:text-indigo-400">
                TenseLab
              </h1>
              <p className="hidden text-[11px] text-slate-500 sm:block dark:text-slate-400">
                Active English B1–B2
              </p>
            </div>
            <div className="flex items-center gap-1.5 lg:block">
              <div className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2 py-1 text-[11px] font-semibold text-indigo-700 lg:hidden dark:text-indigo-300">
                Lv.{rank.current.level} · {settings.xp ?? 0} XP
              </div>
              <div className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] text-slate-600 lg:mt-3 dark:border-slate-800 dark:text-slate-400">
                Groq: <strong className="text-emerald-400">{readyKeys}</strong>
              </div>
            </div>
            <div className="hidden rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1.5 text-[11px] lg:mt-2 lg:block">
              <div className="flex items-center justify-between font-semibold text-indigo-700 dark:text-indigo-300">
                <span>Lv.{rank.current.level} · {rank.current.title}</span>
                <span>{settings.xp ?? 0} XP</span>
              </div>
              <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full bg-indigo-500 transition-all"
                  style={{ width: `${rank.progressPct}%` }}
                />
              </div>
            </div>
          </div>

          <nav className="mt-2.5 flex flex-nowrap gap-1.5 overflow-x-auto pb-1 lg:mt-4 lg:flex-col lg:overflow-visible">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3 py-2 text-xs font-medium transition ${
                    active
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                        active
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="min-w-0 flex-1 p-3 sm:p-6 lg:p-8">
          {initError && (
            <div className="mb-4 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
              Ошибка инициализации базы данных: {initError}
            </div>
          )}
          {activeTab === 'ladder' && <LadderView />}
          {activeTab === 'practice' && <PracticeView />}
          {activeTab === 'articles' && <ArticlesView />}
          {activeTab === 'chat' && <RoleplayChatView />}
          {activeTab === 'writing' && <WritingView />}
          {activeTab === 'reference' && <ReferenceView />}
          {activeTab === 'mistakes' && <MistakesView />}
          {activeTab === 'generator' && <GeneratorView />}
          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      <QuickCheatSheetModal />
    </div>
  );
}
