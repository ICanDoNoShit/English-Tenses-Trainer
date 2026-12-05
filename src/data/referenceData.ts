export type Polarity = 'pos' | 'neg' | 'q';

export interface TenseCell {
  id: string;
  time: 'Past' | 'Present' | 'Future';
  aspect: 'Simple' | 'Continuous' | 'Perfect' | 'Perfect Continuous';
  meaningRu: string;
  markers: string;
  forms: Record<Polarity, { formula: string; example: string; translationRu: string }>;
  commonTrapRu: string;
}

export const TENSE_MATRIX: TenseCell[] = [
  // PAST
  {
    id: 'past_simple',
    time: 'Past',
    aspect: 'Simple',
    meaningRu: 'Завершённый факт в закрытом прошлом.',
    markers: 'yesterday, ago, last week, in 2022, when',
    forms: {
      pos: { formula: 'V2 / Ved', example: 'I beat that boss yesterday.', translationRu: 'Я прошёл того босса вчера.' },
      neg: { formula: 'didn’t + V', example: 'I didn’t watch the stream.', translationRu: 'Я не смотрел стрим.' },
      q: { formula: 'Did + S + V?', example: 'Did you finish the episode?', translationRu: 'Ты досмотрел серию?' },
    },
    commonTrapRu: 'Не используй, если важно не «когда», а результат прямо сейчас (тогда Present Perfect).',
  },
  {
    id: 'past_continuous',
    time: 'Past',
    aspect: 'Continuous',
    meaningRu: 'Фоновый процесс в момент прошлого.',
    markers: 'while, at 9 PM yesterday, when (прерывание)',
    forms: {
      pos: { formula: 'was/were + V-ing', example: 'I was grinding XP when the power went out.', translationRu: 'Я фармил опыт, когда вырубился свет.' },
      neg: { formula: 'wasn’t/weren’t + V-ing', example: 'She wasn’t listening at all.', translationRu: 'Она вообще не слушала.' },
      q: { formula: 'Was/Were + S + V-ing?', example: 'Were you sleeping when I called?', translationRu: 'Ты спал, когда я позвонил?' },
    },
    commonTrapRu: 'Последовательные действия идут через Past Simple, а не Continuous.',
  },
  {
    id: 'past_perfect',
    time: 'Past',
    aspect: 'Perfect',
    meaningRu: 'Предпрошедшее: случилось ДО другого прошлого события.',
    markers: 'by the time, before, already, after',
    forms: {
      pos: { formula: 'had + V3', example: 'When I joined, the match had already started.', translationRu: 'Когда я зашёл, матч уже начался.' },
      neg: { formula: 'hadn’t + V3', example: 'I hadn’t seen spoilers before reading.', translationRu: 'Я не видел спойлеров до прочтения.' },
      q: { formula: 'Had + S + V3?', example: 'Had he saved the file before it crashed?', translationRu: 'Он сохранил файл до вылета?' },
    },
    commonTrapRu: 'Если порядок ясен из «before/after», носители часто упрощают до Past Simple.',
  },
  {
    id: 'past_perfect_continuous',
    time: 'Past',
    aspect: 'Perfect Continuous',
    meaningRu: 'Длительный процесс до точки в прошлом.',
    markers: 'for 2 hours before..., all day until...',
    forms: {
      pos: { formula: 'had been + V-ing', example: 'I’d been debugging for an hour before I spotted the typo.', translationRu: 'Я отлаживал код час, пока не заметил опечатку.' },
      neg: { formula: 'hadn’t been + V-ing', example: 'They hadn’t been training long.', translationRu: 'Они тренировались недолго.' },
      q: { formula: 'Had + S + been + V-ing?', example: 'How long had you been waiting?', translationRu: 'Как долго ты ждал (до того момента)?' },
    },
    commonTrapRu: 'Для глаголов состояния (know, own) используется Past Perfect, а не Continuous.',
  },
  // PRESENT
  {
    id: 'present_simple',
    time: 'Present',
    aspect: 'Simple',
    meaningRu: 'Привычки, факты, расписания, постоянные состояния.',
    markers: 'usually, often, every day, always (нейтрально)',
    forms: {
      pos: { formula: 'V / V-s', example: 'He uploads new videos every Friday.', translationRu: 'Он выкладывает видео каждую пятницу.' },
      neg: { formula: 'don’t/doesn’t + V', example: 'This dialogue doesn’t make sense.', translationRu: 'Этот диалог не имеет смысла.' },
      q: { formula: 'Do/Does + S + V?', example: 'Do you read manga in English?', translationRu: 'Ты читаешь мангу на английском?' },
    },
    commonTrapRu: 'Не забывай окончание -s и не ставь «I am agree» — agree это глагол (I agree).',
  },
  {
    id: 'present_continuous',
    time: 'Present',
    aspect: 'Continuous',
    meaningRu: 'Прямо сейчас, временно в этот период, планы-договорённости.',
    markers: 'now, right now, these days, tonight (план)',
    forms: {
      pos: { formula: 'am/is/are + V-ing', example: 'I’m reading a huge fanfic this week.', translationRu: 'На этой неделе я читаю огромный фанфик.' },
      neg: { formula: 'am/is/are not + V-ing', example: 'My mic isn’t working properly.', translationRu: 'Мой микрофон сейчас нормально не работает.' },
      q: { formula: 'Am/Is/Are + S + V-ing?', example: 'Are you playing tonight?', translationRu: 'Ты играешь сегодня вечером?' },
    },
    commonTrapRu: 'Глаголы состояния (know, want, believe) обычно не ставятся в Continuous.',
  },
  {
    id: 'present_perfect',
    time: 'Present',
    aspect: 'Perfect',
    meaningRu: 'Результат важен сейчас; опыт в жизни; период ещё не закрыт.',
    markers: 'already, yet, just, ever, never, today, this week',
    forms: {
      pos: { formula: 'have/has + V3', example: 'I’ve lost my save file!', translationRu: 'Я потерял сохранение (и сейчас его нет)!' },
      neg: { formula: 'haven’t/hasn’t + V3', example: 'I haven’t seen the finale yet.', translationRu: 'Я ещё не видел финал.' },
      q: { formula: 'Have/Has + S + V3?', example: 'Have you ever tried Elden Ring?', translationRu: 'Ты когда-нибудь пробовал Elden Ring?' },
    },
    commonTrapRu: 'Нельзя ставить с закрытым временем прошлого: «I have seen it yesterday» — ошибка.',
  },
  {
    id: 'present_perfect_continuous',
    time: 'Present',
    aspect: 'Perfect Continuous',
    meaningRu: 'Процесс начался в прошлом и длится до сих пор (или видны следы).',
    markers: 'for (2 hours), since (2021), how long, lately',
    forms: {
      pos: { formula: 'have/has been + V-ing', example: 'I’ve been learning English for years.', translationRu: 'Я учу английский уже много лет.' },
      neg: { formula: 'haven’t/hasn’t been + V-ing', example: 'I haven’t been sleeping well lately.', translationRu: 'В последнее время я плохо сплю.' },
      q: { formula: 'Have/Has + S + been + V-ing?', example: 'How long have you been waiting?', translationRu: 'Сколько ты уже ждёшь?' },
    },
    commonTrapRu: 'Не путай since (точка старта: since Monday) и for (отрезок: for 3 days).',
  },
  // FUTURE
  {
    id: 'future_simple',
    time: 'Future',
    aspect: 'Simple',
    meaningRu: 'Спонтанное решение, обещание, прогноз без явных признаков.',
    markers: 'I think, probably, I promise, right now (решение)',
    forms: {
      pos: { formula: 'will + V', example: 'Hold on, I’ll send you the link.', translationRu: 'Подожди, я сейчас скину ссылку.' },
      neg: { formula: 'won’t + V', example: 'I won’t spoil the ending, promise.', translationRu: 'Я не буду спойлерить концовку, обещаю.' },
      q: { formula: 'Will + S + V?', example: 'Will this update break my mods?', translationRu: 'Это обновление сломает мои моды?' },
    },
    commonTrapRu: 'После if, when, until, as soon as в значении будущего will НЕ ставится!',
  },
  {
    id: 'future_continuous',
    time: 'Future',
    aspect: 'Continuous',
    meaningRu: 'Процесс в конкретный момент будущего или естественный ход вещей.',
    markers: 'this time tomorrow, at 8 PM tonight',
    forms: {
      pos: { formula: 'will be + V-ing', example: 'At 10 PM I’ll be watching the tournament.', translationRu: 'В 10 вечера я буду смотреть турнир.' },
      neg: { formula: 'won’t be + V-ing', example: 'I won’t be using the PC tomorrow.', translationRu: 'Завтра я не буду пользоваться ПК.' },
      q: { formula: 'Will + S + be + V-ing?', example: 'Will you be streaming tonight?', translationRu: 'Ты будешь стримить сегодня вечером?' },
    },
    commonTrapRu: 'Если речь про твёрдое намерение, а не процесс в момент X — лучше going to / Pres. Cont.',
  },
  {
    id: 'future_perfect',
    time: 'Future',
    aspect: 'Perfect',
    meaningRu: 'Уже будет закончено к определённому дедлайну в будущем.',
    markers: 'by Friday, by the end of the month, before',
    forms: {
      pos: { formula: 'will have + V3', example: 'By Sunday, I’ll have finished the whole season.', translationRu: 'К воскресенью я уже досмотрю весь сезон.' },
      neg: { formula: 'won’t have + V3', example: 'They won’t have fixed the bug by tonight.', translationRu: 'Они не успеют починить баг к вечеру.' },
      q: { formula: 'Will + S + have + V3?', example: 'Will you have read it before Monday?', translationRu: 'Ты успеешь прочитать до понедельника?' },
    },
    commonTrapRu: 'Ключевой триггер — предлог by («к какому-то моменту»).',
  },
  {
    id: 'future_perfect_continuous',
    time: 'Future',
    aspect: 'Perfect Continuous',
    meaningRu: 'Стаж/длительность процесса к конкретной точке в будущем.',
    markers: 'by next year ... for 5 years',
    forms: {
      pos: { formula: 'will have been + V-ing', example: 'By June, I’ll have been coding for two years.', translationRu: 'К июню будет уже 2 года, как я пишу код.' },
      neg: { formula: 'won’t have been + V-ing', example: 'She won’t have been working there long.', translationRu: 'Она проработает там недолго к тому моменту.' },
      q: { formula: 'Will + S + have been + V-ing?', example: 'How long will you have been living here by 2027?', translationRu: 'Сколько уже будет, как ты здесь живёшь к 2027?' },
    },
    commonTrapRu: 'Редкое время, нужно в основном когда подчёркиваем и дедлайн (by), и стаж (for).',
  },
];

