import {
  AnyQuestionRawSchema,
  type AnyQuestionRaw,
  type ContentSource,
  type ImportReport,
  type StoredQuestion,
} from '../types/questions';
import { computeQuestionHash } from '../utils/hash';

const NON_VERB_WORDS = new Set([
  'a', 'an', 'the', 'some', 'any', 'no', 'every', 'each', 'much', 'many', 'few', 'little',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'about', 'from', 'by', 'into', 'onto',
  'over', 'under', 'through', 'between', 'since', 'until', 'during',
  'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them',
  'my', 'your', 'his', 'their', 'our', 'this', 'that', 'these', 'those',
  'and', 'but', 'or', 'so', 'because', 'although', 'despite', 'while', 'when',
  'if', 'unless', 'who', 'which', 'where', 'what', 'how', 'why',
]);

export function isOffTopicQuestion(q: AnyQuestionRaw): boolean {
  if (q.type === 'mc' && !q.topics.includes('connectors')) {
    const allNonVerb = q.options.every((opt) =>
      NON_VERB_WORDS.has(opt.trim().toLowerCase())
    );
    if (allNonVerb) return true;

    const hasBlankAndHugeOption =
      q.prompt.includes('___') && q.options.some((opt) => opt.length > 90);
    if (hasBlankAndHugeOption) return true;

    const hasSlashHint =
      /___\s*\([^)]*\/[^)]*\)/.test(q.prompt) && !/not\s*\//i.test(q.prompt);
    if (hasSlashHint) return true;
  }

  if (q.type === 'cloze' && !q.topics.includes('connectors')) {
    const allNonVerb = q.acceptedAnswers.every((ans) =>
      NON_VERB_WORDS.has(ans.trim().toLowerCase())
    );
    if (allNonVerb) return true;
  }

  return false;
}

const EXPLICIT_TENSE_RULES: [string, RegExp][] = [
  ['present_perfect_continuous', /present perfect continuous/i],
  ['past_perfect_continuous', /past perfect continuous/i],
  ['future_perfect_continuous', /future perfect continuous/i],
  ['present_perfect', /present perfect(?! continuous)/i],
  ['past_perfect', /past perfect(?! continuous)/i],
  ['future_perfect', /future perfect(?! continuous)/i],
  ['cond_third', /third conditional|3rd conditional/i],
  ['cond_second', /second conditional|2nd conditional/i],
  ['cond_first', /first conditional|1st conditional/i],
  ['cond_mixed', /mixed conditional/i],
];

export function isMismatchedSingleTopicQuestion(q: AnyQuestionRaw): boolean {
  if (q.type === 'rewriting' || q.type === 'micro_dialogue') {
    const instr = q.type === 'rewriting' ? q.instruction : q.taskHintRu;
    for (const [requiredTopic, re] of EXPLICIT_TENSE_RULES) {
      if (re.test(instr) && !q.topics.includes(requiredTopic)) {
        return true;
      }
    }
  }

  if (
    q.type === 'translation' &&
    q.topics.every((t) => t === 'present_simple' || t === 'present_continuous')
  ) {
    const combined = `${q.referenceAnswers.join(' ')} ${q.tenseLogicHint}`;
    if (
      /present perfect|\b(have|has)\s+been\s+\w+ing\b|\b(have|has|'ve)\s+(already|just|never|ever|yet)\b/i.test(
        combined
      )
    ) {
      return true;
    }
  }

  if (q.topics.length !== 1) return false;
  const topic = q.topics[0];

  if (topic === 'present_simple' && q.type === 'cloze') {
    const p = q.prompt.toLowerCase();
    const ans = q.acceptedAnswers.join(' ').toLowerCase();
    if (
      /(right now|at the moment|currently)/.test(p) &&
      !/ing\b/.test(ans) &&
      !/\b(know|see|want|need|like|love|hate|believe|understand|seem|feel|have|own)\b/.test(p)
    ) {
      return true;
    }
  }

  if (topic === 'present_continuous') {
    const expl =
      q.type === 'mc'
        ? q.correctExplanation
        : q.type === 'cloze' || q.type === 'rewriting'
          ? q.explanation
          : q.type === 'translation'
            ? q.tenseLogicHint
            : '';
    if (/present perfect|past simple|past continuous/i.test(expl) && !/в отличие|не\s+present|вместо/i.test(expl)) {
      return true;
    }
    if (q.type === 'cloze' && !q.topics.includes('connectors')) {
      const hasNonContinuousAux = q.acceptedAnswers.some((a) =>
        /\b(have|has|haven't|hasn't|had|hadn't|did|didn't|was|were|will)\b/i.test(a)
      );
      const hasIng = q.acceptedAnswers.some((a) => /\w+ing\b/i.test(a));
      if (hasNonContinuousAux || !hasIng) return true;
    }
  }

  if (topic === 'past_continuous' && q.type === 'cloze') {
    if (!q.acceptedAnswers.some((a) => /\b(was|were|wasn't|weren't)\b/i.test(a))) return true;
  }

  if (topic === 'present_perfect' && q.type === 'cloze') {
    if (!q.acceptedAnswers.some((a) => /\b(have|has|haven't|hasn't)\b|'ve|'s/i.test(a))) return true;
  }

  if (topic === 'past_perfect' && q.type === 'cloze') {
    if (!q.acceptedAnswers.some((a) => /\b(had|hadn't)\b|'d/i.test(a))) return true;
  }

  return false;
}

/**
 * Strips markdown code fences and any prose before/after the JSON payload.
 */
export function extractJsonString(rawText: string): string {
  let cleaned = rawText.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  } else {
    cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  }

  const firstObj = cleaned.indexOf('{');
  const firstArr = cleaned.indexOf('[');
  let start = -1;
  if (firstObj !== -1 && (firstArr === -1 || firstObj < firstArr)) {
    start = firstObj;
  } else if (firstArr !== -1) {
    start = firstArr;
  }
  if (start === -1) return cleaned;

  const openChar = cleaned[start];
  const closeChar = openChar === '{' ? '}' : ']';
  let depth = 0;
  let inString = false;
  let escape = false;

  for (let i = start; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === '\\' && inString) {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === openChar) {
      depth++;
    } else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        return cleaned.slice(start, i + 1);
      }
    }
  }

  const fallbackEnd = cleaned.lastIndexOf(closeChar);
  return fallbackEnd > start ? cleaned.slice(start, fallbackEnd + 1) : cleaned.slice(start);
}

