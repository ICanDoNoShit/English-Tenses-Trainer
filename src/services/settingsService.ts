import type { AppSettings, GroqKeyRecord } from '../types/storage';

const SETTINGS_KEY = 'tense_lab_settings_v1';
const GROQ_KEYS_KEY = 'tense_lab_groq_keys_v1';
const LAST_KEY_INDEX_KEY = 'tense_lab_last_key_idx_v1';

export const AVAILABLE_GROQ_MODELS = [
  { id: 'openai/gpt-oss-120b', label: 'OpenAI GPT-OSS 120B (рекомендуется)' },
  { id: 'openai/gpt-oss-20b', label: 'OpenAI GPT-OSS 20B (быстрая)' },
  { id: 'qwen/qwen3-32b', label: 'Qwen 3 32B' },
];

const DEPRECATED_MODELS = new Set([
  'llama-3.3-70b-versatile',
  'meta-llama/llama-4-maverick-17b-128e-instruct',
]);

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  groqModel: 'openai/gpt-oss-120b',
  customGroqModel: '',
  completedStepIds: [],
  topicStats: {},
  modeStats: {},
  sessionHistory: [],
  stepMastery: {},
  xp: 0,
  lastKeyIndex: 0,
  streakDays: 0,
};

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    const rawModel = parsed.groqModel ?? DEFAULT_SETTINGS.groqModel;
    const migratedModel = DEPRECATED_MODELS.has(rawModel)
      ? DEFAULT_SETTINGS.groqModel
      : rawModel;

    const result: AppSettings = {
      ...DEFAULT_SETTINGS,
      ...parsed,
      groqModel: migratedModel,
      topicStats: parsed.topicStats ?? {},
      modeStats: parsed.modeStats ?? {},
      stepMastery: parsed.stepMastery ?? {},
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      sessionHistory: Array.isArray(parsed.sessionHistory) ? parsed.sessionHistory : [],
      completedStepIds: Array.isArray(parsed.completedStepIds) ? parsed.completedStepIds : [],
    };
    if (migratedModel !== rawModel) {
      saveSettings(result);
    }

    return result;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadLastKeyIndex(): number {
  try {
    const raw = localStorage.getItem(LAST_KEY_INDEX_KEY);
    if (raw === null) return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

export function saveLastKeyIndex(index: number): void {
  try {
    localStorage.setItem(LAST_KEY_INDEX_KEY, String(Math.max(0, Math.floor(index))));
  } catch {
    // ignore storage errors
  }
}

export function getActiveGroqModel(settings: AppSettings): string {
  const custom = settings.customGroqModel.trim();
  return custom.length > 0 ? custom : settings.groqModel;
}

/**
 * Parses bulk-pasted Groq keys. Supports raw `gsk_...` lines, `groq: gsk_...` prefixes,
 * comma-separated values, and ignores `//` comments or revoked comments.
 */
export function parseBulkGroqKeys(rawText: string): string[] {
  const found: string[] = [];
  const lines = rawText.split(/[\r\n,]+/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('//') || line.startsWith('#')) continue;
    const match = line.match(/\bgsk_[A-Za-z0-9_-]{16,}\b/);
    if (match && !found.includes(match[0])) {
      found.push(match[0]);
    }
  }
  return found;
}

function seedKeysFromEnv(): GroqKeyRecord[] {
  const envRaw = import.meta.env.DEV ? (import.meta.env.VITE_INITIAL_GROQ_KEYS ?? '') : '';
  const keys = parseBulkGroqKeys(envRaw);
  return keys.map((key, idx) => ({
    id: `env_key_${idx + 1}`,
    key,
    label: `Ключ #${idx + 1}`,
    enabled: true,
    status: 'ready',
    cooldownUntil: 0,
    requestsCount: 0,
  }));
}

export function loadGroqKeys(): GroqKeyRecord[] {
  try {
    const raw = localStorage.getItem(GROQ_KEYS_KEY);
    if (!raw) {
      const seeded = seedKeysFromEnv();
      if (seeded.length > 0) {
        saveGroqKeys(seeded);
      }
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GroqKeyRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveGroqKeys(keys: GroqKeyRecord[]): void {
  localStorage.setItem(GROQ_KEYS_KEY, JSON.stringify(keys));
}

export function maskGroqKey(key: string): string {
  if (key.length <= 10) return 'gsk_••••';
  return `${key.slice(0, 6)}••••${key.slice(-4)}`;
}

const SEEN_IDS_KEY = 'tense_lab_seen_ids_v1';

export function loadSeenQuestionIds(): Set<string> {
  try {
    const raw = localStorage.getItem(SEEN_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

export function markQuestionSeen(id: string): void {
  try {
    const seen = Array.from(loadSeenQuestionIds());
    const filtered = seen.filter((x) => x !== id);
    filtered.push(id);
    localStorage.setItem(SEEN_IDS_KEY, JSON.stringify(filtered.slice(-1000)));
  } catch {
    // ignore storage errors
  }
}