export interface ConfusionPair {
  id: string;
  title: string;
  leftLabel: string;
  leftExample: string;
  leftMeaningRu: string;
  rightLabel: string;
  rightExample: string;
  rightMeaningRu: string;
  ruleOfThumbRu: string;
}

export const CONFUSION_PAIRS: ConfusionPair[] = [
  {
    id: 'ps_vs_pp',
    title: 'Past Simple vs Present Perfect',
    leftLabel: 'Past Simple',
    leftExample: 'I lost my keys yesterday (and maybe I already found them).',
    leftMeaningRu: 'Закрытый факт из прошлого; связи с «сейчас» нет или она не важна.',
    rightLabel: 'Present Perfect',
    rightExample: 'I’ve lost my keys — I can’t get inside!',
    rightMeaningRu: 'Произошло раньше, но проблема/результат прямо сейчас перед глазами.',
    ruleOfThumbRu: 'Если указано закрытое время (yesterday, 5 mins ago, in 2020) → всегда Past Simple. Если важен результат сейчас → Present Perfect.',
  },
  {
    id: 'pres_s_vs_c',
    title: 'Present Simple vs Present Continuous',
    leftLabel: 'Present Simple',
    leftExample: 'He’s quiet today; normally he talks a lot.',
    leftMeaningRu: 'Постоянная черта, привычка или расписание.',
    rightLabel: 'Present Continuous',
    rightExample: 'You’re being super stubborn right now.',
    rightMeaningRu: 'Временное поведение, процесс сейчас или раздражение (always + -ing).',
    ruleOfThumbRu: 'Постоянно / вообще → Simple. Временно / именно сейчас → Continuous.',
  },
  {
    id: 'past_s_vs_c',
    title: 'Past Simple vs Past Continuous',
    leftLabel: 'Past Simple',
    leftExample: 'When the boss spawned, I healed.',
    leftMeaningRu: 'Одно за другим: сначала появился босс, потом я полечился.',
    rightLabel: 'Past Continuous',
    rightExample: 'When the boss spawned, I was healing.',
    rightMeaningRu: 'Я был в процессе лечения в момент, когда он появился (фон + прерывание).',
    ruleOfThumbRu: 'Длинная декорация/фон → was doing; короткое событие → did.',
  },
  {
    id: 'past_s_vs_p',
    title: 'Past Simple vs Past Perfect',
    leftLabel: 'Past Simple',
    leftExample: 'When I opened the stream, it started.',
    leftMeaningRu: 'Я открыл стрим, и после этого он начался.',
    rightLabel: 'Past Perfect',
    rightExample: 'When I opened the stream, it had already started.',
    rightMeaningRu: 'Он начался ДО того, как я открыл (обратная хронология).',
    ruleOfThumbRu: 'Когда нужно показать «шаг назад» от основного рассказа в прошлом → had + V3.',
  },
  {
    id: 'future_forms',
    title: 'Will vs Going to vs Present Continuous',
    leftLabel: 'Will (спонтанно)',
    leftExample: 'Oh, it’s raining? I’ll grab an umbrella.',
    leftMeaningRu: 'Решение родилось прямо в секунду речи (или обещание/прогноз).',
    rightLabel: 'Going to / Pres. Continuous (план)',
    rightExample: 'I’m going to buy a new GPU. / We’re meeting at 7.',
    rightMeaningRu: 'Going to = намерение заранее; Pres. Continuous = твёрдая договорённость/бронь.',
    ruleOfThumbRu: 'Решил только что → will. Хотел заранее → going to. Есть дата/договор с людьми → am/is/are + -ing.',
  },
  {
    id: 'cond_1_vs_2',
    title: '1st vs 2nd vs 3rd Conditional',
    leftLabel: '1st (реально) vs 2nd (воображаемо)',
    leftExample: '1st: If I have time, I’ll join. / 2nd: If I had time, I’d join.',
    leftMeaningRu: '1st = шанс реальный; 2nd = сейчас времени нет, просто фантазирую.',
    rightLabel: '3rd (нереальное прошлое)',
    rightExample: 'If I’d had time yesterday, I would have joined.',
    rightMeaningRu: 'Поезд уже ушёл, сожаление о прошлом.',
    ruleOfThumbRu: 'Никогда не ставь will/would в половину с if!',
  },
];

