import { loadSeenQuestionIds } from '../services/settingsService';
import type { QuestionType, StoredQuestion } from '../types/questions';

const GUIDED_ORDER: Record<QuestionType, number> = {
  mc: 1,
  cloze: 2,
  rewriting: 3,
  translation: 4,
  micro_dialogue: 5,
};

function sortUnseenRandom(items: StoredQuestion[], seen: Set<string>): StoredQuestion[] {
  return [...items].sort((a, b) => {
    const aSeen = seen.has(a.id) ? 1 : 0;
    const bSeen = seen.has(b.id) ? 1 : 0;
    if (aSeen !== bSeen) return aSeen - bSeen;
    return Math.random() - 0.5;
  });
}

/**
 * Picks a balanced 8-item lesson (2 MC warm-ups + 6 active-output tasks:
 * 2 cloze, 2 translation, 2 micro_dialogue/rewriting), unseen-first.
 */
export function pickBalancedLesson(
  questions: StoredQuestion[],
  limit = 8
): StoredQuestion[] {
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

  const take = (pool: StoredQuestion[], count: number) => {
    for (const item of pool) {
      if (count <= 0 || picked.length >= limit) break;
      if (!usedIds.has(item.id)) {
        usedIds.add(item.id);
        picked.push(item);
        count--;
      }
    }
  };

  // Strict balanced quotas: 2 MC warm-up + 6 active output
  take(mcPool, 2);
  take(clozePool, 2);
  take(transPool, 2);
  take(dialoguePool, 1);
  take(rewritePool, 1);

  // If rewriting or dialogue was missing, top up from the other
  if (picked.length < limit) {
    take(dialoguePool, limit - picked.length);
    take(rewritePool, limit - picked.length);
  }

  // Top up any remaining slots with active-output first, then MC
  if (picked.length < limit) {
    take(transPool, limit - picked.length);
    take(clozePool, limit - picked.length);
    take(mcPool, limit - picked.length);
  }

  return picked.sort((a, b) => GUIDED_ORDER[a.type] - GUIDED_ORDER[b.type]);
}
