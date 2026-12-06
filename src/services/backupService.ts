import { AnyQuestionRawSchema, type StoredQuestion } from '../types/questions';
import type { TopicId } from '../types/grammar';
import type { AppSettings, ErrorLogEntry, GroqKeyRecord, JournalEntry, SrsRecord } from '../types/storage';
import {
  getAllErrorLogs,
  getAllJournalEntries,
  getAllQuestions,
  getAllSrsRecords,
  saveErrorLog,
  saveJournalEntry,
  saveQuestions,
  saveSrsRecord,
} from './db';
import { loadGroqKeys, loadSettings, saveGroqKeys, saveSettings } from './settingsService';

export interface FullBackupPayload {
  backupVersion: 1;
  exportedAt: number;
  settings: AppSettings;
  questions: StoredQuestion[];
  journal: JournalEntry[];
  srs: SrsRecord[];
  errorLog: ErrorLogEntry[];
  groqKeys?: GroqKeyRecord[];
}

export async function exportFullBackup(includeKeys: boolean): Promise<string> {
  const [questions, journal, srs, errorLog] = await Promise.all([
    getAllQuestions(),
    getAllJournalEntries(),
    getAllSrsRecords(),
    getAllErrorLogs(),
  ]);

  const payload: FullBackupPayload = {
    backupVersion: 1,
    exportedAt: Date.now(),
    settings: loadSettings(),
    questions,
    journal,
    srs,
    errorLog,
  };

  if (includeKeys) {
    payload.groqKeys = loadGroqKeys();
  }

  return JSON.stringify(payload, null, 2);
}

export async function importFullBackup(rawJson: string): Promise<{
  questionsAdded: number;
  journalAdded: number;
}> {
  const parsed = JSON.parse(rawJson) as Partial<FullBackupPayload>;
  if (!parsed || parsed.backupVersion !== 1) {
    throw new Error('Неверный формат файла бэкапа (ожидался backupVersion: 1).');
  }

  if (
    parsed.settings !== undefined &&
    (typeof parsed.settings !== 'object' ||
      parsed.settings === null ||
      Array.isArray(parsed.settings))
  ) {
    throw new Error('Некорректный формат настроек в файле бэкапа.');
  }

  const existingQuestions = await getAllQuestions();
  const validQuestionIds = new Set(existingQuestions.map((q) => q.id));

  let questionsAdded = 0;
  if (Array.isArray(parsed.questions)) {
    const hashes = new Set(existingQuestions.map((q) => q.contentHash));
    const toAdd: StoredQuestion[] = [];
    for (const rawQ of parsed.questions) {
      if (!rawQ || typeof rawQ !== 'object') continue;
      const candidate = rawQ as Partial<StoredQuestion>;
      if (
        typeof candidate.contentHash !== 'string' ||
        candidate.contentHash.length === 0 ||
        hashes.has(candidate.contentHash)
      ) {
        continue;
      }
      if (
        candidate.source !== 'builtin' &&
        candidate.source !== 'groq' &&
        candidate.source !== 'manual_import'
      ) {
        continue;
      }
      if (typeof candidate.createdAt !== 'number' || !Number.isFinite(candidate.createdAt)) {
        continue;
      }
      const validated = AnyQuestionRawSchema.safeParse(rawQ);
      if (!validated.success) continue;
      hashes.add(candidate.contentHash);
      toAdd.push({
        ...validated.data,
        topics: validated.data.topics as TopicId[],
        source: candidate.source,
        contentHash: candidate.contentHash,
        createdAt: candidate.createdAt,
      });
    }
    await saveQuestions(toAdd);
    for (const q of toAdd) {
      validQuestionIds.add(q.id);
    }
    questionsAdded = toAdd.length;
  }

  let journalAdded = 0;
  if (Array.isArray(parsed.journal)) {
    for (const rawEntry of parsed.journal) {
      if (!rawEntry || typeof rawEntry !== 'object') continue;
      const entry = rawEntry as Partial<JournalEntry>;
      if (
        typeof entry.id !== 'string' ||
        entry.id.length === 0 ||
        typeof entry.createdAt !== 'number' ||
        !Number.isFinite(entry.createdAt) ||
        !Array.isArray(entry.topics) ||
        (entry.sourceMode !== 'free_writing' &&
          entry.sourceMode !== 'micro_dialogue' &&
          entry.sourceMode !== 'translation') ||
        typeof entry.userText !== 'string' ||
        (entry.status !== 'unreviewed' &&
          entry.status !== 'reviewed_groq' &&
          entry.status !== 'reviewed_manual')
      ) {
        continue;
      }
      await saveJournalEntry(entry as JournalEntry);
      journalAdded++;
    }
  }

  if (Array.isArray(parsed.errorLog)) {
    for (const rawLog of parsed.errorLog) {
      if (!rawLog || typeof rawLog !== 'object') continue;
      const e = rawLog as Partial<ErrorLogEntry>;
      if (
        typeof e.tag !== 'string' ||
        e.tag.length === 0 ||
        typeof e.labelRu !== 'string' ||
        typeof e.count !== 'number' ||
        !Number.isFinite(e.count) ||
        e.count < 1 ||
        typeof e.lastSeenAt !== 'number' ||
        !Number.isFinite(e.lastSeenAt)
      ) {
        continue;
      }
      await saveErrorLog(e as ErrorLogEntry);
    }
  }

  if (Array.isArray(parsed.srs)) {
    for (const rawSrs of parsed.srs) {
      if (!rawSrs || typeof rawSrs !== 'object') continue;
      const s = rawSrs as Partial<SrsRecord>;
      if (
        typeof s.questionId !== 'string' ||
        !validQuestionIds.has(s.questionId) ||
        typeof s.stage !== 'number' ||
        !Number.isFinite(s.stage) ||
        s.stage < 0 ||
        typeof s.dueAt !== 'number' ||
        !Number.isFinite(s.dueAt) ||
        typeof s.wrongCount !== 'number' ||
        !Number.isFinite(s.wrongCount) ||
        s.wrongCount < 0 ||
        typeof s.lastReviewedAt !== 'number' ||
        !Number.isFinite(s.lastReviewedAt)
      ) {
        continue;
      }
      await saveSrsRecord(s as SrsRecord);
    }
  }

  if (parsed.settings) {
    saveSettings(parsed.settings);
  }
  if (Array.isArray(parsed.groqKeys) && parsed.groqKeys.length > 0) {
    const validKeys = parsed.groqKeys.filter((rawKey): rawKey is GroqKeyRecord => {
      if (!rawKey || typeof rawKey !== 'object') return false;
      const k = rawKey as Partial<GroqKeyRecord>;
      return (
        typeof k.id === 'string' &&
        k.id.length > 0 &&
        typeof k.key === 'string' &&
        k.key.length > 0 &&
        typeof k.label === 'string' &&
        typeof k.enabled === 'boolean' &&
        (k.status === 'ready' || k.status === 'cooldown' || k.status === 'invalid') &&
        typeof k.cooldownUntil === 'number' &&
        Number.isFinite(k.cooldownUntil) &&
        typeof k.requestsCount === 'number' &&
        Number.isFinite(k.requestsCount)
      );
    });
    if (validKeys.length > 0) {
      saveGroqKeys(validKeys);
    }
  }

  return { questionsAdded, journalAdded };
}