export interface ConditionalRef {
  name: string;
  reality: string;
  formula: string;
  example: string;
  translationRu: string;
  notesRu: string;
}

export const CONDITIONALS_REF: ConditionalRef[] = [
  {
    name: 'Zero Conditional',
    reality: '100% факт / правило',
    formula: 'If + Present Simple, Present Simple',
    example: 'If you press Alt+F4, the app closes.',
    translationRu: 'Если нажать Alt+F4, приложение закрывается.',
    notesRu: 'if здесь по смыслу равен when / whenever.',
  },
  {
    name: 'First Conditional',
    reality: 'Реальное будущее',
    formula: 'If + Present Simple, will / can / imperative',
    example: 'If they drop a patch tonight, I’ll test it right away.',
    translationRu: 'Если они выпустят патч сегодня вечером, я сразу его проверю.',
    notesRu: 'После if, unless, as soon as, in case, provided that → Present Simple, не will.',
  },
  {
    name: 'Second Conditional',
    reality: 'Нереальное настоящее / маловероятное будущее',
    formula: 'If + Past Simple (were), would / could + V',
    example: 'If I lived in Tokyo, I’d go to arcades every weekend.',
    translationRu: 'Если бы я жил в Токио, я бы ходил в аркады каждые выходные.',
    notesRu: 'Для всех лиц естественно звучит If I were / If he were (в разговорной речи встречается и was). Инверсия B2: Were I you...',
  },
  {
    name: 'Third Conditional',
    reality: 'Нереальное прошлое (сожаление)',
    formula: 'If + had V3, would / could have + V3',
    example: 'If I hadn’t skipped the tutorial, I wouldn’t have died there.',
    translationRu: 'Если бы я не пропустил обучение, я бы там не погиб.',
    notesRu: 'Инверсия B2: Had I known earlier, I would have stayed.',
  },
  {
    name: 'Mixed Conditional',
    reality: 'Прошлое → Сейчас (или Настоящее → Прошлое)',
    formula: 'If + had V3, would + V (now)',
    example: 'If I had started learning earlier, I’d speak fluently now.',
    translationRu: 'Если бы я начал учить раньше (тогда), я бы сейчас говорил свободно.',
    notesRu: 'Самый частый микс — когда прошлое решение до сих пор влияет на настоящее.',
  },
  {
    name: 'I wish / If only',
    reality: 'Сожаления и раздражение',
    formula: 'wish + Past Simple (сейчас) | Past Perfect (прошлое) | would V (раздражение)',
    example: 'I wish I knew Japanese. / I wish I hadn’t stayed up so late.',
    translationRu: 'Жаль, что я не знаю японский. / Зря я вчера так поздно лёг.',
    notesRu: 'wish + would используется для чужих действий, которые бесят: I wish it would stop raining!',
  },
];