export function parseAndValidateQuestionPack(
  rawText: string,
  source: ContentSource,
  existingHashes: Set<string>
): ImportReport {
  const jsonStr = extractJsonString(rawText);
  let parsed: unknown;

  try {
    parsed = JSON.parse(jsonStr);
  } catch (err) {
    return {
      validItems: [],
      skippedCount: 0,
      duplicateCount: 0,
      errors: [
        `Не удалось распарсить JSON: ${err instanceof Error ? err.message : 'некорректный синтаксис'}`,
      ],
    };
  }

  let rawItems: unknown[] = [];
  if (Array.isArray(parsed)) {
    rawItems = parsed;
  } else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as { items?: unknown }).items)) {
    rawItems = (parsed as { items: unknown[] }).items;
  } else {
    return {
      validItems: [],
      skippedCount: 0,
      duplicateCount: 0,
      errors: ['Ожидался объект с полем "items": [...] или массив заданий.'],
    };
  }

  const validItems: StoredQuestion[] = [];
  const errors: string[] = [];
  let skippedCount = 0;
  let duplicateCount = 0;
  const seenInBatch = new Set<string>(existingHashes);

  rawItems.forEach((rawItem, index) => {
    // Ensure id exists before Zod validation if LLM omitted it
    const candidate =
      rawItem && typeof rawItem === 'object'
        ? {
            ...rawItem,
            id:
              typeof (rawItem as { id?: unknown }).id === 'string' &&
              (rawItem as { id: string }).id.trim().length > 0
                ? (rawItem as { id: string }).id.trim()
                : `imp_${Date.now()}_${index}`,
          }
        : rawItem;

    const result = AnyQuestionRawSchema.safeParse(candidate);
    if (!result.success) {
      skippedCount++;
      const issue = result.error.issues[0];
      errors.push(
        `Элемент #${index + 1}: ${issue ? `${issue.path.join('.')} — ${issue.message}` : 'неверная схема'}`
      );
      return;
    }

    const validated: AnyQuestionRaw = result.data;
    if (isOffTopicQuestion(validated)) {
      skippedCount++;
      errors.push(`Элемент #${index + 1}: задание не проверяет времена/глаголы или имеет битый формат.`);
      return;
    }
    if (isMismatchedSingleTopicQuestion(validated)) {
      skippedCount++;
      errors.push(`Элемент #${index + 1}: ответ/объяснение не соответствует выбранному времени.`);
      return;
    }
    const contentHash = computeQuestionHash(validated);
    if (seenInBatch.has(contentHash)) {
      duplicateCount++;
      return;
    }
    seenInBatch.add(contentHash);

    validItems.push({
      ...validated,
      id: `${source}_${contentHash}_${Math.random().toString(36).slice(2, 6)}`,
      source,
      contentHash,
      createdAt: Date.now() + index,
    });
  });

  return {
    validItems,
    skippedCount,
    duplicateCount,
    errors,
  };
}
