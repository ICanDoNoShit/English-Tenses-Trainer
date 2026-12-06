import { z } from 'zod';
import { CANONICAL_ERROR_TAGS } from '../data/errorTags';
import {
  buildEvaluateOutputPrompt,
  buildFollowUpPrompt,
} from '../data/prompts';
import type { AiEvaluationResult, FollowUpMessage, GroqKeyRecord, JournalEntry } from '../types/storage';
import { getAllErrorLogs, saveJournalEntry } from './db';
import { recordCanonicalErrorTags } from './errorLogService';
import { callGroqWithRotation } from './groqClient';
import { extractJsonString } from './jsonImportService';

const safeScoreSchema = (fallback = 75) =>
  z.preprocess(
    (v) => (v === null || v === undefined || v === '' ? undefined : Number(v)),
    z.number().finite().min(0).max(100).catch(fallback)
  );

const safeBooleanSchema = (fallback = false) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? v.toLowerCase() === 'true' : v),
    z.boolean().default(fallback)
  );

const AiEvaluationSchema = z.object({
  status: z.enum(['perfect', 'acceptable', 'tense_error', 'grammar_error']).catch('acceptable'),
  score: safeScoreSchema(75),
  tenseFeedbackRu: z.string().default(''),
  grammarFeedbackRu: z.string().default(''),
  correctedUserVersion: z.string().default(''),
  nativeVersion: z.string().default(''),
  errorTags: z
    .array(
      z.object({
        tag: z.string().default(''),
        labelRu: z.string().default(''),
      })
    )
    .default([]),
});

