export type ArticleChoice = 'a' | 'an' | 'the' | 'none';

export type ArticleCategory =
  | 'situational_the'
  | 'a_vs_zero'
  | 'traps'
  | 'patterns'
  | 'geography'
  | 'idioms_time';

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
  traps: 'Перевёртыши и здания',
  patterns: 'Конструкции с the',
  geography: 'География и места',
  idioms_time: 'Время, транспорт и фразы',
};

export const ARTICLE_RULES: ArticleRuleCard[] = [
  {
    id: 'rule-a-an',
    badge: 'a / an',
    title: 'Один из многих + выбор строго по ЗВУКУ',
    summary:
      'Работает только с исчисляемым единственным числом, когда предмет вводится впервые. Выбор a vs an зависит от первого ЗВУКА следующего слова, а не от буквы.',
    examples: [
      { en: 'Wait an hour / an honest answer.', ru: 'Немая h → гласный звук → an.' },
      { en: 'a university / a European city / a one-way ticket', ru: 'Звуки [j] и [w] — согласные → ставится a.' },
    ],
  },
  {
    id: 'rule-situational-the',
    badge: 'the (ситуация)',
    title: 'Тот самый в этой комнате/ситуации',
    summary:
      'Даже если слово не упоминалось раньше, но из обстановки понятно, О КАКОМ именно объекте речь — ставь the.',
    examples: [
      { en: 'Finish the essay before the deadline.', ru: 'Дедлайн по этой задаче один и очевиден.' },
      { en: 'I washed the dishes / The doorbell rang.', ru: 'Посуда в раковине и звонок в этой квартире.' },
    ],
  },
  {
    id: 'rule-zero',
    badge: '∅ (неисчисляемые)',
    title: 'Множественное «вообще» и неисчисляемые-ловушки',
    summary:
      'Без артикля идут факты во множественном числе вообще и неисчисляемые слова, которые в русском часто кажутся «штучными».',
    examples: [
      { en: 'advice · information · news · furniture · luggage', ru: 'Нельзя ставить a/an! Для штуки: a piece of...' },
      { en: 'traffic · progress · research · equipment · knowledge', ru: 'Тоже неисчисляемые → никаких a/an.' },
    ],
  },
  {
    id: 'rule-flippers',
    badge: 'Перевёртыши',
    title: 'Одно слово меняет артикль по смыслу',
    summary:
      'Вещество или явление вообще → ∅; одна порция или конкретный случай → a/an; конкретный объект перед глазами → the.',
    examples: [
      { en: 'coffee (∅) → a coffee (чашка) → the coffee you made', ru: 'То же с glass (стекло / стакан), paper (бумага / газета).' },
      { en: 'experience (опыт ∅) → an unforgettable experience (случай)', ru: 'И room (место/простор ∅) vs a room (комната).' },
    ],
  },
  {
    id: 'rule-function-building',
    badge: 'Функция vs Здание',
    title: 'in hospital / at school (∅) vs the hospital',
    summary:
      'Если человек находится в учреждении по его прямому назначению (лечится, учится, спит, работает) — артикль не нужен. Если идёт туда как посетитель или говорит о здании — ставится the.',
    examples: [
      { en: 'He is in hospital after the accident.', ru: 'Лежит как пациент → ∅.' },
      { en: 'We went to the hospital to visit him.', ru: 'Пришли навестить в здание → the.' },
    ],
  },
  {
    id: 'rule-patterns',
    badge: 'the + конструкция',
    title: 'Железные связки и группы людей',
    summary:
      'Уточнение через of, превосходная степень, слова first/last/same/only/main, музыкальные инструменты (play the piano) и группы людей (the + прилагательное) (the rich, the elderly) требуют the.',
    examples: [
      { en: 'the release of the new season · the same movie', ru: 'Но в спорте БЕЗ артикля: play tennis / chess.' },
      { en: 'The elderly need better support.', ru: 'the + прилагательное = вся группа людей.' },
    ],
  },
  {
    id: 'rule-geography',
    badge: 'География',
    title: 'Страны, города, горы, озёра vs реки, моря и союзы',
    summary:
      'Большинство стран, городов, улиц, отдельных гор и озёр — без артикля (∅). Но с the идут: страны со словами States/Kingdom/Republic или во мн. числе, реки, моря, океаны, горные цепи и пустыни.',
    examples: [
      { en: 'France · Tokyo · Lake Como · Mount Everest', ru: 'Отдельные города, страны, озёра, вершины → ∅.' },
      { en: 'the UK · the USA · the Netherlands · the Alps · the Nile', ru: 'Союзы, мн. ч., цепи гор, реки и моря → the.' },
    ],
  },
  {
    id: 'rule-idioms-time',
    badge: 'Время и транспорт',
    title: 'Частые бытовые исключения',
    summary:
      'Части суток: in the morning/afternoon/evening (the), но at night / at noon / at midnight (∅). Транспорт вообще: by bus/train/car, on foot (∅), но конкретно: on the bus / take a taxi.',
    examples: [
      { en: 'watch TV (∅) vs listen to the radio (the)', ru: 'Устойчивые бытовые пары.' },
      { en: 'once a week · in a hurry · what a nice day', ru: 'Частота и восклицания с исчисляемым ед. ч.' },
    ],
  },
];

