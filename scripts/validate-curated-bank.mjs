import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const bankDir = path.resolve('src/data/bank');

const LevelSchema = z.enum(['B1', 'B2', 'C1']);

const BaseSchema = z.object({
  id: z.string().min(1),
  topics: z.array(z.string().min(1)).min(1),
  level: LevelSchema,
  vibe: z.string().optional(),
});

const MCSchema = BaseSchema.extend({
  type: z.literal('mc'),
  prompt: z.string().min(5),
  options: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1), z.string().min(1)]),
  correctIndex: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  correctExplanation: z.string().min(3),
  optionExplanations: z.object({
    '0': z.string().min(1),
    '1': z.string().min(1),
    '2': z.string().min(1),
    '3': z.string().min(1),
  }),
});

const ClozeSchema = BaseSchema.extend({
  type: z.literal('cloze'),
  prompt: z.string().min(5),
  acceptedAnswers: z.array(z.string().min(1)).min(1),
  explanation: z.string().min(3),
});

const RewritingSchema = BaseSchema.extend({
  type: z.literal('rewriting'),
  sourceSentence: z.string().min(3),
  instruction: z.string().min(3),
  referenceAnswers: z.array(z.string().min(1)).min(1),
  explanation: z.string().min(3),
});

const TranslationSchema = BaseSchema.extend({
  type: z.literal('translation'),
  ru: z.string().min(3),
  referenceAnswers: z.array(z.string().min(1)).min(1),
  tenseLogicHint: z.string().min(3),
});

const MicroDialogueSchema = BaseSchema.extend({
  type: z.literal('micro_dialogue'),
  contextLabel: z.string().min(2),
  incomingMessage: z.string().min(2),
  taskHintRu: z.string().min(3),
  sampleAnswers: z.array(z.string().min(1)).min(1),
});

const AnyQuestionSchema = z.discriminatedUnion('type', [
  MCSchema,
  ClozeSchema,
  RewritingSchema,
  TranslationSchema,
  MicroDialogueSchema,
]);

const NON_VERB_WORDS = new Set([
  'in', 'on', 'at', 'to', 'for', 'with', 'by', 'from', 'of', 'about', 'into', 'onto',
  'a', 'an', 'the', 'some', 'any', 'no',
  'he', 'she', 'it', 'they', 'we', 'you', 'i', 'him', 'her', 'them', 'us', 'me',
  'my', 'your', 'his', 'their', 'our', 'its',
  'this', 'that', 'these', 'those',
  'although', 'though', 'even though', 'despite', 'in spite of', 'unless', 'in case',
  'because', 'since', 'while', 'whereas', 'however', 'therefore', 'so', 'but', 'and',
]);

const INSTRUCTION_PATTERNS = [
  { regex: /present perfect continuous/i, topic: 'present_perfect_continuous' },
  { regex: /present perfect(?!\s+continuous)/i, topic: 'present_perfect' },
  { regex: /present continuous/i, topic: 'present_continuous' },
  { regex: /present simple/i, topic: 'present_simple' },
  { regex: /past perfect continuous/i, topic: 'past_perfect_continuous' },
  { regex: /past perfect(?!\s+continuous)/i, topic: 'past_perfect' },
  { regex: /past continuous/i, topic: 'past_continuous' },
  { regex: /past simple/i, topic: 'past_simple' },
  { regex: /future perfect continuous/i, topic: 'future_perfect_continuous' },
  { regex: /future perfect(?!\s+continuous)/i, topic: 'future_perfect' },
  { regex: /future continuous/i, topic: 'future_continuous' },
  { regex: /future simple/i, topic: 'future_simple' },
  { regex: /going to/i, topic: 'future_going_to' },
  { regex: /third conditional|3rd conditional|3-й тип/i, topic: 'cond_third' },
  { regex: /second conditional|2nd conditional|2-й тип/i, topic: 'cond_second' },
  { regex: /first conditional|1st conditional|1-й тип/i, topic: 'cond_first' },
  { regex: /zero conditional|0-й тип/i, topic: 'cond_zero' },
  { regex: /mixed conditional|смешанн/i, topic: 'cond_mixed' },
];

