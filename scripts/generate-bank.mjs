import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const ROOT = process.cwd();
const ENV_PATH = path.join(ROOT, '.env.local');
const OUT_PATH = path.join(ROOT, 'src', 'data', 'generatedBank.json');
const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'openai/gpt-oss-120b';
const TARGET_PER_STEP = 18;

const envText = fs.readFileSync(ENV_PATH, 'utf8');
const envLine = envText
  .split(/\r?\n/)
  .find((l) => l.startsWith('VITE_INITIAL_GROQ_KEYS='));
if (!envLine) {
  console.error('VITE_INITIAL_GROQ_KEYS not found in .env.local');
  process.exit(1);
}
const KEYS = envLine
  .replace('VITE_INITIAL_GROQ_KEYS=', '')
  .split(',')
  .map((k) => k.trim())
  .filter((k) => k.startsWith('gsk_'));

console.log(`Loaded ${KEYS.length} Groq keys.`);

const BaseFields = {
  id: z.string().min(1),
  topics: z.array(z.string().min(1)).min(1),
  level: z.enum(['B1', 'B2', 'C1']).default('B2'),
  vibe: z.string().optional(),
};

const AnyQuestionRawSchema = z.discriminatedUnion('type', [
  z.object({
    ...BaseFields,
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
  }),
  z.object({
    ...BaseFields,
    type: z.literal('cloze'),
    prompt: z.string().min(3),
    acceptedAnswers: z.array(z.string().min(1)).min(1),
    explanation: z.string().min(3),
  }),
  z.object({
    ...BaseFields,
    type: z.literal('rewriting'),
    sourceSentence: z.string().min(3),
    instruction: z.string().min(3),
    referenceAnswers: z.array(z.string().min(1)).min(1),
    explanation: z.string().min(3),
  }),
  z.object({
    ...BaseFields,
    type: z.literal('translation'),
    ru: z.string().min(3),
    referenceAnswers: z.array(z.string().min(1)).min(1),
    tenseLogicHint: z.string().min(3),
  }),
  z.object({
    ...BaseFields,
    type: z.literal('micro_dialogue'),
    contextLabel: z.string().min(2),
    incomingMessage: z.string().min(3),
    taskHintRu: z.string().min(3),
    sampleAnswers: z.array(z.string().min(1)).min(1),
  }),
]);

