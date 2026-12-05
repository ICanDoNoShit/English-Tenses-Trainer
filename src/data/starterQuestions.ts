import type { AnyQuestionRaw, StoredQuestion } from '../types/questions';
import { computeQuestionHash } from '../utils/hash';
import block1Present from './bank/block1_present.json';
import block2Past from './bank/block2_past.json';
import block3Perfect from './bank/block3_perfect.json';
import block4Future from './bank/block4_future.json';
import block5Advanced from './bank/block5_advanced.json';
import block6Conditionals from './bank/block6_conditionals.json';
import block7Extensions from './bank/block7_extensions.json';

const STARTER_RAW: AnyQuestionRaw[] = [
  // --- Cross-topic starter items ---
  {
    id: 'starter_tr_1',
    type: 'translation',
    topics: ['past_simple', 'present_perfect'],
    level: 'B2',
    vibe: 'gaming',
    ru: 'Я уже прошёл этого босса, но на прошлой неделе он меня три раза вынес.',
    referenceAnswers: [
      "I've already beaten this boss, though last week he destroyed me three times.",
      'I have already beaten this boss, even though he beat me three times last week.',
    ],
    tenseLogicHint:
      'Первая часть — результат к настоящему («уже прошёл», без закрытой даты → Present Perfect). Вторая часть — закрытый период «на прошлой неделе» → Past Simple.',
  },
  {
    id: 'starter_md_1',
    type: 'micro_dialogue',
    topics: ['present_perfect_continuous'],
    level: 'B2',
    vibe: 'anime_media',
    contextLabel: 'Discord-чат с другом',
    incomingMessage: "Wait, you're still reading that 400k-word fanfic? When did you even start?",
    taskHintRu:
      'Ответь естественно в 1–2 предложениях, как долго ты его читаешь и на каком моменте сейчас (используй Present Perfect Continuous).',
    sampleAnswers: [
      "Yeah, I've been reading it for three weeks already, and I'm still only halfway through.",
    ],
  },
  {
    id: 'starter_rw_1',
    type: 'rewriting',
    topics: ['cond_third'],
    level: 'B2',
    vibe: 'gaming',
    sourceSentence: "I didn't back up my save file before installing mods, so my campaign got corrupted.",
    instruction: 'Перепиши как сожаление о прошлом, используя Third Conditional (If...).',
    referenceAnswers: [
      "If I had backed up my save file before installing mods, my campaign wouldn't have gotten corrupted.",
      "If I'd backed up my save file before installing mods, my campaign wouldn't have been corrupted.",
    ],
    explanation:
      'Нереальное условие в прошлом: If + Past Perfect (had backed up), would(n’t) have + V3.',
  },
  {
    id: 'starter_cloze_1',
    type: 'cloze',
    topics: ['past_continuous', 'past_simple'],
    level: 'B1',
    vibe: 'daily',
    prompt: 'While I ___ (watch) a video essay last night, my Wi-Fi suddenly died.',
    acceptedAnswers: ['was watching'],
    explanation:
      'Длительное фоновое действие («смотрел видео») прерывается коротким событием («умер Wi-Fi») → Past Continuous.',
  },
  {
    id: 'starter_mc_1',
    type: 'mc',
    topics: ['past_simple', 'present_perfect'],
    level: 'B2',
    vibe: 'anime_media',
    prompt: 'No spoilers please! I ___ the season finale yet.',
    options: ["didn't watch", "haven't watched", "hadn't watched", "wasn't watching"],
    correctIndex: 1,
    correctExplanation:
      'Present Perfect (haven’t watched) используется с yet для действия, которое к текущему моменту ещё не произошло, но ожидается.',
    optionExplanations: {
      '0': "Past Simple (didn't watch) звучит так, будто речь про какой-то закрытый момент вчера, а не про состояние «до сих пор не видел» с маркером yet.",
      '1': 'Верный вариант: незакрытый период до сейчас + маркер yet.',
      '2': "Past Perfect (hadn't watched) требует точки отсчёта в прошлом, до которой ты не смотрел.",
      '3': "Past Continuous (wasn't watching) описывает процесс в моменте прошлого, а не факт «ещё не посмотрел».",
    },
  },

  // --- Block 1.1: Present Simple (6 distinct items) ---
  {
    id: 'b1_ps_mc_1',
    type: 'mc',
    topics: ['present_simple'],
    level: 'B1',
    vibe: 'anime_media',
    prompt: 'That YouTuber ___ a new breakdown every Friday, no matter how busy he is.',
    options: ['upload', 'uploads', 'is uploading', 'has uploaded'],
    correctIndex: 1,
    correctExplanation:
      'Регулярное расписание («каждую пятницу») с 3-м лицом ед. числа (he / that YouTuber) требует окончания -s → uploads.',
    optionExplanations: {
      '0': 'Пропущено окончание -s для 3-го лица ед. числа (he/she/it).',
      '1': 'Верно: регулярное действие + 3-е лицо ед. числа.',
      '2': 'Present Continuous описывает временный процесс сейчас, а не постоянную еженедельную рутину.',
      '3': 'Present Perfect показывает единичный результат к сейчас, а не регулярность every Friday.',
    },
  },
  {
    id: 'b1_ps_mc_2',
    type: 'mc',
    topics: ['present_simple'],
    level: 'B2',
    vibe: 'work_study',
    prompt: 'Most people ___ that reading fast automatically makes you fluent in writing.',
    options: ['are thinking', 'think', 'thinks', 'are think'],
    correctIndex: 1,
    correctExplanation:
      'Мнение («считают, думают») выражается через Present Simple. С множественным числом (most people) окончание -s не нужно.',
    optionExplanations: {
      '0': 'think в значении «мнение/точка зрения» — глагол состояния, без -ing.',
      '1': 'Верно: мнение + множественное число (people).',
      '2': 'people — множественное число, поэтому -s здесь лишнее.',
      '3': 'Нельзя ставить are перед обычным глаголом в Simple.',
    },
  },
  {
    id: 'b1_ps_mc_3',
    type: 'mc',
    topics: ['present_simple'],
    level: 'B1',
    vibe: 'daily',
    prompt: 'What time ___ the next train to the city center leave?',
    options: ['is', 'do', 'does', 'has'],
    correctIndex: 2,
    correctExplanation:
      'Вопрос по расписанию в Present Simple с подлежащим the next train (= it) требует вспомогательного глагола does.',
    optionExplanations: {
      '0': 'Здесь есть смысловой глагол leave, поэтому нужен вспомогательный do/does, а не is.',
      '1': 'do используется с I/you/we/they, а the next train — единственное число (it).',
      '2': 'Верно: does + единственное число + V1.',
      '3': 'has потребовал бы V3 (left) и изменил бы смысл на Present Perfect.',
    },
  },
  {
    id: 'b1_ps_cloze_1',
    type: 'cloze',
    topics: ['present_simple'],
    level: 'B1',
    vibe: 'gaming',
    prompt: 'Honestly, this whole questline ___ (not / make) any sense to me.',
    acceptedAnswers: ["doesn't make", 'does not make'],
    explanation:
      'Постоянный факт/оценка с подлежащим в ед. числе (this questline = it) → doesn’t make.',
  },
  {
    id: 'b1_ps_tr_1',
    type: 'translation',
    topics: ['present_simple'],
    level: 'B2',
    vibe: 'daily',
    ru: 'Мой брат почти никогда не читает субтитры — он просто всё понимает на слух.',
    referenceAnswers: [
      'My brother almost never reads subtitles — he understands everything just by listening.',
      'My brother hardly ever reads subtitles; he just understands everything when listening.',
    ],
    tenseLogicHint:
      'Постоянная привычка и свойство («почти никогда», глагол состояния understand) → Present Simple с окончанием -s (reads, understands).',
  },
  {
    id: 'b1_ps_md_1',
    type: 'micro_dialogue',
    topics: ['present_simple'],
    level: 'B1',
    vibe: 'anime_media',
    contextLabel: 'Комментарий на YouTube',
    incomingMessage: 'How often do you actually watch English content without subtitles?',
    taskHintRu: 'Ответь в 1–2 предложениях о своей регулярной привычке (Present Simple).',
    sampleAnswers: [
      'I watch YouTube in English almost every day, and I only turn on subtitles when someone speaks super fast.',
    ],
  },

  // --- Block 1.2: Present Continuous (6 distinct items) ---
  {
    id: 'b1_pc_mc_1',
    type: 'mc',
    topics: ['present_continuous'],
    level: 'B2',
    vibe: 'daily',
    prompt: 'Why ___ so defensive all of a sudden? I was only joking!',
    options: ['are you being', 'do you be', 'you are being', 'have you been'],
    correctIndex: 0,
    correctExplanation:
      'are you being описывает временное поведение именно сейчас («ты вдруг начал защищаться»), в отличие от постоянного характера.',
    optionExplanations: {
      '0': 'Верно: «be + being + прилагательное» = временное поведение прямо сейчас.',
      '1': 'Глагол be никогда не образует вопросы с помощью do.',
      '2': 'В вопросе вспомогательный глагол are должен стоять перед подлежащим you (are you being), а не после него.',
      '3': 'Present Perfect задаёт период из прошлого до сейчас, что плохо вяжется с внезапным «прямо сейчас».',
    },
  },
  {
    id: 'b1_pc_mc_2',
    type: 'mc',
    topics: ['present_continuous'],
    level: 'B2',
    vibe: 'work_study',
    prompt: 'The cost of living in big cities ___ faster than salaries this year.',
    options: ['rises', 'is rising', 'rose', 'had risen'],
    correctIndex: 1,
    correctExplanation:
      'Для меняющихся трендов и процессов в развитии («растёт в этом году быстрее») идеально подходит Present Continuous (is rising).',
    optionExplanations: {
      '0': 'rises описывало бы постоянный закон природы, а здесь акцент на текущем тренде this year.',
      '1': 'Верно: изменяющийся процесс в текущем периоде.',
      '2': 'rose — закрытое прошлое, но речь о тенденции this year.',
      '3': 'had risen (Past Perfect) относится к действию, завершившемуся до другого момента в прошлом, а здесь речь о текущем тренде this year.',
    },
  },
  {
    id: 'b1_pc_mc_3',
    type: 'mc',
    topics: ['present_continuous'],
    level: 'B1',
    vibe: 'gaming',
    prompt: 'Can you lower your mic volume? The stream ___ a weird echo right now.',
    options: ['picks up', 'is picking up', 'picked up', 'has picked up'],
    correctIndex: 1,
    correctExplanation:
      'Действие происходит прямо в момент речи (маркер right now) → Present Continuous (is picking up).',
    optionExplanations: {
      '0': 'picks up означало бы постоянную проблему, а не то, что происходит прямо сейчас.',
      '1': 'Верно: процесс прямо в эту секунду.',
      '2': 'picked up — прошедшее время.',
      '3': 'has picked up — результат в прошлом без фокуса на текущем фоне.',
    },
  },
  {
    id: 'b1_pc_cloze_1',
    type: 'cloze',
    topics: ['present_continuous'],
    level: 'B1',
    vibe: 'gaming',
    prompt: 'He ___ (always / complain) about lag, even when his ping is 15 ms!',
    acceptedAnswers: ['is always complaining', "'s always complaining"],
    explanation:
      'Раздражающая привычка, которая бесит говорящего («вечно жалуется») → Present Continuous с always.',
  },
  {
    id: 'b1_pc_tr_1',
    type: 'translation',
    topics: ['present_continuous'],
    level: 'B2',
    vibe: 'anime_media',
    ru: 'На этой неделе я читаю огромный фанфик на английском, и сюжет становится всё безумнее.',
    referenceAnswers: [
      'This week I’m reading a huge fanfic in English, and the plot is getting crazier.',
      "I'm reading a massive English fanfic this week, and the plot is getting more and more insane.",
    ],
    tenseLogicHint:
      'Временный период («на этой неделе») и меняющаяся ситуация («становится безумнее») → Present Continuous.',
  },
  {
    id: 'b1_pc_md_1',
    type: 'micro_dialogue',
    topics: ['present_continuous'],
    level: 'B1',
    vibe: 'gaming',
    contextLabel: 'Discord-чат',
    incomingMessage: 'Yo, are you free to hop on voice right now?',
    taskHintRu: 'Ответь, чем ты прямо сейчас занят (Present Continuous).',
    sampleAnswers: [
      "Give me 10 minutes, I'm finishing up an assignment right now.",
    ],
  },

  // --- Block 1.3: Mix 1-2 & Stative Verbs (6 distinct items) ---
  {
    id: 'b1_mix_mc_1',
    type: 'mc',
    topics: ['present_simple', 'present_continuous'],
    level: 'B2',
    vibe: 'work_study',
    prompt: 'I ___ about switching to a different IDE because this one ___ super slow these days.',
    options: [
      'think / feels',
      'am thinking / is feeling',
      'am thinking / feels',
      'think / is feeling',
    ],
    correctIndex: 2,
    correctExplanation:
      'am thinking = «обдумываю решение» (процесс размышления, допустим Continuous); feels = общее ощущение/свойство программы (stative).',
    optionExplanations: {
      '0': 'think в Present Simple означает «считаю, имею мнение», а не процесс обдумывания варианта.',
      '1': 'feels про впечатление от софта обычно остаётся в Present Simple.',
      '2': 'Верно: обдумываю (am thinking) + кажется/ощущается (feels).',
      '3': 'Оба глагола перепутаны по роли: мнение vs процесс.',
    },
  },
  {
    id: 'b1_mix_mc_2',
    type: 'mc',
    topics: ['present_simple', 'present_continuous'],
    level: 'B2',
    vibe: 'daily',
    prompt: 'Normally I ___ from home, but this week I ___ at a coworking space.',
    options: [
      'work / work',
      'am working / work',
      'work / am working',
      'am working / am working',
    ],
    correctIndex: 2,
    correctExplanation:
      'Постоянная рутина (normally) → Present Simple (work). Временное исключение (this week) → Present Continuous (am working).',
    optionExplanations: {
      '0': 'Вторая часть — временный период this week, нужен Continuous.',
      '1': 'Перепутаны постоянное (normally) и временное (this week).',
      '2': 'Верно: рутина в Simple, временная замена в Continuous.',
      '3': 'Первая часть — привычка (normally), поэтому Simple.',
    },
  },
  {
    id: 'b1_mix_mc_3',
    type: 'mc',
    topics: ['present_simple', 'present_continuous'],
    level: 'B2',
    vibe: 'daily',
    prompt: 'We ___ a quick lunch right now, even though we usually ___ at 2 PM.',
    options: [
      'have / eat',
      'are having / eat',
      'have / are eating',
      'are having / are eating',
    ],
    correctIndex: 1,
    correctExplanation:
      'have lunch = «обедать» (действие, можно в Continuous: are having). Обычно (usually) → Present Simple (eat).',
    optionExplanations: {
      '0': 'right now указывает на процесс в эту секунду → are having.',
      '1': 'Верно: have в значении «обедать» спокойно ставится в Continuous.',
      '2': 'Перепутаны right now и usually.',
      '3': 'usually требует Present Simple (eat).',
    },
  },
  {
    id: 'b1_mix_rw_1',
    type: 'rewriting',
    topics: ['present_simple', 'present_continuous'],
    level: 'B2',
    vibe: 'daily',
    sourceSentence: 'She usually listens to podcasts on her way to university.',
    instruction: 'Переделай так, будто это происходит прямо сейчас (в эту секунду), а не вообще.',
    referenceAnswers: [
      'She is listening to a podcast on her way to university right now.',
      "She's listening to podcasts on her way to university right now.",
    ],
    explanation:
      'Убираем маркер привычки usually и переводим Present Simple в Present Continuous (is listening).',
  },
  {
    id: 'b1_mix_cloze_1',
    type: 'cloze',
    topics: ['present_simple', 'present_continuous'],
    level: 'B2',
    vibe: 'anime_media',
    prompt: 'Oh, now I ___ (see) why everyone hates that ending — it totally contradicts Season 1.',
    acceptedAnswers: ['see'],
    explanation:
      'see в значении «понимаю, дошло» — глагол состояния (stative verb), поэтому только Present Simple (see), без -ing.',
  },
  {
    id: 'b1_mix_tr_1',
    type: 'translation',
    topics: ['present_simple', 'present_continuous'],
    level: 'B2',
    vibe: 'daily',
    ru: 'Обычно я не пью кофе по вечерам, но сегодня готовлюсь к экзамену, поэтому пью вторую чашку.',
    referenceAnswers: [
      "I don't usually drink coffee in the evening, but today I'm studying for an exam, so I'm having a second cup.",
      "Usually I don't drink coffee at night, but I'm prepping for an exam today, so I'm drinking a second cup.",
    ],
    tenseLogicHint:
      'Привычка «обычно не пью» → Present Simple; временная ситуация сегодня «готовлюсь / пью вторую чашку» → Present Continuous (having = процесс питья, не владение).',
  },
];

const CURATED_BANK_RAW = [
  ...block1Present,
  ...block2Past,
  ...block3Perfect,
  ...block4Future,
  ...block5Advanced,
  ...block6Conditionals,
  ...block7Extensions,
] as AnyQuestionRaw[];

export const STARTER_QUESTIONS: StoredQuestion[] = [...STARTER_RAW, ...CURATED_BANK_RAW].map(
  (item, idx) => ({
    ...item,
    source: 'builtin',
    contentHash: computeQuestionHash(item),
    createdAt: 1700000000000 + idx,
  })
);
