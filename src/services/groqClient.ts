import {
  getActiveGroqModel,
  loadGroqKeys,
  loadLastKeyIndex,
  loadSettings,
  saveGroqKeys,
  saveLastKeyIndex,
} from './settingsService';
import type { GroqKeyRecord } from '../types/storage';

const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODELS_ENDPOINT = 'https://api.groq.com/openai/v1/models';
const FIXED_COOLDOWN_MS = 60_000;

export interface GroqCompletionOptions {
  messages: { role: 'system' | 'user' | 'assistant'; content: string }[];
  temperature?: number;
  maxTokens?: number;
  expectJson?: boolean;
}

export interface GroqCompletionResponse {
  content: string;
  usedKeyLabel: string;
  model: string;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(header: string | null): number {
  if (!header) return FIXED_COOLDOWN_MS;
  const trimmed = header.trim();
  let ms: number | null = null;
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    ms = Math.round(Number(trimmed) * 1000);
  } else {
    const parsedDate = Date.parse(trimmed);
    if (!Number.isNaN(parsedDate)) {
      ms = parsedDate - Date.now();
    }
  }
  if (ms === null || !Number.isFinite(ms)) return FIXED_COOLDOWN_MS;
  return Math.min(300_000, Math.max(5_000, ms));
}

function selectNextKey(keys: GroqKeyRecord[], startIndex: number): { record: GroqKeyRecord; index: number } | null {
  const now = Date.now();
  const len = keys.length;
  if (len === 0) return null;

  for (let offset = 0; offset < len; offset++) {
    const idx = (startIndex + offset) % len;
    const candidate = keys[idx];
    if (!candidate.enabled) continue;
    if (candidate.status === 'invalid') continue;
    if (candidate.cooldownUntil > now) continue;
    return { record: candidate, index: idx };
  }
  return null;
}

function getSoonestCooldownSeconds(keys: GroqKeyRecord[]): number | null {
  const now = Date.now();
  const waiting = keys
    .filter((k) => k.enabled && k.status !== 'invalid' && k.cooldownUntil > now)
    .map((k) => Math.ceil((k.cooldownUntil - now) / 1000));
  if (waiting.length === 0) return null;
  return Math.min(...waiting);
}

async function performRawFetch(
  apiKey: string,
  model: string,
  options: GroqCompletionOptions,
  useJsonFormat: boolean
): Promise<Response> {
  const body: Record<string, unknown> = {
    model,
    messages: options.messages,
    temperature: options.temperature ?? 0.4,
    max_completion_tokens: options.maxTokens ? Math.max(options.maxTokens, 1024) : 3200,
  };
  if (useJsonFormat) {
    body.response_format = { type: 'json_object' };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 45_000);
  try {
    return await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function callGroqWithRotation(
  options: GroqCompletionOptions,
  onKeysUpdated?: (keys: GroqKeyRecord[]) => void
): Promise<GroqCompletionResponse> {
  let keys = loadGroqKeys();
  const settings = loadSettings();
  const model = getActiveGroqModel(settings);

  const enabledCount = keys.filter((k) => k.enabled && k.status !== 'invalid').length;
  if (enabledCount === 0) {
    throw new Error('Нет активных ключей Groq. Добавь рабочий ключ в разделе «Настройки».');
  }

  let currentStartIdx = loadLastKeyIndex() % Math.max(1, keys.length);
  const maxAttempts = Math.max(enabledCount * 2, 2);
  let lastErrorMsg = 'Неизвестная ошибка Groq API';

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const picked = selectNextKey(keys, currentStartIdx);
    if (!picked) {
      const waitSec = getSoonestCooldownSeconds(keys);
      if (waitSec !== null) {
        throw new Error(
          `Все активные ключи Groq временно на лимите (429). Ближайший освободится через ${waitSec} сек. Можно подождать или скопировать промпт для внешнего ИИ.`
        );
      }
      throw new Error('Все доступные ключи Groq недействительны или отключены. Проверь раздел «Настройки».');
    }

    const { record, index } = picked;
    currentStartIdx = (index + 1) % keys.length;
    saveLastKeyIndex(currentStartIdx);

    const tryWithJsonMode = Boolean(options.expectJson);

    try {
      let res = await performRawFetch(record.key, model, options, tryWithJsonMode);

      // Fallback on Groq 400 json_validate_failed (common with Russian quotes/apostrophes)
      if (res.status === 400 && tryWithJsonMode) {
        const errText = await res.text();
        if (errText.includes('json_validate_failed') || errText.includes('response_format')) {
          res = await performRawFetch(record.key, model, options, false);
        } else {
          lastErrorMsg = `HTTP 400: ${errText.slice(0, 180)}`;
          throw new Error(lastErrorMsg);
        }
      }

      if (res.status === 429) {
        const cooldownMs = parseRetryAfterMs(res.headers.get('retry-after'));
        const cooldownSec = Math.ceil(cooldownMs / 1000);
        keys = keys.map((k) =>
          k.id === record.id
            ? {
                ...k,
                status: 'cooldown',
                cooldownUntil: Date.now() + cooldownMs,
                lastError: `429 Rate Limit (cooldown ${cooldownSec}с)`,
              }
            : k
        );
        saveGroqKeys(keys);
        onKeysUpdated?.(keys);
        lastErrorMsg = `Rate limit (429, ${cooldownSec}с)`;
        continue;
      }

      if (res.status === 401 || res.status === 403) {
        keys = keys.map((k) =>
          k.id === record.id
            ? {
                ...k,
                status: 'invalid',
                lastError: `HTTP ${res.status}: ключ отклонён`,
              }
            : k
        );
        saveGroqKeys(keys);
        onKeysUpdated?.(keys);
        lastErrorMsg = `Ключ ${record.label} невалиден (${res.status})`;
        continue;
      }

      if (res.status >= 500) {
        lastErrorMsg = `Groq server error (${res.status})`;
        await sleep(1200);
        continue;
      }

      if (res.status === 413 || res.status === 422) {
        const errBody = await res.text();
        throw new Error(`Groq HTTP ${res.status}: ${errBody.slice(0, 200)}`);
      }

      if (res.status === 404) {
        const errBody = await res.text();
        throw new Error(
          `Модель "${model}" не найдена или недоступна на Groq (404). Открой «Настройки» и нажми «Обновить список моделей с Groq». Детали: ${errBody.slice(0, 120)}`
        );
      }

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`Groq HTTP ${res.status}: ${errBody.slice(0, 200)}`);
      }

      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const rawContent = data.choices?.[0]?.message?.content?.trim();
      const content = rawContent
        ?.replace(/<think>[\s\S]*?<\/think>/gi, '')
        .replace(/<think>[\s\S]*$/gi, '')
        .trim();
      if (!content) {
        throw new Error('Groq вернул пустой ответ.');
      }

      keys = keys.map((k) =>
        k.id === record.id
          ? {
              ...k,
              status: 'ready',
              cooldownUntil: 0,
              requestsCount: (k.requestsCount ?? 0) + 1,
              lastUsedAt: Date.now(),
              lastError: undefined,
            }
          : k
      );
      saveGroqKeys(keys);
      onKeysUpdated?.(keys);

      return { content, usedKeyLabel: record.label, model };
    } catch (err) {
      lastErrorMsg = err instanceof Error ? err.message : String(err);
      if (
        lastErrorMsg.startsWith('Groq HTTP 400') ||
        lastErrorMsg.startsWith('Groq HTTP 413') ||
        lastErrorMsg.startsWith('Groq HTTP 422') ||
        lastErrorMsg.startsWith('HTTP 400') ||
        lastErrorMsg.startsWith('Модель "')
      ) {
        throw err;
      }
      await sleep(900);
    }
  }

  throw new Error(`Не удалось выполнить запрос к Groq: ${lastErrorMsg}`);
}