const files = fs.readdirSync(bankDir).filter((f) => f.endsWith('.json')).sort();
if (files.length === 0) {
  console.error('No JSON files found in src/data/bank');
  process.exit(1);
}

const seenIds = new Set();
const seenPrompts = new Map();
const errors = [];
const typeCounts = {};
let total = 0;

for (const file of files) {
  const fullPath = path.join(bankDir, file);
  let items;
  try {
    items = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    errors.push(`${file}: invalid JSON (${err.message})`);
    continue;
  }
  if (!Array.isArray(items)) {
    errors.push(`${file}: root is not an array`);
    continue;
  }

  for (let i = 0; i < items.length; i++) {
    const raw = items[i];
    const parsed = AnyQuestionSchema.safeParse(raw);
    if (!parsed.success) {
      errors.push(`${file}[${i}] (${raw?.id ?? 'no-id'}): schema error: ${parsed.error.issues.map((x) => `${x.path.join('.')}: ${x.message}`).join('; ')}`);
      continue;
    }
    const q = parsed.data;
    total++;
    typeCounts[q.type] = (typeCounts[q.type] || 0) + 1;

    if (seenIds.has(q.id)) {
      errors.push(`${file}: duplicate id "${q.id}"`);
    }
    seenIds.add(q.id);

    const promptKey =
      q.type === 'mc' || q.type === 'cloze'
        ? q.prompt.trim().toLowerCase()
        : q.type === 'translation'
        ? q.ru.trim().toLowerCase()
        : q.type === 'rewriting'
        ? q.sourceSentence.trim().toLowerCase()
        : q.incomingMessage.trim().toLowerCase();

    if (seenPrompts.has(`${q.type}:${promptKey}`)) {
      errors.push(`${file} (${q.id}): duplicate prompt with ${seenPrompts.get(`${q.type}:${promptKey}`)}`);
    } else {
      seenPrompts.set(`${q.type}:${promptKey}`, q.id);
    }

    if (q.type === 'mc') {
      if (!q.prompt.includes('___')) {
        errors.push(`${file} (${q.id}): MC prompt missing ___`);
      }
      if (/\([a-zA-Z/\s]+\)/.test(q.prompt.replace(/___/g, ''))) {
        // Check specifically for verb hints near blank like "___ (go)" or "(not/go)"
        if (/___\s*\([^)]+\)/.test(q.prompt) || /\(not\/[^)]+\)/i.test(q.prompt)) {
          errors.push(`${file} (${q.id}): MC prompt has parenthetical hint: "${q.prompt}"`);
        }
      }
      const uniqueOpts = new Set(q.options.map((o) => o.trim().toLowerCase()));
      if (uniqueOpts.size < 4) {
        errors.push(`${file} (${q.id}): MC has duplicate options`);
      }
      if (!q.topics.includes('connectors')) {
        const allNonVerb = q.options.every((opt) => NON_VERB_WORDS.has(opt.trim().toLowerCase()));
        if (allNonVerb) {
          errors.push(`${file} (${q.id}): MC options appear off-topic non-verbs: ${q.options.join(', ')}`);
        }
      }
    }

    if (q.type === 'cloze') {
      if (!q.prompt.includes('___')) {
        errors.push(`${file} (${q.id}): Cloze prompt missing ___`);
      }
    }

    if (q.type === 'rewriting') {
      for (const { regex, topic } of INSTRUCTION_PATTERNS) {
        if (regex.test(q.instruction) && !q.topics.includes(topic)) {
          errors.push(`${file} (${q.id}): Rewriting instruction mentions "${topic}" not in topics [${q.topics.join(', ')}]`);
        }
      }
    }
  }
}

console.log(`Validated ${files.length} files, ${total} total questions.`);
console.log('By type:', typeCounts);
if (errors.length > 0) {
  console.error(`\nFound ${errors.length} errors:`);
  for (const e of errors) console.error(' -', e);
  process.exit(1);
}
console.log('All validation checks passed with 0 errors!');