function simpleFnv1a(str) {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function extractKeyText(q) {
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

function computeHash(q) {
  const normalized = extractKeyText(q)
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return `${q.type}_${simpleFnv1a(normalized)}`;
}

function extractJsonString(rawText) {
  let cleaned = rawText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) {
    cleaned = fenceMatch[1].trim();
  }
  const firstObj = cleaned.indexOf('{');
  const lastObj = cleaned.lastIndexOf('}');
  if (firstObj !== -1 && lastObj > firstObj) {
    cleaned = cleaned.slice(firstObj, lastObj + 1);
  }
  return cleaned;
}

const TARGET_STEPS = [
  // Block 1
  { id: 'step_1_1', title: 'Present Simple', topics: ['present_simple'], contrast: false },
  { id: 'step_1_2', title: 'Present Continuous', topics: ['present_continuous'], contrast: false },
  { id: 'step_1_3', title: 'Present Simple vs Present Continuous', topics: ['present_simple', 'present_continuous'], contrast: true },
  // Block 2
  { id: 'step_2_1', title: 'Past Simple', topics: ['past_simple'], contrast: false },
  { id: 'step_2_2', title: 'Past Continuous', topics: ['past_continuous'], contrast: false },
  { id: 'step_2_3', title: 'Past Simple vs Past Continuous', topics: ['past_simple', 'past_continuous'], contrast: true },
  // Block 3
  { id: 'step_3_1', title: 'Present Perfect', topics: ['present_perfect'], contrast: false },
  { id: 'step_3_2', title: 'Present Perfect Continuous', topics: ['present_perfect_continuous'], contrast: false },
  { id: 'step_3_3', title: 'Present Perfect vs Continuous', topics: ['present_perfect', 'present_perfect_continuous'], contrast: true },
  { id: 'step_3_4', title: 'Past Simple vs Present Perfect', topics: ['past_simple', 'present_perfect'], contrast: true },
  // Block 4
  { id: 'step_4_1', title: 'Future Simple (will)', topics: ['future_simple'], contrast: false },
  { id: 'step_4_2', title: 'be going to & Pres. Cont. (future)', topics: ['future_going_to'], contrast: false },
  { id: 'step_4_3', title: 'Future Continuous', topics: ['future_continuous'], contrast: false },
  { id: 'step_4_4', title: 'Mix: will vs going to vs Future Continuous', topics: ['future_simple', 'future_going_to', 'future_continuous'], contrast: true },
  // Block 5
  { id: 'step_5_1', title: 'Past Perfect', topics: ['past_perfect'], contrast: false },
  { id: 'step_5_2', title: 'Past Perfect Continuous', topics: ['past_perfect_continuous'], contrast: false },
  { id: 'step_5_3', title: 'Past Simple vs Past Perfect', topics: ['past_simple', 'past_perfect'], contrast: true },
  { id: 'step_5_4', title: 'Future Perfect & Future Perfect Continuous', topics: ['future_perfect', 'future_perfect_continuous'], contrast: false },
  // Block 6
  { id: 'step_6_1', title: 'Zero & First Conditionals', topics: ['cond_zero', 'cond_first'], contrast: true },
  { id: 'step_6_2', title: 'Second Conditional', topics: ['cond_second'], contrast: false },
  { id: 'step_6_3', title: '1st vs 2nd Conditional', topics: ['cond_first', 'cond_second'], contrast: true },
  { id: 'step_6_4', title: 'Third Conditional', topics: ['cond_third'], contrast: false },
  { id: 'step_6_5', title: 'Mixed Conditionals', topics: ['cond_mixed'], contrast: false },
  { id: 'step_6_6', title: 'I wish / If only', topics: ['wish_if_only'], contrast: false },
];

const VIBES = [
  'gaming, Discord voice chat, streaming, patches, co-op',
  'everyday life, hanging out with friends, travel, coffee, habits',
  'university, coding, YouTube video essays, anime, fanfiction, series',
];

const cooldowns = new Array(KEYS.length).fill(0);
let keyIdx = 0;

async function callGroq(prompt) {
  for (let attempt = 0; attempt < KEYS.length * 4; attempt++) {
    const now = Date.now();
    let chosen = -1;
    for (let i = 0; i < KEYS.length; i++) {
      const idx = (keyIdx + i) % KEYS.length;
      if (cooldowns[idx] <= now) {
        chosen = idx;
        keyIdx = (idx + 1) % KEYS.length;
        break;
      }
    }
    if (chosen === -1) {
      const soonest = Math.min(...cooldowns);
      const waitMs = Math.max(2000, soonest - now + 500);
      if (waitMs > 90_000) {
        throw new Error('All keys rate-limited for >90s');
      }
      console.log(`All keys on cooldown, waiting ${Math.ceil(waitMs / 1000)}s...`);
      await new Promise((r) => setTimeout(r, waitMs));
      continue;
    }

    const body = {
      model: MODEL,
      messages: [
        { role: 'system', content: 'You output strictly raw valid JSON objects matching the requested schema.' },
        { role: 'user', content: prompt },
      ],
      temperature: 0.72,
      max_completion_tokens: 3800,
      response_format: { type: 'json_object' },
    };

    let res = await fetch(GROQ_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${KEYS[chosen]}`,
      },
      body: JSON.stringify(body),
    });

    if (res.status === 400) {
      delete body.response_format;
      res = await fetch(GROQ_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${KEYS[chosen]}`,
        },
        body: JSON.stringify(body),
      });
    }

    if (res.status === 429) {
      cooldowns[chosen] = Date.now() + 60_000;
      console.log(`Key #${chosen + 1} hit 429, rotating...`);
      continue;
    }

    if (!res.ok) {
      const txt = await res.text();
      console.warn(`Key #${chosen + 1} HTTP ${res.status}: ${txt.slice(0, 120)}`);
      await new Promise((r) => setTimeout(r, 1000));
      continue;
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (content) return content;
  }
  throw new Error('Failed to get Groq response after retries');
}

