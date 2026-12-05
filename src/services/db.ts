import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { STARTER_QUESTIONS } from '../data/starterQuestions';
import { AnyQuestionRawSchema, type StoredQuestion } from '../types/questions';
import type { ErrorLogEntry, JournalEntry, SrsRecord } from '../types/storage';
import { isMismatchedSingleTopicQuestion, isOffTopicQuestion } from './jsonImportService';

interface TrainerDBSchema extends DBSchema {
  questions: {
    key: string;
    value: StoredQuestion;
    indexes: { 'by-hash': string; 'by-type': string };
  };
  journal: {
    key: string;
    value: JournalEntry;
    indexes: { 'by-created': number; 'by-status': string };
  };
  srs: {
    key: string;
    value: SrsRecord;
    indexes: { 'by-due': number };
  };
  errorLog: {
    key: string;
    value: ErrorLogEntry;
    indexes: { 'by-count': number };
  };
}

const DB_NAME = 'english-tenses-trainer-db';
const DB_VERSION = 1;
const CURATED_BANK_V2_FLAG = 'tense_lab_curated_bank_v2';
const BUILTIN_SYNC_V3_FLAG = 'tense_lab_builtin_sync_v3';

let dbPromise: Promise<IDBPDatabase<TrainerDBSchema>> | null = null;
let initPromise: Promise<void> | null = null;

async function seedAndMigrateDB(db: IDBPDatabase<TrainerDBSchema>): Promise<void> {
  const existing = await db.getAll('questions');
  const migrateCuratedV2 =
    typeof localStorage !== 'undefined' && !localStorage.getItem(CURATED_BANK_V2_FLAG);
  if (migrateCuratedV2) {
    localStorage.setItem(CURATED_BANK_V2_FLAG, '1');
  }

  const badIds = existing
    .filter(
      (q) =>
        (migrateCuratedV2 &&
          (q.source === 'groq' || q.id.startsWith('gen_') || q.id.startsWith('groq_'))) ||
        !AnyQuestionRawSchema.safeParse(q).success ||
        isOffTopicQuestion(q) ||
        isMismatchedSingleTopicQuestion(q)
    )
    .map((q) => q.id);
  const badIdSet = new Set(badIds);
  if (badIds.length > 0) {
    const delTx = db.transaction(['questions', 'srs'], 'readwrite');
    for (const id of badIds) {
      await delTx.objectStore('questions').delete(id);
      await delTx.objectStore('srs').delete(id);
    }
    await delTx.done;
  }

  const syncBuiltinV3 =
    typeof localStorage !== 'undefined' && !localStorage.getItem(BUILTIN_SYNC_V3_FLAG);
  if (syncBuiltinV3) {
    const syncTx = db.transaction('questions', 'readwrite');
    for (const item of STARTER_QUESTIONS) {
      await syncTx.store.put(item);
    }
    await syncTx.done;
    localStorage.setItem(BUILTIN_SYNC_V3_FLAG, '1');
  }

  const syncedIds = syncBuiltinV3 ? new Set(STARTER_QUESTIONS.map((q) => q.id)) : new Set<string>();
  const existingHashes = new Set(
    existing
      .filter((q) => !badIdSet.has(q.id))
      .map((q) => q.contentHash)
  );
  if (syncBuiltinV3) {
    for (const item of STARTER_QUESTIONS) {
      existingHashes.add(item.contentHash);
    }
  }
  const missing = STARTER_QUESTIONS.filter(
    (q) => !syncedIds.has(q.id) && !existingHashes.has(q.contentHash)
  );
  if (missing.length > 0) {
    const tx = db.transaction('questions', 'readwrite');
    for (const item of missing) {
      await tx.store.put(item);
    }
    await tx.done;
  }
}

export async function getDB(): Promise<IDBPDatabase<TrainerDBSchema>> {
  if (!dbPromise) {
    dbPromise = openDB<TrainerDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains('questions')) {
          const qStore = db.createObjectStore('questions', { keyPath: 'id' });
          qStore.createIndex('by-hash', 'contentHash');
          qStore.createIndex('by-type', 'type');
        }
        if (!db.objectStoreNames.contains('journal')) {
          const jStore = db.createObjectStore('journal', { keyPath: 'id' });
          jStore.createIndex('by-created', 'createdAt');
          jStore.createIndex('by-status', 'status');
        }
        if (!db.objectStoreNames.contains('srs')) {
          const sStore = db.createObjectStore('srs', { keyPath: 'questionId' });
          sStore.createIndex('by-due', 'dueAt');
        }
        if (!db.objectStoreNames.contains('errorLog')) {
          const eStore = db.createObjectStore('errorLog', { keyPath: 'tag' });
          eStore.createIndex('by-count', 'count');
        }
      },
    });
  }
  const db = await dbPromise;
  if (!initPromise) {
    initPromise = seedAndMigrateDB(db).catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return db;
}

// --- Questions ---
export async function getAllQuestions(): Promise<StoredQuestion[]> {
  const db = await getDB();
  const all = await db.getAll('questions');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveQuestions(items: StoredQuestion[]): Promise<void> {
  if (items.length === 0) return;
  const db = await getDB();
  const tx = db.transaction('questions', 'readwrite');
  for (const item of items) {
    await tx.store.put(item);
  }
  await tx.done;
}

export async function deleteQuestionById(id: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['questions', 'srs'], 'readwrite');
  await tx.objectStore('questions').delete(id);
  await tx.objectStore('srs').delete(id);
  await tx.done;
}

export async function clearNonBuiltinQuestions(): Promise<void> {
  const db = await getDB();
  const all = await db.getAll('questions');
  const toDelete = all.filter((q) => q.source !== 'builtin');
  if (toDelete.length === 0) return;
  const tx = db.transaction(['questions', 'srs'], 'readwrite');
  for (const q of toDelete) {
    await tx.objectStore('questions').delete(q.id);
    await tx.objectStore('srs').delete(q.id);
  }
  await tx.done;
}

// --- Journal ---
export async function getAllJournalEntries(): Promise<JournalEntry[]> {
  const db = await getDB();
  const all = await db.getAll('journal');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

export async function saveJournalEntry(entry: JournalEntry): Promise<void> {
  const db = await getDB();
  await db.put('journal', entry);
}

export async function deleteJournalEntry(id: string): Promise<void> {
  const db = await getDB();
  await db.delete('journal', id);
}

// --- SRS ---
export async function getAllSrsRecords(): Promise<SrsRecord[]> {
  const db = await getDB();
  return db.getAll('srs');
}

export async function saveSrsRecord(record: SrsRecord): Promise<void> {
  const db = await getDB();
  await db.put('srs', record);
}

export async function deleteSrsRecord(questionId: string): Promise<void> {
  const db = await getDB();
  await db.delete('srs', questionId);
}

// --- ErrorLog ---
export async function getAllErrorLogs(): Promise<ErrorLogEntry[]> {
  const db = await getDB();
  const all = await db.getAll('errorLog');
  return all.sort((a, b) => b.count - a.count || b.lastSeenAt - a.lastSeenAt);
}

export async function saveErrorLog(entry: ErrorLogEntry): Promise<void> {
  const db = await getDB();
  await db.put('errorLog', entry);
}

export async function deleteErrorLog(tag: string): Promise<void> {
  const db = await getDB();
  await db.delete('errorLog', tag);
}

export async function clearAllErrorLogs(): Promise<void> {
  const db = await getDB();
  await db.clear('errorLog');
}
