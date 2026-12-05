import { z } from 'zod';
import type { TopicId } from './grammar';

export type CefrLevel = 'B1' | 'B2' | 'C1';
export type ContentSource = 'builtin' | 'groq' | 'manual_import';
export type QuestionType = 'mc' | 'cloze' | 'rewriting' | 'translation' | 'micro_dialogue';
export type VibeType = 'daily' | 'gaming' | 'anime_media' | 'work_study' | 'mixed';

const BaseQuestionFields = {
  id: z.string().min(1),
  topics: z.array(z.string().min(1)).min(1),
  level: z.enum(['B1', 'B2', 'C1']).default('B2'),
  vibe: z.string().optional(),
};

export const MCQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal('mc'),
  prompt: z.string().min(3),
  options: z.array(z.string().min(1)).length(4),
  correctIndex: z.number().int().min(0).max(3),
  correctExplanation: z.string().min(3),
  optionExplanations: z.object({
    '0': z.string().min(1),
    '1': z.string().min(1),
    '2': z.string().min(1),
    '3': z.string().min(1),
  }),
});

export const ClozeQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal('cloze'),
  prompt: z.string().min(3),
  acceptedAnswers: z.array(z.string().min(1)).min(1),
  explanation: z.string().min(3),
});

export const RewritingQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal('rewriting'),
  sourceSentence: z.string().min(3),
  instruction: z.string().min(3),
  referenceAnswers: z.array(z.string().min(1)).min(1),
  explanation: z.string().min(3),
});

export const TranslationQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal('translation'),
  ru: z.string().min(3),
  referenceAnswers: z.array(z.string().min(1)).min(1),
  tenseLogicHint: z.string().min(3),
});

export const MicroDialogueQuestionSchema = z.object({
  ...BaseQuestionFields,
  type: z.literal('micro_dialogue'),
  contextLabel: z.string().min(2),
  incomingMessage: z.string().min(3),
  taskHintRu: z.string().min(3),
  sampleAnswers: z.array(z.string().min(1)).min(1),
});

export const AnyQuestionRawSchema = z.discriminatedUnion('type', [
  MCQuestionSchema,
  ClozeQuestionSchema,
  RewritingQuestionSchema,
  TranslationQuestionSchema,
  MicroDialogueQuestionSchema,
]);

export type MCQuestionRaw = z.infer<typeof MCQuestionSchema>;
export type ClozeQuestionRaw = z.infer<typeof ClozeQuestionSchema>;
export type RewritingQuestionRaw = z.infer<typeof RewritingQuestionSchema>;
export type TranslationQuestionRaw = z.infer<typeof TranslationQuestionSchema>;
export type MicroDialogueQuestionRaw = z.infer<typeof MicroDialogueQuestionSchema>;
export type AnyQuestionRaw = z.infer<typeof AnyQuestionRawSchema>;

export type StoredQuestion = AnyQuestionRaw & {
  source: ContentSource;
  contentHash: string;
  createdAt: number;
  topics: TopicId[];
};

export interface ImportReport {
  validItems: StoredQuestion[];
  skippedCount: number;
  duplicateCount: number;
  errors: string[];
}
