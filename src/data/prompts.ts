import { CANONICAL_ERROR_TAGS } from './errorTags';
import type { FollowUpMessage } from '../types/storage';

export function buildEvaluateOutputPrompt(params: {
  exerciseType: 'translation' | 'rewriting' | 'micro_dialogue' | 'free_writing';
  promptContext: string;
  topics: string[];
  references: string[];
  userAnswer: string;
  existingUserTags: string[];
}): string {
  const canonicalTags = CANONICAL_ERROR_TAGS.map((t) => `${t.tag} (${t.labelRu})`).join('\n- ');
  const existingStr =
    params.existingUserTags.length > 0 ? params.existingUserTags.join(', ') : 'none';

  return `You are a sharp, friendly English tutor evaluating a B1-B2 learner's active output.
Exercise type: ${params.exerciseType}
Prompt / Context shown to user: "${params.promptContext}"
Target topic(s): ${params.topics.join(', ')}
Reference answer(s) if any: ${params.references.length > 0 ? params.references.join(' | ') : 'None (open-ended)'}
User's answer: "${params.userAnswer}"
User's existing active error tags (prefer reusing these if applicable): ${existingStr}

Canonical errorTags dictionary (use ONLY tag IDs from this list, do NOT invent new tag names):
- ${canonicalTags}

Evaluate tense/conditional accuracy, grammar, and naturalness.
Fairness rules (STRICT — follow these before assigning status/score):
- NEVER output "status": "tense_error" if the verb tense(s) the user actually wrote are grammatically correct and natural for their sentence (e.g. using Past Simple with "two years ago" is 100% correct even if the reference answer also includes a separate Present Perfect sentence like "Yes, I've been there").
- If your "correctedUserVersion" keeps the same verb tense(s) as the user's answer, "status" MUST NOT be "tense_error".
- In "micro_dialogue" and "translation", do NOT fail the user for omitting an optional extra confirmation sentence or for a minor keyboard typo (like a shifted space "tw oyears" or missing period) when their grammar and tense are sound — mark those "acceptable" (75-89) and gently note the typo/tip in "grammarFeedbackRu".
- Reserve "tense_error" strictly for genuine verb-tense or conditional errors (e.g. "*I have been there two years ago*", "*If I will go*", "*I am knowing*").
- Reserve "grammar_error" for real structural/grammar mistakes (wrong auxiliary, wrong V2/V3 verb form, major article/preposition breakdown), not single-character space typos.

Scoring guide for "score" (integer 0-100):
- "perfect": 90-100
- "acceptable": 70-89
- "grammar_error": 50-69
- "tense_error": 0-49

Return ONLY valid JSON:
{
  "status": "perfect" | "acceptable" | "tense_error" | "grammar_error",
  "score": 85,
  "tenseFeedbackRu": "Разбор выбора времени/конструкции на русском: верно ли выбрано и почему.",
  "grammarFeedbackRu": "Замечания по предлогам, артиклям, порядку слов или лексике (или похвала, если чисто).",
  "correctedUserVersion": "Минимально исправленный вариант пользователя.",
  "nativeVersion": "Максимально естественный вариант, как сказал бы носитель.",
  "errorTags": [
    {
      "tag": "canonical_tag_from_list_above",
      "labelRu": "Краткое описание паттерна ошибки на русском"
    }
  ]
}
If the user made no mistakes matching the dictionary, return "errorTags": [].`;
}

export function buildFollowUpPrompt(params: {
  promptContext: string;
  userAnswer: string;
  previousFeedbackSummary: string;
  history: FollowUpMessage[];
  userQuestion: string;
}): string {
  const historyStr =
    params.history.length > 0
      ? `\nPrevious Q&A:\n${params.history
          .map((m) => `${m.role === 'user' ? 'Learner' : 'Tutor'}: ${m.content}`)
          .join('\n')}`
      : '';

  return `You are continuing a short grammar feedback discussion with a B1-B2 learner.
Original prompt/task: "${params.promptContext}"
User's English attempt: "${params.userAnswer}"
Your previous feedback: "${params.previousFeedbackSummary}"${historyStr}
User's follow-up question: "${params.userQuestion}"

Answer clearly and concisely in Russian (3-5 sentences max). Address their exact doubt (e.g., casual spoken English in YouTube/shows vs standard grammar, or why meaning shifts). Reply in plain readable text without JSON.`;
}

export function buildExternalBatchReviewPrompt(
  items: { userText: string; topics: string[]; promptContext?: string }[]
): string {
  const lines = items.map((item, idx) => {
    const topicLabel = item.topics.join(', ') || 'free';
    const ctx = item.promptContext ? ` [Контекст: ${item.promptContext}]` : '';
    return `${idx + 1}. (${topicLabel})${ctx} ${item.userText}`;
  });

  return `Проверь мои английские предложения. Я тренирую активное письмо (уровень B1–B2), особенно выбор времён и условных конструкций.

Для каждого пункта:
1. Верно ли выбрано время/конструкция в этом контексте (если нет — объясни по-русски простым языком, как меняется смысл).
2. Исправь мелкие ошибки (предлоги, артикли, порядок слов).
3. Дай 1 максимально естественный разговорный вариант носителя.

Мои предложения:
${lines.join('\n')}`;
}
