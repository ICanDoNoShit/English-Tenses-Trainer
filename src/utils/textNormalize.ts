/**
 * Safe normalization for Cloze answer checking.
 * Normalizes ONLY unambiguous contractions (n't, 've, 'll, 're, 'm), casing,
 * extra whitespace, and typographic apostrophes.
 * Ambiguous contractions ('d = had/would, 's = is/has) are intentionally NOT expanded.
 */
export function normalizeClozeText(input: string): string {
  let text = input
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/\s*\/\s*/g, ' / ')
    .replace(/\s+/g, ' ')
    .trim();

  // Strip trailing punctuation per slash-separated blank segment if user added a period
  text = text
    .split(' / ')
    .map((s) => s.replace(/[.!?]+$/, '').trim())
    .join(' / ');

  // Expand ONLY unambiguous contractions
  text = text
    .replace(/\bcan not\b/g, 'cannot')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/\bcan't\b/g, 'cannot')
    .replace(/\bshan't\b/g, 'shall not')
    .replace(/([a-z]+)n't\b/g, '$1 not')
    .replace(/(^|\/\s*)'m\b/g, '$1am')
    .replace(/(^|\/\s*)'ve\b/g, '$1have')
    .replace(/(^|\/\s*)'ll\b/g, '$1will')
    .replace(/(^|\/\s*)'re\b/g, '$1are')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/([a-z]+)'ve\b/g, '$1 have')
    .replace(/([a-z]+)'ll\b/g, '$1 will')
    .replace(/([a-z]+)'re\b/g, '$1 are');

  return text.replace(/\s+/g, ' ').trim();
}

export function isClozeMatch(userInput: string, acceptedAnswers: string[]): boolean {
  const normalizedUser = normalizeClozeText(userInput);
  if (!normalizedUser) return false;
  return acceptedAnswers.some((ans) => normalizeClozeText(ans) === normalizedUser);
}
