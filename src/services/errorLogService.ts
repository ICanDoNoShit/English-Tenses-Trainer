import { CANONICAL_TAG_MAP } from '../data/errorTags';
import type { ErrorLogEntry, ErrorTagItem } from '../types/storage';
import { clearAllErrorLogs, deleteErrorLog, getAllErrorLogs, saveErrorLog } from './db';

export async function recordCanonicalErrorTags(
  tags: ErrorTagItem[],
  example?: { userText: string; correctedText: string }
): Promise<void> {
  if (!tags || tags.length === 0) return;
  const existing = await getAllErrorLogs();
  const map = new Map(existing.map((e) => [e.tag, e]));

  const seenCanonicalTags = new Set<string>();

  for (const item of tags) {
    const canonical = CANONICAL_TAG_MAP[item.tag];
    if (!canonical || seenCanonicalTags.has(canonical.tag)) continue;
    seenCanonicalTags.add(canonical.tag);

    const prev = map.get(canonical.tag);
    const updated: ErrorLogEntry = {
      tag: canonical.tag,
      labelRu: canonical.labelRu,
      count: (prev?.count ?? 0) + 1,
      lastSeenAt: Date.now(),
      lastExample: example ?? prev?.lastExample,
    };
    map.set(canonical.tag, updated);
    await saveErrorLog(updated);
  }
}

export function inferErrorTagFromTopics(topics: string[]): ErrorTagItem | null {
  const has = (t: string) => topics.includes(t);
  let tag: string | null = null;

  if (has('past_simple') && has('present_perfect')) {
    tag = 'past_simple_vs_present_perfect';
  } else if (has('present_simple') && has('present_continuous')) {
    tag = 'present_simple_vs_continuous';
  } else if (has('past_simple') && has('past_continuous')) {
    tag = 'past_simple_vs_continuous';
  } else if (has('past_simple') && has('past_perfect')) {
    tag = 'past_simple_vs_past_perfect';
  } else if (has('present_perfect') && has('present_perfect_continuous')) {
    tag = 'present_perfect_vs_continuous';
  } else if (has('future_simple') && has('future_going_to')) {
    tag = 'will_vs_going_to';
  } else if (has('future_simple') && has('future_continuous')) {
    tag = 'future_continuous_vs_simple';
  } else if (has('cond_mixed')) {
    tag = 'mixed_conditional_error';
  } else if (topics.some((t) => t.startsWith('cond_'))) {
    tag = 'wrong_conditional_type';
  } else if (has('wish_if_only')) {
    tag = 'wish_tense_shift';
  } else if (has('modals_past')) {
    tag = 'modal_past_error';
  } else if (has('passive_voice')) {
    tag = 'passive_voice_error';
  } else if (has('gerund_infinitive')) {
    tag = 'gerund_vs_infinitive';
  } else if (has('present_perfect')) {
    tag = 'past_simple_vs_present_perfect';
  } else if (has('past_perfect') || has('past_perfect_continuous')) {
    tag = 'past_simple_vs_past_perfect';
  } else if (has('present_perfect_continuous')) {
    tag = 'present_perfect_vs_continuous';
  } else if (has('present_continuous') || has('present_simple')) {
    tag = 'present_simple_vs_continuous';
  } else if (has('past_continuous') || has('past_simple')) {
    tag = 'past_simple_vs_continuous';
  } else if (has('future_perfect') || has('future_perfect_continuous')) {
    tag = 'future_perfect_error';
  } else if (has('future_continuous')) {
    tag = 'future_continuous_vs_simple';
  } else if (has('future_simple') || has('future_going_to')) {
    tag = 'will_vs_going_to';
  } else if (has('connectors')) {
    tag = 'connectors_error';
  }

  if (!tag || !CANONICAL_TAG_MAP[tag]) return null;
  return CANONICAL_TAG_MAP[tag];
}

export async function decrementCanonicalErrorTag(tag: string): Promise<void> {
  const existing = await getAllErrorLogs();
  const entry = existing.find((e) => e.tag === tag);
  if (!entry) return;
  if (entry.count <= 1) {
    await deleteErrorLog(tag);
    return;
  }
  await saveErrorLog({
    ...entry,
    count: entry.count - 1,
  });
}

export async function getTopWeakPatterns(limit = 5): Promise<ErrorLogEntry[]> {
  const all = await getAllErrorLogs();
  return all.slice(0, limit);
}

export async function resetErrorLogs(): Promise<void> {
  await clearAllErrorLogs();
}
