import type { SrsRecord } from '../types/storage';
import { deleteSrsRecord, getAllSrsRecords, saveSrsRecord } from './db';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export async function markSrsResult(questionId: string, isCorrect: boolean): Promise<void> {
  const all = await getAllSrsRecords();
  const existing = all.find((r) => r.questionId === questionId);

  if (!isCorrect) {
    const record: SrsRecord = {
      questionId,
      stage: 0,
      dueAt: Date.now(),
      wrongCount: (existing?.wrongCount ?? 0) + 1,
      lastReviewedAt: Date.now(),
    };
    await saveSrsRecord(record);
    return;
  }

  if (!existing) return;

  const nextStage = existing.stage + 1;
  if (nextStage >= 3) {
    // Mastered after 3 consecutive correct reviews
    await deleteSrsRecord(questionId);
    return;
  }

  const delayDays = nextStage === 1 ? 1 : 3;
  await saveSrsRecord({
    ...existing,
    stage: nextStage,
    dueAt: Date.now() + delayDays * ONE_DAY_MS,
    lastReviewedAt: Date.now(),
  });
}

export async function getDueSrsQuestionIds(now = Date.now()): Promise<string[]> {
  const all = await getAllSrsRecords();
  return all
    .filter((r) => r.dueAt <= now)
    .sort((a, b) => a.dueAt - b.dueAt)
    .map((r) => r.questionId);
}
