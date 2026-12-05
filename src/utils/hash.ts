import type { AnyQuestionRaw } from '../types/questions';

function simpleFnv1a(str: string): string {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function extractQuestionKeyText(q: AnyQuestionRaw): string {
  switch (q.type) {
    case 'mc':
    case 'cloze':
      return q.prompt;
    case 'rewriting':
      return `${q.sourceSentence}::${q.instruction}`;
    case 'translation':
      return q.ru;
    case 'micro_dialogue':
      return q.incomingMessage;
  }
}

export function computeQuestionHash(q: AnyQuestionRaw): string {
  const normalized = extractQuestionKeyText(q)
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return `${q.type}_${simpleFnv1a(normalized)}`;
}
