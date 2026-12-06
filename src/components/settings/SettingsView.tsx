import { AlertCircle, CheckCircle2, Download, KeyRound, Moon, Plus, RefreshCw, ShieldCheck, Sun, Trash2, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { exportFullBackup, importFullBackup } from '../../services/backupService';
import { fetchAvailableGroqModels, testGroqKeyRecord } from '../../services/groqClient';
import {
  AVAILABLE_GROQ_MODELS,
  getActiveGroqModel,
  maskGroqKey,
  parseBulkGroqKeys,
} from '../../services/settingsService';
import { useAppStore } from '../../stores/useAppStore';

export function SettingsView() {
  const settings = useAppStore((s) => s.settings);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const groqKeys = useAppStore((s) => s.groqKeys);
  const setGroqKeys = useAppStore((s) => s.setGroqKeys);
  const initApp = useAppStore((s) => s.initApp);

  const [bulkInput, setBulkInput] = useState('');
  const [testingKeys, setTestingKeys] = useState(false);
  const [liveModels, setLiveModels] = useState<string[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelsMsg, setModelsMsg] = useState('');
  const [includeKeysInBackup, setIncludeKeysInBackup] = useState(false);
  const [backupMessage, setBackupMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const hasActiveCooldown = groqKeys.some((k) => k.status === 'cooldown' && k.cooldownUntil > now);

  useEffect(() => {
    if (!hasActiveCooldown) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [hasActiveCooldown]);

  const handleAddBulkKeys = () => {
    const parsed = parseBulkGroqKeys(bulkInput);
    if (parsed.length === 0) return;
    const existingSet = new Set(groqKeys.map((k) => k.key));
    const additions = parsed
      .filter((k) => !existingSet.has(k))
      .map((key, idx) => ({
        id: `key_${Date.now()}_${idx}`,
        key,
        label: `Ключ #${groqKeys.length + idx + 1}`,
        enabled: true,
        status: 'ready' as const,
        cooldownUntil: 0,
        requestsCount: 0,
      }));
    setGroqKeys([...groqKeys, ...additions]);
    setBulkInput('');
  };

  const handleTestAllKeys = async () => {
    const keysSnapshot = useAppStore.getState().groqKeys;
    if (keysSnapshot.length === 0) return;
    setTestingKeys(true);
    const model = getActiveGroqModel(settings);
    const resultsById = new Map<string, (typeof keysSnapshot)[number]>();
    for (const k of keysSnapshot) {
      if (!k.enabled) continue;
      const tested = await testGroqKeyRecord(k, model);
      resultsById.set(k.id, tested);
    }
    const latestKeys = useAppStore.getState().groqKeys;
    setGroqKeys(
      latestKeys.map((k) => {
        const tested = resultsById.get(k.id);
        return tested ? { ...k, ...tested, enabled: k.enabled, label: k.label } : k;
      })
    );
    setTestingKeys(false);
  };

  const handleExportBackup = async () => {
    const json = await exportFullBackup(includeKeysInBackup);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tenselab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importFullBackup(text);
      await initApp();
      setBackupMessage({
        type: 'success',
        text: `Бэкап импортирован: +${res.questionsAdded} заданий, +${res.journalAdded} записей дневника.`,
      });
    } catch (err) {
      setBackupMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Ошибка чтения файла бэкапа',
      });
    } finally {
      input.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Groq Keys Manager */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white">
              <KeyRound className="h-5 w-5 text-indigo-500 dark:text-indigo-400" />
              <span>Ключи Groq API и ротация</span>
            </h2>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
              Ключи хранятся локально в <code>localStorage</code> браузера и отправляются только на{' '}
              <code>api.groq.com</code>. Ротация идёт по кругу с фиксированным cooldown 60с при 429.
            </p>
          </div>

          <button
            type="button"
            disabled={testingKeys || groqKeys.length === 0}
            onClick={handleTestAllKeys}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{testingKeys ? 'Проверяю...' : 'Проверить все ключи'}</span>
          </button>
        </div>

        {/* List of keys */}
        <div className="space-y-2">
          {groqKeys.map((k) => {
            const onCooldown = k.status === 'cooldown' && k.cooldownUntil > now;
            const statusText =
              k.status === 'invalid'
                ? 'Невалиден'
                : onCooldown
                  ? `Cooldown ${Math.max(1, Math.ceil((k.cooldownUntil - now) / 1000))}с`
                  : 'Готов';
            const statusStyle =
              k.status === 'invalid'
                ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                : onCooldown
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';

            return (
              <div
                key={k.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-950/60"
              >
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={k.enabled}
                    onChange={() =>
                      setGroqKeys(
                        groqKeys.map((item) =>
                          item.id === k.id ? { ...item, enabled: !item.enabled } : item
                        )
                      )
                    }
                  />
                  <div>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{k.label}</span>
                    <code className="ml-2 text-slate-500 dark:text-slate-400">{maskGroqKey(k.key)}</code>
                    {k.lastError && <p className="text-[11px] text-rose-600 dark:text-rose-400">{k.lastError}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-[11px] text-slate-500">Запросов: {k.requestsCount}</span>
                  <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${statusStyle}`}>
                    {statusText}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGroqKeys(groqKeys.filter((item) => item.id !== k.id))}
                    className="text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400"
                    title="Удалить ключ"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bulk paste */}
        <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
          <textarea
            rows={2}
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            placeholder="Вставь один или несколько ключей (поддерживаются строки вида groq: gsk_... и // комментарии)..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-2.5 font-mono text-xs text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:placeholder:text-slate-500"
          />
          <button
            type="button"
            disabled={!bulkInput.trim()}
            onClick={handleAddBulkKeys}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-medium text-slate-800 hover:border-indigo-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Добавить ключи</span>
          </button>
        </div>
      </div>

      {/* Model & Theme */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Модель Groq</h3>
            <button
              type="button"
              disabled={loadingModels}
              onClick={async () => {
                setLoadingModels(true);
                setModelsMsg('');
                try {
                  const list = await fetchAvailableGroqModels();
                  setLiveModels(list);
                  setModelsMsg(`Загружено чат-моделей: ${list.length}`);
                } catch (err) {
                  setModelsMsg(err instanceof Error ? err.message : 'Ошибка загрузки');
                } finally {
                  setLoadingModels(false);
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-[11px] text-slate-700 hover:border-indigo-500 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <RefreshCw className={`h-3 w-3 ${loadingModels ? 'animate-spin' : ''}`} />
              <span>Обновить список с Groq</span>
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            По умолчанию используется <code>openai/gpt-oss-120b</code>.
          </p>
          <select
            value={settings.groqModel}
            onChange={(e) => updateSettings({ groqModel: e.target.value })}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            {AVAILABLE_GROQ_MODELS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
            {liveModels
              .filter((id) => !AVAILABLE_GROQ_MODELS.some((m) => m.id === id))
              .map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            {settings.groqModel &&
              !AVAILABLE_GROQ_MODELS.some((m) => m.id === settings.groqModel) &&
              !liveModels.includes(settings.groqModel) && (
                <option value={settings.groqModel}>{settings.groqModel}</option>
              )}
          </select>
          {modelsMsg && <p className="text-[11px] text-indigo-600 dark:text-indigo-300">{modelsMsg}</p>}
          <input
            type="text"
            value={settings.customGroqModel}
            onChange={(e) => updateSettings({ customGroqModel: e.target.value })}
            placeholder="Или впиши свой ID модели Groq..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Оформление</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">Тёмная тема включена по умолчанию</p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-800 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span>Светлая</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-indigo-500" />
                  <span>Тёмная</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-2.5 border-t border-slate-200 pt-3 dark:border-slate-800">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Полный бэкап (IndexedDB + настройки)</h4>
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={includeKeysInBackup}
                onChange={(e) => setIncludeKeysInBackup(e.target.checked)}
              />
              <span>Включить API-ключи Groq в файл бэкапа</span>
            </label>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportBackup}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800 hover:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Экспорт JSON</span>
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-800 hover:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white">
                <Upload className="h-3.5 w-3.5" />
                <span>Импорт JSON</span>
                <input
                  type="file"
                  accept="application/json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
              </label>
            </div>
            {backupMessage && (
              <p
                className={`flex items-center gap-1.5 text-xs ${
                  backupMessage.type === 'error'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {backupMessage.type === 'error' ? (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{backupMessage.text}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
