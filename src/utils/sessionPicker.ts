import { loadSeenQuestionIds } from '../services/settingsService';
import type { QuestionType, StoredQuestion } from '../types/questions';

const GUIDED_ORDER: Record<QuestionType, number> = {
  mc: 1,
  cloze: 2,
  rewriting: 3,
  translation: 4,
  micro_dialogue: 5,
};

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function sortUnseenRandom(items: StoredQuestion[], seen: Set<string>): StoredQuestion[] {
  const unseen = shuffle(items.filter((item) => !seen.has(item.id)));
  const seenItems = shuffle(items.filter((item) => seen.has(item.id)));
  return [...unseen, ...seenItems];
}

/**
 * Picks a balanced 8-item lesson (2 MC warm-ups + 6 active-output tasks:
 * 2 cloze, 2 translation, 2 micro_dialogue/rewriting), unseen-first.
 */
export function pickBalancedLesson(
  questions: StoredQuestion[],
  limit = 8
): StoredQuestion[] {
  if (limit <= 0 || questions.length === 0) return [];
  const seen = loadSeenQuestionIds();

  const mcPool = sortUnseenRandom(
    questions.filter((q) => q.type === 'mc'),
    seen
  );
  const clozePool = sortUnseenRandom(
    questions.filter((q) => q.type === 'cloze'),
    seen
  );
  const transPool = sortUnseenRandom(
    questions.filter((q) => q.type === 'translation'),
    seen
  );
  const dialoguePool = sortUnseenRandom(
    questions.filter((q) => q.type === 'micro_dialogue'),
    seen
  );
  const rewritePool = sortUnseenRandom(
    questions.filter((q) => q.type === 'rewriting'),
    seen
  );

  const picked: StoredQuestion[] = [];
  const usedIds = new Set<string>();
  const usedHashes = new Set<string>();

  const takeOne = (pool: StoredQuestion[]): boolean => {
    while (pool.length > 0 && picked.length < limit) {
      const item = pool.shift()!;
      if (usedIds.has(item.id)) continue;
      if (item.contentHash && usedHashes.has(item.contentHash)) continue;
      usedIds.add(item.id);
      if (item.contentHash) usedHashes.add(item.contentHash);
      picked.push(item);
      return true;
    }
    return false;
  };

  const take = (pool: StoredQuestion[], count: number) => {
    for (let i = 0; i < count && picked.length < limit; i++) {
      if (!takeOne(pool)) break;
    }
  };

  if (limit >= 8) {
    const scale = limit / 8;
    const mcQuota = Math.max(1, Math.round(2 * scale));
    const clozeQuota = Math.max(1, Math.round(2 * scale));
    const transQuota = Math.max(1, Math.round(2 * scale));
    const dialogueQuota = Math.max(1, Math.round(1 * scale));
    const rewriteQuota = Math.max(1, limit - mcQuota - clozeQuota - transQuota - dialogueQuota);

    take(mcPool, mcQuota);
    take(clozePool, clozeQuota);
    take(transPool, transQuota);
    take(dialoguePool, dialogueQuota);
    take(rewritePool, rewriteQuota);
  } else {
    // Round-robin across types for smaller limits so every type gets represented
    const pools = [mcPool, clozePool, transPool, dialoguePool, rewritePool];
    let progressed = true;
    while (picked.length < limit && progressed) {
      progressed = false;
      for (const pool of pools) {
        if (picked.length >= limit) break;
        if (takeOne(pool)) progressed = true;
      }
    }
  }

  // Top up any remaining slots in round-robin across active-output pools, then MC
  const fallbackPools = [transPool, clozePool, dialoguePool, rewritePool, mcPool];
  let progressed = true;
  while (picked.length < limit && progressed) {
    progressed = false;
    for (const pool of fallbackPools) {
      if (picked.length >= limit) break;
      if (takeOne(pool)) progressed = true;
    }
  }

  return picked.sort((a, b) => GUIDED_ORDER[a.type] - GUIDED_ORDER[b.type]);
}