export const ARTICLES_BANK: ArticleQuestion[] = [
  // =========================================================
  // 1. situational_the (20)
  // =========================================================
  {
    id: 'art-sit-1',
    category: 'situational_the',
    sentenceBefore: 'We have to finish this presentation before ',
    sentenceAfter: ' deadline.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: дедлайн по вашему общему проекту.',
    explanationRu:
      'В конкретном проекте дедлайн один и понятен обоим собеседникам, поэтому почти всегда говорят «before the deadline».',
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
      'Уточнение «of my favorite manga» задаёт конкретную экранизацию, поэтому нужен определённый артикль the.',
  },
  {
    id: 'art-sit-3',
    category: 'situational_the',
    sentenceBefore: '',
    sentenceAfter: ' doorbell rang right when I got into the shower.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: ты находишься у себя дома.',
    explanationRu:
      'В квартире дверной звонок один — из ситуации сразу ясно какой, поэтому «The doorbell rang».',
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
      'Речь не о посуде во всём мире, а о конкретной посуде дома в раковине → устойчиво «wash the dishes».',
  },
  {
    id: 'art-sit-5',
    category: 'situational_the',
    sentenceBefore: 'Sorry I dropped off the call — ',
    sentenceAfter: ' Wi-Fi went down again.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: домашний или офисный Wi-Fi.',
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
      'Классическое ситуативное the: собеседник сразу видит, о каком окне в комнате речь.',
  },
  {
    id: 'art-sit-7',
    category: 'situational_the',
    sentenceBefore: 'Can you turn down ',
    sentenceAfter: ' music a little? I am trying to focus.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: прямо сейчас в комнате играет музыка.',
    explanationRu:
      'Музыка вообще — ∅, но музыка, которая играет прямо сейчас вокруг нас — конкретная («turn down the music»).',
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
      'Оба понимаете, какой именно преподаватель ведёт этот предмет → «The professor».',
  },
  {
    id: 'art-sit-9',
    category: 'situational_the',
    sentenceBefore: 'I think I left my phone charger in ',
    sentenceAfter: ' kitchen.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    explanationRu:
      'Комнаты в доме/квартире, где вы живёте или находитесь, всегда идут с the: in the kitchen, in the living room.',
  },
  {
    id: 'art-sit-10',
    category: 'situational_the',
    sentenceBefore: '',
    sentenceAfter: ' weather was awful yesterday, so we stayed indoors.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    explanationRu:
      'Когда говорим о погоде в конкретный день или месте («yesterday»), используется «the weather». Артикль a с weather не ставится.',
  },
  {
    id: 'art-sit-11',
    category: 'situational_the',
    sentenceBefore: 'Do not forget to lock ',
    sentenceAfter: ' front door when you leave.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    explanationRu:
      'У квартиры или дома одна входная дверь — она очевидна из ситуации → «the front door».',
  },
  {
    id: 'art-sit-12',
    category: 'situational_the',
    sentenceBefore: 'Pass me ',
    sentenceAfter: ' salt, please.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: вы сидите за одним обеденным столом.',
    explanationRu:
      'Соль стоит прямо перед вами на столе — конкретная солонка в этой ситуации → «the salt».',
  },
  {
    id: 'art-sit-13',
    category: 'situational_the',
    sentenceBefore: 'I need to take ',
    sentenceAfter: ' dog for a walk before it gets dark.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: разговор дома о вашей семейной собаке.',
    explanationRu:
      'Своя домашняя собака в семье — конкретная и известная всем → «the dog».',
  },
  {
    id: 'art-sit-14',
    category: 'situational_the',
    sentenceBefore: 'Could you check ',
    sentenceAfter: ' oven? I smell something burning.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    explanationRu:
      'Духовка на вашей кухне одна — понятный предмет в текущей обстановке → «the oven».',
  },
  {
    id: 'art-sit-15',
    category: 'situational_the',
    sentenceBefore: 'Let us ask ',
    sentenceAfter: ' waiter for the bill.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: вы закончили ужинать в ресторане.',
    explanationRu:
      'Официант, который обслуживает ваш столик в этом ресторане, конкретен по ситуации → «the waiter».',
  },
  {
    id: 'art-sit-16',
    category: 'situational_the',
    sentenceBefore: '',
    sentenceAfter: ' battery on my phone is almost dead.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    explanationRu:
      'Конкретизация «on my phone» сразу выделяет единственную батарею этого телефона → «The battery».',
  },
  {
    id: 'art-sit-17',
    category: 'situational_the',
    sentenceBefore: 'She left her umbrella on ',
    sentenceAfter: ' train this morning.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: она рассказывает, как ехала сегодня утром.',
    explanationRu:
      'Речь о том самом поезде, на котором она ехала утром («this morning») → «on the train».',
  },
  {
    id: 'art-sit-18',
    category: 'situational_the',
    sentenceBefore: 'Look at ',
    sentenceAfter: ' moon tonight — it is huge!',
    answer: 'the',
    ruleTagRu: 'Уникальный объект',
    explanationRu:
      'Уникальные небесные тела (the sun, the moon, the sky, the earth) всегда идут с the.',
  },
  {
    id: 'art-sit-19',
    category: 'situational_the',
    sentenceBefore: 'Did you remember to feed ',
    sentenceAfter: ' cat before leaving?',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    contextHintRu: 'Контекст: речь о вашем домашнем коте.',
    explanationRu:
      'Домашний питомец в своей семье всегда «the cat», потому что оба собеседника знают о ком речь.',
  },
  {
    id: 'art-sit-20',
    category: 'situational_the',
    sentenceBefore: 'Please turn off ',
    sentenceAfter: ' lights when you leave the room.',
    answer: 'the',
    ruleTagRu: 'Ситуативное the',
    explanationRu:
      'Свет конкретно в этой комнате, из которой ты выходишь → «turn off the lights».',
  },

  // =========================================================
  // 2. a_vs_zero (20)
  // =========================================================
  {
    id: 'art-az-1',
    category: 'a_vs_zero',
    sentenceBefore: 'I really need ',
    sentenceAfter: ' advice about choosing a new laptop.',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Advice в английском — строго неисчисляемое существительное. Нельзя сказать «an advice»; для одного совета говорят «a piece of advice».',
  },
  {
    id: 'art-az-2',
    category: 'a_vs_zero',
    sentenceBefore: 'She gave me ',
    sentenceAfter: ' useful tip about packing light for trips.',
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
    sentenceAfter: ' hour and try calling them again.',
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
      'Здесь «один из университетов Варшавы» (не называем какой). Первая буква u даёт согласный звук [juː] → «a university».',
  },
  {
    id: 'art-az-6',
    category: 'a_vs_zero',
    sentenceBefore: 'I usually do not watch ',
    sentenceAfter: ' horror movies late at night.',
    answer: 'none',
    ruleTagRu: 'Множественное вообще ∅',
    explanationRu:
      'Речь о жанре фильмов ужасов вообще во множественном числе — артикль не нужен.',
  },
  {
    id: 'art-az-7',
    category: 'a_vs_zero',
    sentenceBefore: 'We found ',
    sentenceAfter: ' useful information in the travel guide.',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Information — неисчисляемое существительное, с ним не ставится a/an (и не бывает множественного informations).',
  },
  {
    id: 'art-az-8',
    category: 'a_vs_zero',
    sentenceBefore: 'He bought ',
    sentenceAfter: ' new backpack for his trip to Italy.',
    answer: 'a',
    ruleTagRu: 'Новый предмет → a',
    explanationRu:
      'Вводим новый исчисляемый предмет в единственном числе, о котором слушатель раньше не знал → «a new backpack».',
  },
  {
    id: 'art-az-9',
    category: 'a_vs_zero',
    sentenceBefore: 'Many students listen to ',
    sentenceAfter: ' classical music while studying.',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Music — неисчисляемое существительное, когда говорим о музыке вообще (даже с уточнением жанра).',
  },
  {
    id: 'art-az-10',
    category: 'a_vs_zero',
    sentenceBefore: 'That was ',
    sentenceAfter: ' unexpected plot twist in the finale.',
    answer: 'an',
    ruleTagRu: 'Гласный звук → an',
    explanationRu:
      'Plot twist — исчисляемое («один неожиданный поворот»). Слово unexpected начинается с гласного звука [ʌ] → «an unexpected plot twist».',
  },
  {
    id: 'art-az-11',
    category: 'a_vs_zero',
    sentenceBefore: 'I bought ',
    sentenceAfter: ' one-way ticket to Krakow.',
    answer: 'a',
    ruleTagRu: 'Звук [w] → a',
    explanationRu:
      'Хотя слово one пишется с гласной o, оно начинается с согласного звука [w] («уан») → «a one-way ticket».',
  },
  {
    id: 'art-az-12',
    category: 'a_vs_zero',
    sentenceBefore: 'Prague is ',
    sentenceAfter: ' European city with amazing architecture.',
    answer: 'a',
    ruleTagRu: 'Звук [j] → a',
    explanationRu:
      'Слово European начинается со звука [j] («юропиан»), поэтому выбираем a, а не an.',
  },
  {
    id: 'art-az-13',
    category: 'a_vs_zero',
    sentenceBefore: 'They bought ',
    sentenceAfter: ' new furniture for their living room.',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Furniture (мебель) в английском неисчисляемое: нельзя сказать «a furniture» или «furnitures».',
  },
  {
    id: 'art-az-14',
    category: 'a_vs_zero',
    sentenceBefore: 'Do you have ',
    sentenceAfter: ' luggage to check in, or just a carry-on?',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Luggage / baggage — неисчисляемые слова, употребляются без a/an (один чемодан = a suitcase / a piece of luggage).',
  },
  {
    id: 'art-az-15',
    category: 'a_vs_zero',
    sentenceBefore: 'I have ',
    sentenceAfter: ' great news — I passed my driving test!',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'News всегда неисчисляемое (и всегда с глаголом в ед. ч.: «The news is good»). Нельзя сказать «a news».',
  },
  {
    id: 'art-az-16',
    category: 'a_vs_zero',
    sentenceBefore: 'There was ',
    sentenceAfter: ' heavy traffic on the bridge this morning.',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Traffic (дорожное движение / пробки) — неисчисляемое существительное → «heavy traffic» без артикля a.',
  },
  {
    id: 'art-az-17',
    category: 'a_vs_zero',
    sentenceBefore: 'Your English is getting better — you are making ',
    sentenceAfter: ' real progress!',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Progress — неисчисляемое существительное: правильно «make progress» / «make real progress» без артикля a.',
  },
  {
    id: 'art-az-18',
    category: 'a_vs_zero',
    sentenceBefore: 'She wants to become ',
    sentenceAfter: ' architect one day.',
    answer: 'an',
    ruleTagRu: 'Профессия → a/an',
    explanationRu:
      'В английском перед названием профессии в единственном числе обязательно ставится артикль: «an architect» (звук [ɑː]).',
  },
  {
    id: 'art-az-19',
    category: 'a_vs_zero',
    sentenceBefore: 'We need ',
    sentenceAfter: ' special equipment to climb that mountain.',
    answer: 'none',
    ruleTagRu: 'Неисчисляемое ∅',
    explanationRu:
      'Equipment (снаряжение/оборудование) — неисчисляемое, никогда не берёт a/an.',
  },
  {
    id: 'art-az-20',
    category: 'a_vs_zero',
    sentenceBefore: 'Could you lend me ',
    sentenceAfter: ' umbrella? It just started pouring.',
    answer: 'an',
    ruleTagRu: 'Гласный звук → an',
    explanationRu:
      'Umbrella — исчисляемый предмет («какой-нибудь зонт»), начинается с гласного звука [ʌ] → «an umbrella».',
  },

  // =========================================================
  // 3. traps (20) — Перевёртыши и функция vs здание
  // =========================================================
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
      'При заказе в кафе «a coffee» означает «одну чашку кофе» (по аналогии с «a croissant»).',
  },
  {
    id: 'art-tr-3',
    category: 'traps',
    sentenceBefore: '',
    sentenceAfter: ' coffee you made this morning was way too strong.',
    answer: 'the',
    ruleTagRu: 'Конкретный кофе → the',
    explanationRu:
      'Уточнение «you made this morning» превращает вещество в конкретный кофе → «The coffee».',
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
      '«Go to bed» означает «лечь спать» (функция сна). «Go to the bed» означало бы буквально «подойти к кровати».',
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
    sentenceBefore: 'We usually chat on ',
    sentenceAfter: ' WhatsApp after classes.',
    answer: 'none',
    ruleTagRu: 'Название сервиса ∅',
    explanationRu:
      'Названия платформ, мессенджеров и соцсетей (on WhatsApp, on Instagram, on YouTube) употребляются без артикля.',
  },
  {
    id: 'art-tr-8',
    category: 'traps',
    sentenceBefore: 'Thanks for inviting me — I had ',
    sentenceAfter: ' great time at the party.',
    answer: 'a',
    ruleTagRu: 'Ловушка time → a',
    explanationRu:
      'Хотя time обычно неисчисляемое, в устойчивой фразе «have a good/great time» всегда ставится артикль a.',
  },
  {
    id: 'art-tr-9',
    category: 'traps',
    sentenceBefore: 'I do not have ',
    sentenceAfter: ' time to finish this book today.',
    answer: 'none',
    acceptedAlso: ['the'],
    ruleTagRu: 'Ресурс time → ∅',
    explanationRu:
      'Время как ресурс («у меня нет времени») в общем смысле — неисчисляемое, поэтому базовый вариант — ∅ («don’t have time»). Однако «don’t have the time» тоже естественно звучит, когда речь идёт о времени, нужном на конкретную задачу.',
  },
  {
    id: 'art-tr-10',
    category: 'traps',
    sentenceBefore: 'Let us grab ',
    sentenceAfter: ' quick lunch before the movie starts.',
    answer: 'a',
    ruleTagRu: 'Приём пищи + прил. → a',
    explanationRu:
      'Обычно приёмы пищи идут без артикля (have lunch), но как только появляется описывающее прилагательное (quick, nice, light) — нужен артикль a.',
  },
  {
    id: 'art-tr-11',
    category: 'traps',
    sentenceBefore: 'He broke his leg skiing and is in ',
    sentenceAfter: ' hospital right now.',
    answer: 'none',
    acceptedAlso: ['the'],
    ruleTagRu: 'Функция (пациент) ∅',
    contextHintRu: 'Контекст: он там лечится как пациент.',
    explanationRu:
      'Когда человек лежит в больнице как пациент, в британском английском (BrE) используют «in hospital» (∅), а в американском (AmE) обычно говорят «in the hospital» — оба варианта засчитываются.',
  },
  {
    id: 'art-tr-12',
    category: 'traps',
    sentenceBefore: 'We are going to ',
    sentenceAfter: ' hospital this afternoon to bring him some fruit.',
    answer: 'the',
    ruleTagRu: 'Здание (визит) → the',
    contextHintRu: 'Контекст: вы не пациенты, а идёте навестить друга.',
    explanationRu:
      'Посетители идут в больницу как в конкретное здание, а не лечиться → «to the hospital».',
  },
  {
    id: 'art-tr-13',
    category: 'traps',
    sentenceBefore: 'My younger brother is still at ',
    sentenceAfter: ' school.',
    answer: 'none',
    ruleTagRu: 'Функция (ученик) ∅',
    contextHintRu: 'Контекст: он школьник, учится на уроках.',
    explanationRu:
      'Учиться в школе как ученик → «at school» / «go to school» без артикля.',
  },
  {
    id: 'art-tr-14',
    category: 'traps',
    sentenceBefore: 'His parents went to ',
    sentenceAfter: ' school to talk to the principal.',
    answer: 'the',
    ruleTagRu: 'Здание (визит) → the',
    contextHintRu: 'Контекст: родители пришли на встречу с директором.',
    explanationRu:
      'Родители не учатся в школе — они пришли в конкретное здание по делу → «to the school».',
  },
  {
    id: 'art-tr-15',
    category: 'traps',
    sentenceBefore: 'For this job, you need ',
    sentenceAfter: ' experience in customer support.',
    answer: 'none',
    ruleTagRu: 'Перевёртыш experience ∅',
    explanationRu:
      'Experience в значении «профессиональный/жизненный опыт вообще» — неисчисляемое → без артикля.',
  },
  {
    id: 'art-tr-16',
    category: 'traps',
    sentenceBefore: 'Traveling alone across Japan was ',
    sentenceAfter: ' unforgettable experience.',
    answer: 'an',
    ruleTagRu: 'Перевёртыш experience → an',
    explanationRu:
      'Когда experience означает «один конкретный яркий случай/переживание», оно становится исчисляемым → «an unforgettable experience».',
  },
  {
    id: 'art-tr-17',
    category: 'traps',
    sentenceBefore: 'Is there enough ',
    sentenceAfter: ' room in the trunk for one more suitcase?',
    answer: 'none',
    ruleTagRu: 'Перевёртыш room ∅',
    explanationRu:
      'Room в значении «свободное место / пространство» — неисчисляемое, артикль не ставится.',
  },
  {
    id: 'art-tr-18',
    category: 'traps',
    sentenceBefore: 'We booked ',
    sentenceAfter: ' room with a balcony overlooking the sea.',
    answer: 'a',
    ruleTagRu: 'Перевёртыш room → a',
    explanationRu:
      'Здесь room = «номер в отеле / комната» (исчисляемое) → «a room».',
  },
  {
    id: 'art-tr-19',
    category: 'traps',
    sentenceBefore: 'Be careful, there is ',
    sentenceAfter: ' broken glass on the floor!',
    answer: 'none',
    ruleTagRu: 'Перевёртыш glass ∅',
    contextHintRu: 'Контекст: на полу рассыпаны осколки стекла (вещество, а не стакан).',
    explanationRu:
      'Glass как материал «стекло» — неисчисляемое → «broken glass» без артикля.',
  },
  {
    id: 'art-tr-20',
    category: 'traps',
    sentenceBefore: 'Could you bring me ',
    sentenceAfter: ' glass of water, please?',
    answer: 'a',
    ruleTagRu: 'Перевёртыш glass → a',
    explanationRu:
      'Glass в значении «стакан» — исчисляемый предмет → «a glass of water».',
  },

  // =========================================================
  // 4. patterns (20)
  // =========================================================
  {
    id: 'art-pat-1',
    category: 'patterns',
    sentenceBefore: 'Everyone is waiting for the release of ',
    sentenceAfter: ' new season.',
    answer: 'the',
    ruleTagRu: 'Конструкция the ... of the ...',
    contextHintRu: 'Контекст: фанаты ждут конкретный грядущий сезон любимого сериала.',
    explanationRu:
      'Речь о конкретном новом сезоне этого сериала, который все ждут → «of the new season».',
  },
  {
    id: 'art-pat-2',
    category: 'patterns',
    sentenceBefore: 'This is ',
    sentenceAfter: ' best pizza I have ever eaten.',
    answer: 'the',
    ruleTagRu: 'Превосходная степень',
    explanationRu:
      'Перед превосходной степенью прилагательных (the best, the worst, the tallest) почти всегда стоит the.',
  },
  {
    id: 'art-pat-3',
    category: 'patterns',
    sentenceBefore: 'That was ',
    sentenceAfter: ' first time I ever spoke in front of a crowd.',
    answer: 'the',
    ruleTagRu: 'Порядковое числительное',
    explanationRu:
      'Порядковые числительные (the first, the second, the third) требуют the.',
  },
  {
    id: 'art-pat-4',
    category: 'patterns',
    sentenceBefore: 'We bought ',
    sentenceAfter: ' same jacket by pure coincidence!',
    answer: 'the',
    ruleTagRu: 'Устойчивое the same',
    explanationRu:
      'Слово same в значении «такой же / тот же самый» всегда употребляется с the: «the same jacket».',
  },
  {
    id: 'art-pat-5',
    category: 'patterns',
    sentenceBefore: 'He is ',
    sentenceAfter: ' only person in our group who actually read the book.',
    answer: 'the',
    ruleTagRu: 'Устойчивое the only',
    explanationRu:
      '«Единственный кто...» — конкретно выделенный человек, всегда «the only + существительное».',
  },
  {
    id: 'art-pat-6',
    category: 'patterns',
    sentenceBefore: '',
    sentenceAfter: ' end of the movie left everyone completely speechless.',
    answer: 'the',
    ruleTagRu: 'Конструкция the ... of ...',
    explanationRu:
      'Связка «the [что-то] of [чего-то]» конкретизирует объект («конец именно этого фильма») → «The end of the movie».',
  },
  {
    id: 'art-pat-7',
    category: 'patterns',
    sentenceBefore: 'She ran to the station, but missed ',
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
    acceptedAlso: ['none'],
    ruleTagRu: 'Музыкальный инструмент',
    explanationRu:
      'В конструкции «play + музыкальный инструмент» в стандартном и британском английском (BrE) ставится the: play the guitar / the piano, но в американском (AmE) артикль часто опускают (play guitar) — оба варианта принимаются.',
  },
  {
    id: 'art-pat-9',
    category: 'patterns',
    sentenceBefore: 'Do you want to play ',
    sentenceAfter: ' tennis with us this Saturday?',
    answer: 'none',
    ruleTagRu: 'Спорт / игры → ∅',
    explanationRu:
      'В отличие от музыкальных инструментов, виды спорта и игры идут БЕЗ артикля: play tennis, play football, play chess.',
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
  {
    id: 'art-pat-11',
    category: 'patterns',
    sentenceBefore: 'What is ',
    sentenceAfter: ' main reason you decided to move to another city?',
    answer: 'the',
    ruleTagRu: 'Выделение the main',
    explanationRu:
      '«Главная причина» (the main reason) — одна основная среди прочих, поэтому нужен артикль the.',
  },
  {
    id: 'art-pat-12',
    category: 'patterns',
    sentenceBefore: 'The new tax system will mostly benefit ',
    sentenceAfter: ' rich.',
    answer: 'the',
    ruleTagRu: 'Группа людей (the + прил.)',
    explanationRu:
      'Конструкция «the + прилагательное» обозначает всю группу людей в целом: the rich (богатые), the elderly (пожилые), the unemployed.',
  },
  {
    id: 'art-pat-13',
    category: 'patterns',
    sentenceBefore: 'This charity delivers free hot meals to ',
    sentenceAfter: ' elderly.',
    answer: 'the',
    ruleTagRu: 'Группа людей (the + прил.)',
    explanationRu:
      'Как класс/группа людей «пожилые люди» выражается через «the elderly» (глагол при этом во мн. числе).',
  },
  {
    id: 'art-pat-14',
    category: 'patterns',
    sentenceBefore: 'The older I get, ',
    sentenceAfter: ' more I appreciate quiet weekends at home.',
    answer: 'the',
    ruleTagRu: 'Конструкция the ... the ...',
    explanationRu:
      'Парный сравнительный оборот «чем ..., тем ...» всегда строится с the: «The older..., the more...».',
  },
  {
    id: 'art-pat-15',
    category: 'patterns',
    sentenceBefore: 'She got ',
    sentenceAfter: ' highest score in the entire class.',
    answer: 'the',
    ruleTagRu: 'Превосходная степень',
    explanationRu:
      'Превосходная степень «highest» требует артикля the.',
  },
  {
    id: 'art-pat-16',
    category: 'patterns',
    sentenceBefore: 'He was ',
    sentenceAfter: ' wrong person to ask for directions.',
    answer: 'the',
    ruleTagRu: 'Выделение the wrong/right',
    explanationRu:
      'Слова right / wrong в значении «тот самый / не тот человек или момент» обычно берут the: «the wrong person».',
  },
  {
    id: 'art-pat-17',
    category: 'patterns',
    sentenceBefore: 'I love ',
    sentenceAfter: ' smell of fresh bread in the morning.',
    answer: 'the',
    ruleTagRu: 'Конструкция the ... of ...',
    explanationRu:
      'Слово smell здесь конкретизировано уточнением «of fresh bread», поэтому ставится the — «the smell of fresh bread».',
  },
  {
    id: 'art-pat-18',
    category: 'patterns',
    sentenceBefore: '',
    sentenceAfter: ' price of coffee has gone up a lot this year.',
    answer: 'the',
    ruleTagRu: 'Конструкция the ... of ...',
    explanationRu:
      'Связка «The price of ...» конкретизирует, о цене чего именно идёт речь → всегда с the.',
  },
  {
    id: 'art-pat-19',
    category: 'patterns',
    sentenceBefore: 'We are taking ',
    sentenceAfter: ' next train to Berlin.',
    answer: 'the',
    ruleTagRu: 'Указатель the next',
    explanationRu:
      '«Следующий поезд» (конкретный по расписанию) → «the next train». (Без артикля next идёт только со временем: next week, next year).',
  },
  {
    id: 'art-pat-20',
    category: 'patterns',
    sentenceBefore: 'On ',
    sentenceAfter: ' whole, the trip went much smoother than we expected.',
    answer: 'the',
    ruleTagRu: 'Устойчивое on the whole',
    explanationRu:
      'Устойчивое вводное выражение «в целом» всегда звучит как «on the whole».',
  },

  // =========================================================
  // 5. geography (20)
  // =========================================================
  {
    id: 'art-geo-1',
    category: 'geography',
    sentenceBefore: 'Have you ever been to ',
    sentenceAfter: ' United Kingdom?',
    answer: 'the',
    ruleTagRu: 'Страна со словом Kingdom → the',
    explanationRu:
      'Названия стран, содержащие слова Kingdom, States, Republic или Union, всегда идут с the: the UK, the USA, the Czech Republic.',
  },
  {
    id: 'art-geo-2',
    category: 'geography',
    sentenceBefore: 'She spent last summer backpacking across ',
    sentenceAfter: ' France.',
    answer: 'none',
    ruleTagRu: 'Обычная страна → ∅',
    explanationRu:
      'Большинство названий стран в единственном числе (France, Poland, Japan, Germany) употребляются без артикля.',
  },
  {
    id: 'art-geo-3',
    category: 'geography',
    sentenceBefore: 'My cousin moved to ',
    sentenceAfter: ' Netherlands three years ago.',
    answer: 'the',
    ruleTagRu: 'Страна во мн. ч. → the',
    explanationRu:
      'Страны и территории во множественном числе (the Netherlands, the Philippines, the Maldives) всегда требуют the.',
  },
  {
    id: 'art-geo-4',
    category: 'geography',
    sentenceBefore: 'They rented a cozy cabin near ',
    sentenceAfter: ' Lake Como.',
    answer: 'none',
    ruleTagRu: 'Отдельное озеро → ∅',
    explanationRu:
      'Одиночные озёра со словом Lake (Lake Como, Lake Victoria, Lake Baikal) идут без артикля.',
  },
  {
    id: 'art-geo-5',
    category: 'geography',
    sentenceBefore: 'We went skiing in ',
    sentenceAfter: ' Alps last February.',
    answer: 'the',
    ruleTagRu: 'Горная цепь → the',
    explanationRu:
      'Горные хребты и цепи (the Alps, the Carpathians, the Himalayas) всегда идут с the.',
  },
  {
    id: 'art-geo-6',
    category: 'geography',
    sentenceBefore: 'Few climbers reach the summit of ',
    sentenceAfter: ' Mount Everest.',
    answer: 'none',
    ruleTagRu: 'Отдельная вершина → ∅',
    explanationRu:
      'В отличие от горных цепей, одиночные вершины (Mount Everest, Mont Blanc, Kilimanjaro) идут без артикля.',
  },
  {
    id: 'art-geo-7',
    category: 'geography',
    sentenceBefore: 'Cairo is located right along ',
    sentenceAfter: ' Nile.',
    answer: 'the',
    ruleTagRu: 'Река → the',
    explanationRu:
      'Названия всех рек (the Nile, the Thames, the Danube, the Dnipro) всегда употребляются с the.',
  },
  {
    id: 'art-geo-8',
    category: 'geography',
    sentenceBefore: 'They sailed across ',
    sentenceAfter: ' Atlantic Ocean in a small yacht.',
    answer: 'the',
    ruleTagRu: 'Океан / море → the',
    explanationRu:
      'Океаны, моря и проливы (the Atlantic Ocean, the Black Sea, the Mediterranean) всегда идут с the.',
  },
  {
    id: 'art-geo-9',
    category: 'geography',
    sentenceBefore: 'We walked down ',
    sentenceAfter: ' Oxford Street looking for a bookstore.',
    answer: 'none',
    ruleTagRu: 'Улица / площадь → ∅',
    explanationRu:
      'Названия улиц, проспектов и площадей (Oxford Street, Fifth Avenue, Times Square) употребляются без артикля.',
  },
  {
    id: 'art-geo-10',
    category: 'geography',
    sentenceBefore: 'I would love to visit ',
    sentenceAfter: ' Tokyo during cherry blossom season.',
    answer: 'none',
    ruleTagRu: 'Город → ∅',
    explanationRu:
      'Названия городов (Tokyo, London, Kyiv, Paris) идут без артикля. Единственное известное исключение — The Hague (Гаага).',
  },
  {
    id: 'art-geo-11',
    category: 'geography',
    sentenceBefore: 'Crossing ',
    sentenceAfter: ' Sahara Desert is extremely challenging.',
    answer: 'the',
    ruleTagRu: 'Пустыня → the',
    explanationRu:
      'Пустыни (the Sahara, the Gobi) всегда употребляются с артиклем the.',
  },
  {
    id: 'art-geo-12',
    category: 'geography',
    sentenceBefore: 'She lives in ',
    sentenceAfter: ' north of Spain.',
    answer: 'the',
    ruleTagRu: 'Сторона света → the',
    explanationRu:
      'Стороны света как регион («на севере», «на юге»: in the north, to the west) всегда идут с the.',
  },
  {
    id: 'art-geo-13',
    category: 'geography',
    sentenceBefore: 'They booked a resort in ',
    sentenceAfter: ' Maldives for their honeymoon.',
    answer: 'the',
    ruleTagRu: 'Архипелаг (мн. ч.) → the',
    explanationRu:
      'Группы островов (the Maldives, the Canary Islands, the Bahamas) всегда идут с the.',
  },
  {
    id: 'art-geo-14',
    category: 'geography',
    sentenceBefore: 'Have you ever visited ',
    sentenceAfter: ' Sicily in autumn?',
    answer: 'none',
    ruleTagRu: 'Отдельный остров → ∅',
    explanationRu:
      'В отличие от архипелагов, одиночные острова (Sicily, Crete, Bali, Madagascar) идут без артикля.',
  },
  {
    id: 'art-geo-15',
    category: 'geography',
    sentenceBefore: 'The flight from London to ',
    sentenceAfter: ' United States takes about eight hours.',
    answer: 'the',
    ruleTagRu: 'Страна со словом States → the',
    explanationRu:
      '«the United States» / «the USA» всегда с определённым артиклем the.',
  },
  {
    id: 'art-geo-16',
    category: 'geography',
    sentenceBefore: 'We spent a weekend in ',
    sentenceAfter: ' Czech Republic last spring.',
    answer: 'the',
    ruleTagRu: 'Страна со словом Republic → the',
    explanationRu:
      'Если в официальном названии страны есть Republic (the Czech Republic, the Dominican Republic), нужен артикль the.',
  },
  {
    id: 'art-geo-17',
    category: 'geography',
    sentenceBefore: 'He grew up on a small farm in ',
    sentenceAfter: ' countryside.',
    answer: 'the',
    ruleTagRu: 'Устойчивое the countryside',
    explanationRu:
      '«В деревне / за городом» всегда звучит как «in the countryside» (а также «at the seaside», «in the mountains»).',
  },
  {
    id: 'art-geo-18',
    category: 'geography',
    sentenceBefore: 'The Louvre is one of the most famous museums in ',
    sentenceAfter: ' Europe.',
    answer: 'none',
    ruleTagRu: 'Континент → ∅',
    explanationRu:
      'Названия континентов (Europe, Asia, Africa, South America) употребляются без артикля.',
  },
  {
    id: 'art-geo-19',
    category: 'geography',
    sentenceBefore: 'Our hotel is just five minutes from ',
    sentenceAfter: ' Central Park.',
    answer: 'none',
    ruleTagRu: 'Парк → ∅',
    explanationRu:
      'Именные парки (Central Park, Hyde Park) обычно употребляются без артикля.',
  },
  {
    id: 'art-geo-20',
    category: 'geography',
    sentenceBefore: 'We swam in ',
    sentenceAfter: ' Black Sea every morning.',
    answer: 'the',
    ruleTagRu: 'Море → the',
    explanationRu:
      'Названия морей всегда идут с артиклем the: the Black Sea, the Red Sea.',
  },

  // =========================================================
  // 6. idioms_time (20) — Время, транспорт и устойчивые фразы
  // =========================================================
  {
    id: 'art-id-1',
    category: 'idioms_time',
    sentenceBefore: 'I always drink water in ',
    sentenceAfter: ' morning before breakfast.',
    answer: 'the',
    ruleTagRu: 'Часть суток → the',
    explanationRu:
      'С предлогом in части суток всегда берут the: in the morning, in the afternoon, in the evening.',
  },
  {
    id: 'art-id-2',
    category: 'idioms_time',
    sentenceBefore: 'The city looks completely different at ',
    sentenceAfter: ' night.',
    answer: 'none',
    ruleTagRu: 'Исключение at night → ∅',
    explanationRu:
      'Запомни контраст: in the morning / in the evening, но «at night», «at noon», «at midnight» — без артикля.',
  },
  {
    id: 'art-id-3',
    category: 'idioms_time',
    sentenceBefore: 'It takes 20 minutes to get there by ',
    sentenceAfter: ' bus.',
    answer: 'none',
    ruleTagRu: 'Транспорт by + ... → ∅',
    explanationRu:
      'После предлога by способ передвижения всегда идёт без артикля: by bus, by train, by car, by plane.',
  },
  {
    id: 'art-id-4',
    category: 'idioms_time',
    sentenceBefore: 'I left my scarf on ',
    sentenceAfter: ' bus on my way to the office.',
    answer: 'the',
    ruleTagRu: 'Конкретный транспорт → the',
    explanationRu:
      'После предлогов on / in речь о конкретном транспорте или маршруте («on the bus», «in the car») — ставится the.',
  },
  {
    id: 'art-id-5',
    category: 'idioms_time',
    sentenceBefore: 'It was raining hard, so we decided to take ',
    sentenceAfter: ' taxi.',
    answer: 'a',
    ruleTagRu: 'take a taxi / bus',
    explanationRu:
      'В выражении «взять такси / сесть на автобус» (take a taxi, catch a bus) без указания конкретного номера ставится артикль a.',
  },
  {
    id: 'art-id-6',
    category: 'idioms_time',
    sentenceBefore: 'I rarely watch ',
    sentenceAfter: ' TV during the week.',
    answer: 'none',
    ruleTagRu: 'Исключение watch TV → ∅',
    explanationRu:
      '«Watch TV» (смотреть телевизор как медиа) — устойчиво без артикля. (А вот если речь о самом приборе: «Turn off the TV»).',
  },
  {
    id: 'art-id-7',
    category: 'idioms_time',
    sentenceBefore: 'My dad still listens to ',
    sentenceAfter: ' radio while driving.',
    answer: 'the',
    ruleTagRu: 'Исключение the radio → the',
    explanationRu:
      'Странная, но важная пара: «watch TV» (∅), но «listen to the radio» (с the).',
  },
  {
    id: 'art-id-8',
    category: 'idioms_time',
    sentenceBefore: 'We go to the gym three times ',
    sentenceAfter: ' week.',
    answer: 'a',
    ruleTagRu: 'Частота → a',
    explanationRu:
      'В значениях «в неделю / в день / в час» используется неопределённый артикль: three times a week, 60 km an hour.',
  },
  {
    id: 'art-id-9',
    category: 'idioms_time',
    sentenceBefore: 'Sorry, I cannot talk right now — I am in ',
    sentenceAfter: ' hurry!',
    answer: 'a',
    ruleTagRu: 'Устойчивое in a hurry',
    explanationRu:
      'Выражение «спешить» всегда идёт с артиклем a: «be in a hurry».',
  },
  {
    id: 'art-id-10',
    category: 'idioms_time',
    sentenceBefore: 'What ',
    sentenceAfter: ' lovely day for a picnic!',
    answer: 'a',
    ruleTagRu: 'Восклицание What a ...',
    explanationRu:
      'В восклицаниях «What + исчисляемое в ед. числе» артикль a/an обязателен: «What a lovely day!», «What a pity!».',
  },
  {
    id: 'art-id-11',
    category: 'idioms_time',
    sentenceBefore: 'I am going to visit my grandparents ',
    sentenceAfter: ' next weekend.',
    answer: 'none',
    ruleTagRu: 'next / last + время → ∅',
    explanationRu:
      'Перед словами времени с next / last (next week, last month, next Friday) артикль не ставится.',
  },
  {
    id: 'art-id-12',
    category: 'idioms_time',
    sentenceBefore: 'She prefers going to work on ',
    sentenceAfter: ' foot because it clears her head.',
    answer: 'none',
    ruleTagRu: 'Устойчивое on foot → ∅',
    explanationRu:
      '«Пешком» — всегда «on foot» без артикля.',
  },
  {
    id: 'art-id-13',
    category: 'idioms_time',
    sentenceBefore: 'As ',
    sentenceAfter: ' result of the heavy rain, the concert was moved indoors.',
    answer: 'a',
    ruleTagRu: 'Устойчивое as a result',
    explanationRu:
      'Вводная связка «в результате» всегда пишется с артиклем a: «as a result».',
  },
  {
    id: 'art-id-14',
    category: 'idioms_time',
    sentenceBefore: 'I met him completely by ',
    sentenceAfter: ' chance at the airport.',
    answer: 'none',
    ruleTagRu: 'Устойчивое by chance → ∅',
    explanationRu:
      'Устойчивые связки «by chance» (случайно) и «by mistake» (по ошибке) идут без артикля.',
  },
  {
    id: 'art-id-15',
    category: 'idioms_time',
    sentenceBefore: 'Do not worry, we arrived just in ',
    sentenceAfter: ' time for the opening scene.',
    answer: 'none',
    ruleTagRu: 'Устойчивое in time / on time → ∅',
    explanationRu:
      'Выражения «in time» (успеть вовремя) и «on time» (строго по расписанию) употребляются без артикля.',
  },
  {
    id: 'art-id-16',
    category: 'idioms_time',
    sentenceBefore: 'Can you speak ',
    sentenceAfter: ' Spanish?',
    answer: 'none',
    ruleTagRu: 'Языки → ∅',
    explanationRu:
      'Названия языков (Spanish, English, Japanese) без слова language всегда идут без артикля.',
  },
  {
    id: 'art-id-17',
    category: 'idioms_time',
    sentenceBefore: 'What do you usually have for ',
    sentenceAfter: ' breakfast?',
    answer: 'none',
    ruleTagRu: 'Приёмы пищи → ∅',
    explanationRu:
      'Названия приёмов пищи без прилагательных (for breakfast, after lunch, before dinner) идут без артикля.',
  },
  {
    id: 'art-id-18',
    category: 'idioms_time',
    sentenceBefore: 'We have a small terrace, so we often sit outside in ',
    sentenceAfter: ' evening.',
    answer: 'the',
    ruleTagRu: 'Часть суток → the',
    explanationRu:
      'С предлогом in всегда используется «in the evening».',
  },
  {
    id: 'art-id-19',
    category: 'idioms_time',
    sentenceBefore: 'Honestly, I have ',
    sentenceAfter: ' terrible headache after staring at spreadsheets all day.',
    answer: 'a',
    ruleTagRu: 'Болезни-исключения → a',
    explanationRu:
      'Запомни исключение: хотя многие болезни идут без артикля, «headache», «cold», «fever», «cough» требуют a: «have a headache», «catch a cold».',
  },
  {
    id: 'art-id-20',
    category: 'idioms_time',
    sentenceBefore: 'At ',
    sentenceAfter: ' end of the day, what matters most is that you enjoy the process.',
    answer: 'the',
    ruleTagRu: 'Устойчивое at the end',
    explanationRu:
      'Конструкция «at the end of ...» (в конце чего-то / в конечном счёте) всегда идёт с the.',
  },
];
