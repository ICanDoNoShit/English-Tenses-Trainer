export type ArticleChoice = 'a' | 'an' | 'the' | 'none';

export type ArticleCategory = 'situational_the' | 'a_vs_zero' | 'traps' | 'patterns';

export interface ArticleRuleCard {
  id: string;
  badge: string;
  title: string;
  summary: string;
  examples: { en: string; ru: string }[];
}

export interface ArticleQuestion {
  id: string;
  category: ArticleCategory;
  sentenceBefore: string;
  sentenceAfter: string;
  answer: ArticleChoice;
  acceptedAlso?: ArticleChoice[];
  ruleTagRu: string;
  explanationRu: string;
  contextHintRu?: string;
}

export const ARTICLE_CATEGORY_LABELS: Record<'all' | ArticleCategory, string> = {
  all: 'Все',
  situational_the: 'Ситуативное the',
  a_vs_zero: 'a/an vs ∅',
  traps: 'Ловушки (coffee/dishes/home)',
  patterns: 'Конструкции (of / first / only)',
};

export const ARTICLE_RULES: ArticleRuleCard[] = [
  {
    id: 'rule-a-an',
    badge: 'a / an',
    title: 'Один из многих / впервые вводим предмет',
    summary:
      'Работает только с исчисляемым единственным числом, когда слушатель ещё не знает, о каком именно экземпляре речь. Выбор a vs an зависит от первого ЗВУКА следующего слова, а не от буквы.',
    examples: [
      { en: 'He bought a mechanical keyboard.', ru: 'Один из многих новых товаров (вводим впервые).' },
      { en: 'Wait an hour / at a university.', ru: 'Звук [aʊ] → an hour; звук [juː] → a university.' },
    ],
  },
  {
    id: 'rule-situational-the',
    badge: 'the (ситуация)',
    title: 'Тот самый в этой рамке — даже без упоминания раньше',
    summary:
      'Самый частый пропуск у русскоязычных: если из ситуации, комнаты, игры или проекта понятно, О КАКОМ именно объекте речь — ставь the, даже если слово звучит впервые.',
    examples: [
      { en: 'Finish the task before the deadline.', ru: 'Дедлайн у конкретного проекта один — он очевиден.' },
      { en: 'I washed the dishes / The doorbell rang.', ru: 'Посуда в раковине и звонок в этой квартире.' },
    ],
  },
  {
    id: 'rule-zero',
    badge: '∅ (без артикля)',
    title: 'Вообще: множественное, неисчисляемое и рутина-места',
    summary:
      'Никакого a/the не нужно для фактов «вообще» во множественном числе, для неисчисляемых абстракций/веществ и для мест, названных как функция (дома, на работе, в постели, в Discord).',
    examples: [
      { en: 'I need advice / useful information.', ru: 'Неисчисляемые: advice, information, music, sleep.' },
      { en: 'at home · at work · in bed · on Discord', ru: 'Состояние или привычная локация-функция.' },
    ],
  },
  {
    id: 'rule-flippers',
    badge: 'Перевёртыши',
    title: 'Один предмет меняет артикль по смыслу (coffee / time)',
    summary:
      'Вещество или абстракция вообще → ∅; одна порция или конкретный случай с прилагательным → a/an; конкретная чашка перед глазами → the.',
    examples: [
      { en: 'I love coffee (∅) → Can I get a coffee? → The coffee you made is strong.', ru: 'Напиток вообще → чашка в кафе → именно этот кофе.' },
      { en: "I don't have time (∅) → We had a great time.", ru: 'Ресурс времени → отлично проведённый отрезок.' },
    ],
  },
  {
    id: 'rule-patterns',
    badge: 'the + конструкция',
    title: 'Железные связки, где почти всегда стоит the',
    summary:
      'Если существительное сужено уточнением с of, превосходной степенью или словами-указателями (first, last, same, only, main, middle, end) — практически всегда ставится the.',
    examples: [
      { en: 'the release of the new season', ru: 'Уточнение через of делает объект конкретным.' },
      { en: 'the best · the first · the same · the only', ru: 'Единственный или крайний в своём роде.' },
    ],
  },
];

