import { CheckCircle2, Download, KeyRound, Moon, Plus, RefreshCw, ShieldCheck, Sun, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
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
  const [backupMsg, setBackupMsg] = useState('');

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
    if (groqKeys.length === 0) return;
    setTestingKeys(true);
    const model = getActiveGroqModel(settings);
    const updated = [];
    for (const k of groqKeys) {
      if (!k.enabled) {
        updated.push(k);
        continue;
      }
      updated.push(await testGroqKeyRecord(k, model));
    }
    setGroqKeys(updated);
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
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await importFullBackup(text);
      await initApp();
      setBackupMsg(`Бэкап импортирован: +${res.questionsAdded} заданий, +${res.journalAdded} записей дневника.`);
    } catch (err) {
      setBackupMsg(err instanceof Error ? err.message : 'Ошибка чтения файла бэкапа');
    }
  };

  return (
    <div className="space-y-6">
      {/* Groq Keys Manager */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold text-white">
              <KeyRound className="h-5 w-5 text-indigo-400" />
              <span>Ключи Groq API и ротация</span>
            </h2>
            <p className="mt-1 text-xs text-slate-400">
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
            const onCooldown = k.status === 'cooldown' && k.cooldownUntil > Date.now();
            const statusText =
              k.status === 'invalid'
                ? 'Невалиден'
                : onCooldown
                  ? `Cooldown ${Math.ceil((k.cooldownUntil - Date.now()) / 1000)}с`
                  : 'Готов';
            const statusStyle =
              k.status === 'invalid'
                ? 'bg-rose-500/15 text-rose-300'
                : onCooldown
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-emerald-500/15 text-emerald-300';

            return (
              <div
                key={k.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/60 px-3.5 py-2.5 text-xs"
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
                    <span className="font-semibold text-slate-200">{k.label}</span>
                    <code className="ml-2 text-slate-400">{maskGroqKey(k.key)}</code>
                    {k.lastError && <p className="text-[11px] text-rose-400">{k.lastError}</p>}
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
                    className="text-slate-500 hover:text-rose-400"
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
        <div className="space-y-2 border-t border-slate-800 pt-3">
          <textarea
            rows={2}
            value={bulkInput}
            onChange={(e) => setBulkInput(e.target.value)}
            placeholder="Вставь один или несколько ключей (поддерживаются строки вида groq: gsk_... и // комментарии)..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 font-mono text-xs text-slate-200 placeholder:text-slate-500"
          />
          <button
            type="button"
            disabled={!bulkInput.trim()}
            onClick={handleAddBulkKeys}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-medium text-white hover:border-indigo-500 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Добавить ключи</span>
          </button>
        </div>
      </div>

      {/* Model & Theme */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white">Модель Groq</h3>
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
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-[11px] text-slate-200 hover:border-indigo-500 disabled:opacity-50"
            >
              <RefreshCw className={`h-3 w-3 ${loadingModels ? 'animate-spin' : ''}`} />
              <span>Обновить список с Groq</span>
            </button>
          </div>
          <p className="text-xs text-slate-400">
            По умолчанию используется <code>openai/gpt-oss-120b</code>.
          </p>
          <select
            value={settings.groqModel}
            onChange={(e) => updateSettings({ groqModel: e.target.value })}
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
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
          </select>
          {modelsMsg && <p className="text-[11px] text-indigo-300">{modelsMsg}</p>}
          <input
            type="text"
            value={settings.customGroqModel}
            onChange={(e) => updateSettings({ customGroqModel: e.target.value })}
            placeholder="Или впиши свой ID модели Groq..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-500"
          />
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-white">Оформление</h3>
              <p className="text-xs text-slate-400">Тёмная тема включена по умолчанию</p>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:border-indigo-500"
            >
              {settings.theme === 'dark' ? (
                <>
                  <Sun className="h-4 w-4 text-amber-300" />
                  <span>Светлая</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-indigo-300" />
                  <span>Тёмная</span>
                </>
              )}
            </button>
          </div>

          <div className="border-t border-slate-800 pt-3 space-y-2.5">
            <h4 className="text-sm font-semibold text-white">Полный бэкап (IndexedDB + настройки)</h4>
            <label className="flex items-center gap-2 text-xs text-slate-400">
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
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-white hover:border-indigo-500"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Экспорт JSON</span>
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-medium text-white hover:border-emerald-500">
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
            {backupMsg && (
              <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{backupMsg}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