function buildStepPrompt(step, vibe, existingSamples) {
  const topicsStr = step.topics.join(', ');
  const contrastNote = step.contrast
    ? `CRITICAL: Every single exercise MUST test the contrast between [${topicsStr}] and tag "topics" with [${step.topics.map((t) => `"${t}"`).join(', ')}].`
    : `Tag every item's "topics" strictly with [${step.topics.map((t) => `"${t}"`).join(', ')}].`;

  const avoidStr =
    existingSamples.length > 0
      ? `\nDo NOT repeat or paraphrase these already-existing prompts:\n- ${existingSamples.slice(0, 6).join('\n- ')}`
      : '';

  return `You are an expert ESL tutor creating B1-B2 exam & active-output exercises for a 20-year-old learner.
Context/vibe for this batch: ${vibe}.

Generate EXACTLY 6 fresh exercises for "${step.title}" as a valid JSON object:
{
  "packVersion": 2,
  "items": [ ... ]
}

Distribution of the 6 items:
- 3 items of type "mc" (Master's exam-style Multiple Choice with 4 plausible options)
- 1 item of type "cloze"
- 1 item of type "translation" (natural Russian "ru" -> natural English)
- 1 item of type "micro_dialogue" (or "rewriting")

${contrastNote}${avoidStr}

Strict rules:
- "mc": "id", "type":"mc", "topics", "level":"B2", "prompt" (with "___"), "options" (4 strings), "correctIndex" (0-3), "correctExplanation" (concise Russian), "optionExplanations" {"0":"...","1":"...","2":"...","3":"..."} (concise Russian).
- "cloze": "id", "type":"cloze", "topics", "level":"B2", "prompt" (with "___ (verb/hint)"), "acceptedAnswers" (array of strings), "explanation" (concise Russian).
- "translation": "id", "type":"translation", "topics", "level":"B2", "ru", "referenceAnswers" (1-2 strings), "tenseLogicHint" (concise Russian).
- "rewriting": "id", "type":"rewriting", "topics", "level":"B2", "sourceSentence", "instruction" (Russian), "referenceAnswers" (1-2 strings), "explanation" (concise Russian).
- "micro_dialogue": "id", "type":"micro_dialogue", "topics", "level":"B2", "contextLabel" (Russian), "incomingMessage" (1-2 English sentences), "taskHintRu" (Russian), "sampleAnswers" (1-2 strings).

Return ONLY raw valid JSON without markdown fences.`;
}

let existingBank = [];
if (fs.existsSync(OUT_PATH)) {
  try {
    existingBank = JSON.parse(fs.readFileSync(OUT_PATH, 'utf8'));
  } catch {
    existingBank = [];
  }
}

const hashes = new Set(existingBank.map((q) => q.contentHash));

function getItemsForStep(step) {
  return existingBank.filter((q) =>
    step.contrast
      ? q.topics.length >= 2 && step.topics.every((t) => q.topics.includes(t))
      : q.topics.every((t) => step.topics.includes(t))
  );
}

async function processStep(step) {
  let stepItems = getItemsForStep(step);
  let batchIdx = 0;

  while (stepItems.length < TARGET_PER_STEP && batchIdx < 4) {
    const vibe = VIBES[(stepItems.length + batchIdx) % VIBES.length];
    const samples = stepItems.map((q) => extractKeyText(q));
    console.log(`[GEN] ${step.id} (${step.title}) — current ${stepItems.length}/${TARGET_PER_STEP}, batch ${batchIdx + 1}...`);

    try {
      const raw = await callGroq(buildStepPrompt(step, vibe, samples));
      const parsed = JSON.parse(extractJsonString(raw));
      const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
      let added = 0;

      for (let idx = 0; idx < rawItems.length; idx++) {
        const candidate = {
          id: `${step.id}_${Date.now()}_${idx}`,
          ...rawItems[idx],
          topics: step.topics,
        };
        const res = AnyQuestionRawSchema.safeParse(candidate);
        if (!res.success) continue;

        const h = computeHash(res.data);
        if (hashes.has(h)) continue;
        hashes.add(h);

        existingBank.push({
          ...res.data,
          id: `gen_${step.id}_${h}`,
          source: 'builtin',
          contentHash: h,
          createdAt: 1700001000000 + existingBank.length,
        });
        added++;
      }

      fs.writeFileSync(OUT_PATH, JSON.stringify(existingBank, null, 2), 'utf8');
      stepItems = getItemsForStep(step);
      console.log(`  -> ${step.id}: +${added} items (step: ${stepItems.length}, total bank: ${existingBank.length}).`);
    } catch (err) {
      console.error(`  -> Failed ${step.id}: ${err.message}`);
      if (err.message.includes('All keys rate-limited')) throw err;
    }
    batchIdx++;
  }
}

// 2-way concurrency across steps
const queue = [...TARGET_STEPS];
async function worker() {
  while (queue.length > 0) {
    const step = queue.shift();
    if (!step) break;
    await processStep(step);
  }
}

await Promise.all([worker(), worker()]);
console.log(`\nDone! Total generated bank items: ${existingBank.length}`);