export interface StativeVerbTrap {
  verb: string;
  stativeMeaning: string;
  stativeExample: string;
  actionMeaning: string;
  actionExample: string;
}

export const STATIVE_TRAPS: StativeVerbTrap[] = [
  {
    verb: 'think',
    stativeMeaning: 'мнение («считаю, полагаю»)',
    stativeExample: 'I think this ending makes sense.',
    actionMeaning: 'процесс обдумывания («размышляю»)',
    actionExample: 'I’m thinking about moving to another city.',
  },
  {
    verb: 'have',
    stativeMeaning: 'владение («иметь»)',
    stativeExample: 'I have a decent mic now.',
    actionMeaning: 'устойчивое действие (обедать, принимать душ, тусить)',
    actionExample: 'We’re having dinner / having a great time.',
  },
  {
    verb: 'see',
    stativeMeaning: 'зрение или понимание («вижу / понимаю»)',
    stativeExample: 'Oh, I see what you mean.',
    actionMeaning: 'встречаться («вижусь с кем-то»)',
    actionExample: 'I’m seeing my friend after work.',
  },
  {
    verb: 'be',
    stativeMeaning: 'постоянное качество',
    stativeExample: 'He is a calm guy.',
    actionMeaning: 'временное поведение прямо сейчас',
    actionExample: 'He’s being weirdly quiet today.',
  },
  {
    verb: 'look / feel / taste / smell',
    stativeMeaning: 'впечатление/свойство («выглядит, на вкус»)',
    stativeExample: 'That ramen smells amazing.',
    actionMeaning: 'целенаправленное действие («нюхаю, пробую, смотрю»)',
    actionExample: 'I’m tasting the soup to see if it needs salt.',
  },
];