export async function evaluateActiveOutputViaGroq(
  params: {
    exerciseType: 'translation' | 'rewriting' | 'micro_dialogue' | 'free_writing';
    promptContext: string;
    topics: string[];
    references: string[];
    userAnswer: string;
  },
  onKeysUpdated?: (keys: GroqKeyRecord[]) => void
): Promise<{ result: AiEvaluationResult; usedKeyLabel: string }> {
  const errorLogs = await getAllErrorLogs();
  const existingUserTags = errorLogs.slice(0, 8).map((e) => e.tag);

  const prompt = buildEvaluateOutputPrompt({
    ...params,
    existingUserTags,
  });

  const res = await callGroqWithRotation(
    {
      messages: [
        { role: 'system', content: 'You are a precise ESL tutor returning strictly valid JSON.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.25,
      maxTokens: 1200,
      expectJson: true,
    },
    onKeysUpdated
  );

  const cleaned = extractJsonString(res.content);
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(cleaned);
  } catch {
    throw new Error('ИИ вернул некорректный JSON при разборе ответа. Попробуй ещё раз.');
  }

  const validated = AiEvaluationSchema.parse(parsedJson);
  if (validated.errorTags.length > 0) {
    await recordCanonicalErrorTags(validated.errorTags, {
      userText: params.userAnswer,
      correctedText: validated.correctedUserVersion || validated.nativeVersion,
    });
  }

  return {
    result: validated,
    usedKeyLabel: res.usedKeyLabel,
  };
}

export async function askFollowUpViaGroq(
  params: {
    promptContext: string;
    userAnswer: string;
    previousFeedbackSummary: string;
    history: FollowUpMessage[];
    userQuestion: string;
  },
  onKeysUpdated?: (keys: GroqKeyRecord[]) => void
): Promise<string> {
  const prompt = buildFollowUpPrompt(params);
  const res = await callGroqWithRotation(
    {
      messages: [
        { role: 'system', content: 'You are a helpful ESL grammar tutor answering concisely in Russian.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.35,
      maxTokens: 600,
      expectJson: false,
    },
    onKeysUpdated
  );
  return res.content;
}

export async function reviewJournalEntriesViaGroq(
  entries: JournalEntry[],
  onKeysUpdated?: (keys: GroqKeyRecord[]) => void
): Promise<number> {
  let reviewedCount = 0;
  for (const entry of entries.slice(0, 8)) {
    const { result } = await evaluateActiveOutputViaGroq(
      {
        exerciseType: entry.sourceMode,
        promptContext: entry.promptContext ?? 'Free writing practice',
        topics: entry.topics,
        references: [],
        userAnswer: entry.userText,
      },
      onKeysUpdated
    );
    await saveJournalEntry({
      ...entry,
      status: 'reviewed_groq',
      aiFeedback: result,
    });
    reviewedCount++;
  }
  return reviewedCount;
}

const RoleplayReviewSchema = z.object({
  overallScore: safeScoreSchema(75),
  summaryRu: z.string().default(''),
  corrections: z
    .array(
      z.object({
        original: z.string().default(''),
        improved: z.string().default(''),
        explanationRu: z.string().default(''),
      })
    )
    .default([]),
  errorTags: z
    .array(
      z.object({
        tag: z.string().default(''),
        labelRu: z.string().default(''),
      })
    )
    .default([]),
});

export type RoleplayReviewResult = z.infer<typeof RoleplayReviewSchema>;

export async function sendRoleplayTurnViaGroq(
  params: {
    scenario: string;
    topics: string[];
    messages: { role: 'user' | 'assistant'; content: string }[];
  },
  onKeysUpdated?: (keys: GroqKeyRecord[]) => void
): Promise<string> {
  const systemPrompt = `You are roleplaying a casual, natural English conversation with a 20-year-old B1-B2 learner.
Scenario: ${params.scenario}
Target grammar topics to naturally elicit: ${params.topics.join(', ')}

Rules:
- Stay in character. Reply in 1-3 short, natural conversational English sentences (no grammar lecturing yet).
- Ask a natural follow-up question that nudges the user to use the target tenses.`;

  const res = await callGroqWithRotation(
    {
      messages: [
        { role: 'system', content: systemPrompt },
        ...params.messages,
      ],
      temperature: 0.7,
      maxTokens: 250,
      expectJson: false,
    },
    onKeysUpdated
  );
  return res.content;
}

export async function reviewRoleplayTranscriptViaGroq(
  params: {
    scenario: string;
    topics: string[];
    messages: { role: 'user' | 'assistant'; content: string }[];
  },
  onKeysUpdated?: (keys: GroqKeyRecord[]) => void
): Promise<RoleplayReviewResult> {
  const transcript = params.messages
    .map((m) => `${m.role === 'user' ? 'Learner' : 'Partner'}: ${m.content}`)
    .join('\n');
  const canonicalTags = CANONICAL_ERROR_TAGS.map((t) => t.tag).join(', ');

  const prompt = `Review the learner's English messages in this roleplay conversation.
Scenario: ${params.scenario}
Target grammar topics: ${params.topics.join(', ')}

Transcript:
${transcript}

Canonical errorTags dictionary (use ONLY tags from this list): ${canonicalTags}

Return ONLY valid JSON:
{
  "overallScore": 0-100,
  "summaryRu": "Общая оценка на русском (2-3 предложения: что получилось хорошо и где проседали времена).",
  "corrections": [
    {
      "original": "exact learner sentence with mistake or awkward phrasing",
      "improved": "natural native version",
      "explanationRu": "краткое объяснение на русском"
    }
  ],
  "errorTags": [
    { "tag": "canonical_tag", "labelRu": "описание" }
  ]
}`;

  const res = await callGroqWithRotation(
    {
      messages: [
        { role: 'system', content: 'You are a sharp ESL tutor returning strictly valid JSON.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.25,
      maxTokens: 1500,
      expectJson: true,
    },
    onKeysUpdated
  );

  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJsonString(res.content));
  } catch {
    throw new Error('ИИ вернул некорректный JSON при разборе диалога. Попробуй ещё раз.');
  }
  const validated = RoleplayReviewSchema.parse(parsed);
  if (validated.errorTags.length > 0) {
    await recordCanonicalErrorTags(validated.errorTags);
  }
  return validated;
}

const AlternativeCheckSchema = z.object({
  acceptable: safeBooleanSchema(false),
  verdictRu: z.string().default(''),
  nuanceRu: z.string().default(''),
});

export async function checkAlternativeAnswerViaGroq(
  params: {
    exerciseType: 'mc' | 'cloze';
    prompt: string;
    userAnswer: string;
    referenceAnswers: string[];
    explanation: string;
  },
  onKeysUpdated?: (keys: GroqKeyRecord[]) => void
): Promise<{ acceptable: boolean; verdictRu: string; nuanceRu: string }> {
  const prompt = `You are a fair, native-level ESL grammar tutor evaluating an alternative answer on a fill-in-the-blank (${params.exerciseType}) exercise.
Sentence prompt: "${params.prompt}"
Learner's answer: "${params.userAnswer}"
Expected reference answer(s): ${params.referenceAnswers.join(' | ')}
Author's explanation: ${params.explanation}

Rules:
- Set "acceptable": true ONLY if the learner's answer is genuinely grammatical, idiomatic, and natural in real modern English for this exact sentence (even if the nuance differs slightly from the reference, e.g. "doesn't work" vs "isn't working").
- Set "acceptable": false if it breaks grammar, contradicts explicit time markers (like "yesterday", "right now while..."), or sounds unnatural.
- Explain clearly in Russian why it works or doesn't work in "verdictRu", and explain the nuance difference vs the reference in "nuanceRu".

Return ONLY valid JSON:
{
  "acceptable": true | false,
  "verdictRu": "Чёткий вердикт на русском.",
  "nuanceRu": "Короткое пояснение оттенка смысла по сравнению с эталоном."
}`;

  const res = await callGroqWithRotation(
    {
      messages: [
        { role: 'system', content: 'You are a fair ESL tutor returning strictly valid JSON.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.2,
      maxTokens: 600,
      expectJson: true,
    },
    onKeysUpdated
  );

  let parsed: unknown;
  try {
    parsed = JSON.parse(extractJsonString(res.content));
  } catch {
    throw new Error('ИИ вернул некорректный JSON. Попробуй ещё раз.');
  }
  return AlternativeCheckSchema.parse(parsed);
}