export async function testGroqKeyRecord(record: GroqKeyRecord, model: string): Promise<GroqKeyRecord> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20_000);
  try {
    const res = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${record.key}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: 'Say OK' }],
        max_completion_tokens: 32,
        temperature: 0,
      }),
      signal: controller.signal,
    });

    if (res.ok) {
      return {
        ...record,
        status: 'ready',
        cooldownUntil: 0,
        lastUsedAt: Date.now(),
        lastError: undefined,
      };
    }
    if (res.status === 429) {
      const cooldownMs = parseRetryAfterMs(res.headers.get('retry-after'));
      const cooldownSec = Math.ceil(cooldownMs / 1000);
      return {
        ...record,
        status: 'cooldown',
        cooldownUntil: Date.now() + cooldownMs,
        lastError: `429 Rate Limit (cooldown ${cooldownSec}с)`,
      };
    }
    if (res.status === 401 || res.status === 403) {
      return {
        ...record,
        status: 'invalid',
        lastError: `HTTP ${res.status}: неверный или отозванный ключ`,
      };
    }
    return {
      ...record,
      lastError: `HTTP ${res.status}`,
    };
  } catch (err) {
    return {
      ...record,
      lastError: err instanceof Error ? err.message : 'Сетевая ошибка',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function fetchAvailableGroqModels(): Promise<string[]> {
  const keys = loadGroqKeys();
  const candidates = keys.filter((k) => k.enabled && k.status !== 'invalid');
  if (candidates.length === 0) {
    throw new Error('Нет активного ключа Groq для загрузки списка моделей.');
  }

  let lastError = 'Неизвестная ошибка';
  for (const active of candidates) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 20_000);
    try {
      const res = await fetch(GROQ_MODELS_ENDPOINT, {
        headers: { Authorization: `Bearer ${active.key}` },
        signal: controller.signal,
      });
      if (!res.ok) {
        lastError = `HTTP ${res.status}`;
        if (res.status === 401 || res.status === 403 || res.status === 429) {
          continue;
        }
        throw new Error(`Не удалось загрузить модели Groq (HTTP ${res.status})`);
      }

      const data = (await res.json()) as { data?: { id: string }[] };
      const ignored = ['whisper', 'orpheus', 'guard', 'safeguard', 'tts'];
      return (data.data ?? [])
        .map((m) => m.id)
        .filter((id) => !ignored.some((word) => id.toLowerCase().includes(word)))
        .sort();
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Сетевая ошибка';
      continue;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  throw new Error(`Не удалось загрузить модели Groq (${lastError})`);
}