export const ARTICLES_BANK: ArticleQuestion[] = [
  // 1. situational_the (10)
  {
    id: 'art-sit-1',
    category: 'situational_the',
    sentenceBefore: 'We have to push this patch before ',
    sentenceAfter: ' deadline.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: дедлайн по вашему текущему проекту.',
    explanationRu:
      'В конкретной рабочей или учебной задаче дедлайн один и понятен обоим собеседникам, поэтому носитель почти всегда говорит «before the deadline».',
  },
  {
    id: 'art-sit-2',
    category: 'situational_the',
    sentenceBefore: 'I finally watched ',
    sentenceAfter: ' anime adaptation of my favorite manga.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: речь об известной экранизации этой манги.',
    explanationRu:
      'Уточнение «of my favorite manga» задаёт конкретную известную экранизацию, поэтому нужен определённый артикль the.',
  },
  {
    id: 'art-sit-3',
    category: 'situational_the',
    sentenceBefore: '',
    sentenceAfter: ' doorbell rang right when I started the boss fight.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: ты сидишь у себя дома.',
    explanationRu:
      'В квартире дверной звонок один — из ситуации сразу ясно какой, поэтому «The doorbell rang», даже если раньше его не упоминали.',
  },
  {
    id: 'art-sit-4',
    category: 'situational_the',
    sentenceBefore: 'Could you wash ',
    sentenceAfter: ' dishes before we go out?',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: грязная посуда в раковине на кухне.',
    explanationRu:
      'Речь не о посуде во всём мире, а о конкретной горе посуды в раковине сейчас — устойчиво «wash the dishes».',
  },
  {
    id: 'art-sit-5',
    category: 'situational_the',
    sentenceBefore: 'Sorry I disconnected — ',
    sentenceAfter: ' Wi-Fi went down again.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: домашний/офисный Wi-Fi.',
    explanationRu:
      'Подразумевается конкретная сеть, к которой вы подключены в этом месте («the Wi-Fi»).',
  },
  {
    id: 'art-sit-6',
    category: 'situational_the',
    sentenceBefore: 'It is freezing in here; please close ',
    sentenceAfter: ' window.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: вы в одной комнате, окно открыто.',
    explanationRu:
      'Классическое ситуативное the: собеседник видит, о каком окне в этой комнате речь.',
  },
  {
    id: 'art-sit-7',
    category: 'situational_the',
    sentenceBefore: '',
    sentenceAfter: ' server crashed right in the middle of our raid.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: вы с друзьями играете на одном сервере.',
    explanationRu:
      'Игровой сервер, на котором вы сейчас находитесь, однозначно определён контекстом → «The server crashed».',
  },
  {
    id: 'art-sit-8',
    category: 'situational_the',
    sentenceBefore: '',
    sentenceAfter: ' professor moved our exam to Friday.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: ты пишешь одногруппнику о вашем курсе.',
    explanationRu:
      'Оба понимаете, какой именно преподаватель ведёт этот предмет — поэтому «The professor».',
  },
  {
    id: 'art-sit-9',
    category: 'situational_the',
    sentenceBefore: 'I think I left my phone charger in ',
    sentenceAfter: ' kitchen.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    explanationRu:
      'Комнаты в доме/квартире, где вы живёте или находитесь, всегда идут с the: in the kitchen, in the bathroom.',
  },
  {
    id: 'art-sit-10',
    category: 'situational_the',
    sentenceBefore: '',
    sentenceAfter: ' weather was awful yesterday, so we stayed indoors.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    explanationRu:
      'Когда говорим о погоде в конкретный день или месте («yesterday»), используется «the weather». Артикль a с weather не ставится никогда.',
  },

  // 2. a_vs_zero (10)
  {
    id: 'art-az-1',
    category: 'a_vs_zero',
    sentenceBefore: 'I really need ',
    sentenceAfter: ' advice about my portfolio.',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Advice в английском — строго неисчисляемое существительное. Нельзя сказать «an advice»; если нужен один совет, говорят «a piece of advice».',
  },
  {
    id: 'art-az-2',
    category: 'a_vs_zero',
    sentenceBefore: 'She gave me ',
    sentenceAfter: ' useful tip about fixing that bug.',
    answer: 'a',
    ruleTagRu: 'Звук [j] → a',
    explanationRu:
      'Tip — исчисляемый («один совет»). Буква u в слове useful читается как согласный звук [j] («юсфул»), поэтому ставим a, а не an.',
  },
  {
    id: 'art-az-3',
    category: 'a_vs_zero',
    sentenceBefore: 'He is ',
    sentenceAfter: ' honest guy, so you can trust him.',
    answer: 'an',
    ruleTagRu: 'Немая h → an',
    explanationRu:
      'В слове honest буква h не читается — слово начинается с гласного звука [ɒ], поэтому «an honest guy».',
  },
  {
    id: 'art-az-4',
    category: 'a_vs_zero',
    sentenceBefore: 'Wait ',
    sentenceAfter: ' hour and try restarting the client.',
    answer: 'an',
    ruleTagRu: 'Немая h → an',
    explanationRu:
      'Буква h в слове hour немая, слово начинается со звука [aʊ] → «an hour».',
  },
  {
    id: 'art-az-5',
    category: 'a_vs_zero',
    sentenceBefore: 'My sister studies at ',
    sentenceAfter: ' university in Warsaw.',
    answer: 'a',
    ruleTagRu: 'Звук [j] → a',
    explanationRu:
      'Здесь «один из университетов Варшавы» (не конкретизируем какой). Первая буква u даёт согласный звук [juː] → «a university».',
  },
  {
    id: 'art-az-6',
    category: 'a_vs_zero',
    sentenceBefore: 'I usually do not play ',
    sentenceAfter: ' horror games late at night.',
    answer: 'none',
    ruleTagRu: 'Множественное вообще ∅',
    explanationRu:
      'Речь о жанре хоррор-игр вообще во множественном числе — никакой артикль не нужен (ни a, ни the).',
  },
  {
    id: 'art-az-7',
    category: 'a_vs_zero',
    sentenceBefore: 'We found ',
    sentenceAfter: ' useful information in the official docs.',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Information — неисчисляемое существительное, с ним не ставится a/an (и не бывает множественного informations).',
  },
  {
    id: 'art-az-8',
    category: 'a_vs_zero',
    sentenceBefore: 'He bought ',
    sentenceAfter: ' new mechanical keyboard yesterday.',
    answer: 'a',
    ruleTagRu: 'Новый предмет → a',
    explanationRu:
      'Вводим новый исчисляемый предмет в единственном числе, о котором слушатель раньше не знал → «a new mechanical keyboard».',
  },
  {
    id: 'art-az-9',
    category: 'a_vs_zero',
    sentenceBefore: 'Most developers listen to ',
    sentenceAfter: ' lo-fi music while coding.',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Music — неисчисляемое существительное, когда говорим о музыке вообще (даже с уточнением жанра lo-fi).',
  },
  {
    id: 'art-az-10',
    category: 'a_vs_zero',
    sentenceBefore: 'That was ',
    sentenceAfter: ' unexpected plot twist in the finale.',
    answer: 'an',
    ruleTagRu: 'Гласный звук → an',
    explanationRu:
      'Plot twist — исчисляемое («один неожиданный поворот»). Слово unexpected начинается с гласного звука [ʌ], поэтому ставим an.',
  },

  // 3. traps (10)
  {
    id: 'art-tr-1',
    category: 'traps',
    sentenceBefore: 'I rarely drink ',
    sentenceAfter: ' coffee after 6 p.m.',
    answer: 'none',
    ruleTagRu: 'Вещество вообще ∅',
    explanationRu:
      'Здесь coffee — напиток как вещество/привычка вообще, а не одна порция в заказе → без артикля.',
  },
  {
    id: 'art-tr-2',
    category: 'traps',
    sentenceBefore: 'Can I get ',
    sentenceAfter: ' coffee and a croissant, please?',
    answer: 'a',
    ruleTagRu: 'Порция в кафе → a',
    contextHintRu: 'Контекст: заказ у кассы в кофейне.',
    explanationRu:
      'При заказе в кафе «a coffee» означает «одну чашку/порцию кофе» (по аналогии с «a croissant»).',
  },
  {
    id: 'art-tr-3',
    category: 'traps',
    sentenceBefore: '',
    sentenceAfter: ' coffee you made this morning was way too strong.',
    answer: 'the',
    ruleTagRu: 'Конкретный кофе → the',
    explanationRu:
      'Уточнение «you made this morning» превращает вещество в конкретный кофе, который ты сварил утром → «The coffee».',
  },
  {
    id: 'art-tr-4',
    category: 'traps',
    sentenceBefore: 'I am too tired, so I am staying at ',
    sentenceAfter: ' home tonight.',
    answer: 'none',
    ruleTagRu: 'Устойчивое место ∅',
    explanationRu:
      'Home в значении «дома / домой» (at home, go home, come home) используется без артикля.',
  },
  {
    id: 'art-tr-5',
    category: 'traps',
    sentenceBefore: 'He stayed up late and went to ',
    sentenceAfter: ' bed at 3 a.m.',
    answer: 'none',
    ruleTagRu: 'Функция места ∅',
    explanationRu:
      '«Go to bed» означает «лечь спать» (функция сна, а не предмет мебели). «Go to the bed» означало бы буквально «подойти к кровати».',
  },
  {
    id: 'art-tr-6',
    category: 'traps',
    sentenceBefore: 'She cannot join the call yet because she is still at ',
    sentenceAfter: ' work.',
    answer: 'none',
    ruleTagRu: 'Функция места ∅',
    explanationRu:
      'Устойчивое выражение «at work» (на работе) всегда без артикля.',
  },
  {
    id: 'art-tr-7',
    category: 'traps',
    sentenceBefore: 'We usually hang out on ',
    sentenceAfter: ' Discord after classes.',
    answer: 'none',
    ruleTagRu: 'Название сервиса ∅',
    explanationRu:
      'Названия платформ, соцсетей и игр (on Discord, on YouTube, in Minecraft) употребляются без артикля.',
  },
  {
    id: 'art-tr-8',
    category: 'traps',
    sentenceBefore: 'Thanks for inviting me — I had ',
    sentenceAfter: ' great time at the party.',
    answer: 'a',
    ruleTagRu: 'Ловушка time → a',
    explanationRu:
      'Хотя time обычно неисчисляемое, в устойчивой фразе «have a good/great time» (хорошо провести время) всегда ставится артикль a.',
  },
  {
    id: 'art-tr-9',
    category: 'traps',
    sentenceBefore: 'I do not have ',
    sentenceAfter: ' time to finish this side quest today.',
    answer: 'none',
    ruleTagRu: 'Ресурс time → ∅',
    explanationRu:
      'Время как ресурс («у меня нет времени») — неисчисляемое, артикль a не нужен.',
  },
  {
    id: 'art-tr-10',
    category: 'traps',
    sentenceBefore: 'Let us grab ',
    sentenceAfter: ' quick lunch before the lecture starts.',
    answer: 'a',
    ruleTagRu: 'Приём пищи + прил. → a',
    explanationRu:
      'Обычно приёмы пищи идут без артикля (have lunch), но как только появляется описывающее прилагательное (quick, nice, big) — нужен артикль a: «a quick lunch».',
  },

  // 4. patterns (10)
  {
    id: 'art-pat-1',
    category: 'patterns',
    sentenceBefore: 'Everyone is waiting for the release of ',
    sentenceAfter: ' new season.',
    answer: 'the',
    ruleTagRu: 'Конструкция the ... of the ...',
    contextHintRu: 'Контекст: фанаты ждут конкретный грядущий сезон этого тайтла.',
    explanationRu:
      'Речь о конкретном новом сезоне этого сериала/игры, о котором все знают и ждут его выхода → «of the new season».',
  },
  {
    id: 'art-pat-2',
    category: 'patterns',
    sentenceBefore: 'This is ',
    sentenceAfter: ' best boss fight in the whole game.',
    answer: 'the',
    ruleTagRu: 'Превосходная степень',
    explanationRu:
      'Перед превосходной степенью прилагательных (the best, the worst, the hardest) почти всегда стоит the.',
  },
  {
    id: 'art-pat-3',
    category: 'patterns',
    sentenceBefore: 'That was ',
    sentenceAfter: ' first time I beat that level without healing.',
    answer: 'the',
    ruleTagRu: 'Порядковое числительное',
    explanationRu:
      'Порядковые числительные (the first, the second, the last) требуют the.',
  },
  {
    id: 'art-pat-4',
    category: 'patterns',
    sentenceBefore: 'We ran into ',
    sentenceAfter: ' same bug on two completely different laptops.',
    answer: 'the',
    ruleTagRu: 'Устойчивое the same',
    explanationRu:
      'Слово same в значении «тот же самый / одинаковый» всегда употребляется с the: «the same bug».',
  },
  {
    id: 'art-pat-5',
    category: 'patterns',
    sentenceBefore: 'He is ',
    sentenceAfter: ' only friend in our group who actually read the manga.',
    answer: 'the',
    ruleTagRu: 'Устойчивое the only',
    explanationRu:
      '«Единственный кто...» — конкретный выделенный человек, всегда «the only + существительное».',
  },
  {
    id: 'art-pat-6',
    category: 'patterns',
    sentenceBefore: '',
    sentenceAfter: ' end of the episode left everyone completely speechless.',
    answer: 'the',
    ruleTagRu: 'Конструкция the ... of ...',
    explanationRu:
      'Связка «the [что-то] of [чего-то]» конкретизирует объект («конец именно этого эпизода») → «The end of the episode».',
  },
  {
    id: 'art-pat-7',
    category: 'patterns',
    sentenceBefore: 'She sprinted to the station, but missed ',
    sentenceAfter: ' last bus home.',
    answer: 'the',
    ruleTagRu: 'Уникальное the last',
    explanationRu:
      'Последний автобус за вечер бывает только один → «the last bus».',
  },
  {
    id: 'art-pat-8',
    category: 'patterns',
    sentenceBefore: 'I have been learning to play ',
    sentenceAfter: ' guitar in my free time.',
    answer: 'the',
    ruleTagRu: 'Музыкальный инструмент',
    explanationRu:
      'В конструкции «play + музыкальный инструмент» (в отличие от игр/спорта!) в британском и стандартном учебном английском используется the: play the guitar / the piano.',
  },
  {
    id: 'art-pat-9',
    category: 'patterns',
    sentenceBefore: 'What is ',
    sentenceAfter: ' main reason you switched to a different code editor?',
    answer: 'the',
    ruleTagRu: 'Выделение the main',
    explanationRu:
      '«Главная причина» (the main reason) — одна главная среди прочих, поэтому нужен артикль the.',
  },
  {
    id: 'art-pat-10',
    category: 'patterns',
    sentenceBefore: 'My cat always wakes me up in ',
    sentenceAfter: ' middle of the night.',
    answer: 'the',
    ruleTagRu: 'Устойчивое in the middle of',
    explanationRu:
      'Выражение «in the middle of ...» (посреди чего-то) всегда идёт с the.',
  },
];
