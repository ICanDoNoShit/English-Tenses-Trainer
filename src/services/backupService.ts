import type { StoredQuestion } from '../types/questions';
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
    const toAdd = parsed.questions.filter((q) => q.contentHash && !hashes.has(q.contentHash));
    await saveQuestions(toAdd);
    for (const q of toAdd) {
      validQuestionIds.add(q.id);
    }
    questionsAdded = toAdd.length;
  }

  let journalAdded = 0;
  if (Array.isArray(parsed.journal)) {
    for (const entry of parsed.journal) {
      await saveJournalEntry(entry);
      journalAdded++;
    }
  }

  if (Array.isArray(parsed.errorLog)) {
    for (const e of parsed.errorLog) {
      await saveErrorLog(e);
    }
  }

  if (Array.isArray(parsed.srs)) {
    for (const s of parsed.srs) {
      if (s && typeof s.questionId === 'string' && validQuestionIds.has(s.questionId)) {
        await saveSrsRecord(s);
      }
    }
  }

  if (parsed.settings) {
    saveSettings(parsed.settings);
  }
  if (Array.isArray(parsed.groqKeys) && parsed.groqKeys.length > 0) {
    saveGroqKeys(parsed.groqKeys);
  }

  return { questionsAdded, journalAdded };
}
