export interface TheoryScenario {
  scenarioRu: string;
  exampleEn: string;
  translationRu: string;
}

export interface TheoryMistake {
  wrongEn: string;
  rightEn: string;
  whyRu: string;
}

export interface TopicTheory {
  id: string;
  title: string;
  taglineRu: string;
  coreIdeaRu: string;
  formulas: {
    pos: string;
    neg: string;
    q: string;
    spokenNote?: string;
  };
  whenToUse: TheoryScenario[];
  mistakes: TheoryMistake[];
  markersRu: string;
}

export const SYSTEM_OVERVIEW = {
  title: 'Как устроена система времён (3×4 за 2 минуты)',
  introRu:
    'В русском языке всего 3 времени, и разницу между «делал» и «сделал» мы передаём приставками и контекстом. В английском эту работу выполняют 4 аспекта, которые умножаются на 3 временные зоны (Past / Present / Future):',
  aspects: [
    {
      name: 'Simple (Факт / Рутина)',
      meaningRu:
        'Просто констатация факта, привычка или последовательность событий. Нас не волнует «процесс» или «связь с другим моментом» — просто действие как точка или регулярность.',
      example: 'I play / I played / I’ll play.',
    },
    {
      name: 'Continuous (Процесс в кадре)',
      meaningRu:
        'Будто нажали на паузу в середине действия: в конкретный момент ты находишься внутри процесса (или ситуация временная). Не бывает без be + V-ing.',
      example: 'I’m playing / I was playing / I’ll be playing.',
    },
    {
      name: 'Perfect (Результат / «До момента X»)',
      meaningRu:
        'Всегда мост к какой-то точке отсчёта! Present Perfect — результат важен прямо сейчас; Past Perfect — случилось ещё ДО другого прошлого; Future Perfect — будет готово к дедлайну.',
      example: 'I’ve played / I had played / I’ll have played.',
    },
    {
      name: 'Perfect Continuous (Стаж / Длительность до точки X)',
      meaningRu:
        'То же самое, что Perfect, но фокус на том, КАК ДОЛГО тянулся процесс до момента X (или почему сейчас видны его свежие следы).',
      example: 'I’ve been playing for 2 hours.',
    },
  ],
};

export const TOPIC_THEORY: Record<string, TopicTheory> = {
  present_simple: {
    id: 'present_simple',
    title: 'Present Simple',
    taglineRu: 'База: привычки, факты, расписания и всё постоянное',
    coreIdeaRu:
      'Present Simple описывает мир в целом: что происходит регулярно, что является фактом, что ты любишь/знаешь/считаешь, и что идёт по расписанию (стримы, поезда, релизы). Это «дефолтное» время для описания рутины и постоянных свойств.',
    formulas: {
      pos: 'I/You/We/They + V1  |  He/She/It + V1-s/-es',
      neg: 'don’t / doesn’t + V1',
      q: 'Do / Does + S + V1?',
      spokenNote: 'В вопросах и отрицаниях окончание -s убегает в does/doesn’t, сам глагол остаётся голым (Does he play?, не Does he plays?).',
    },
    whenToUse: [
      {
        scenarioRu: 'Привычки и регулярные действия',
        exampleEn: 'I usually watch YouTube while eating dinner.',
        translationRu: 'Я обычно смотрю YouTube, пока ужинаю.',
      },
      {
        scenarioRu: 'Постоянные факты и глаголы состояния (мнения, чувства)',
        exampleEn: 'This soundtrack hits way harder than I expected.',
        translationRu: 'Этот саундтрек цепляет куда сильнее, чем я ожидал.',
      },
      {
        scenarioRu: 'Расписания и графики (даже про ближайшее будущее)',
        exampleEn: 'The tournament starts at 8 PM sharp.',
        translationRu: 'Турнир начинается ровно в 8 вечера.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I am agree with your take.',
        rightEn: 'I agree with your take.',
        whyRu: 'Agree — обычный глагол, а не прилагательное. «am» здесь лишнее.',
      },
      {
        wrongEn: 'She don’t care about spoilers.',
        rightEn: 'She doesn’t care about spoilers.',
        whyRu: 'С he/she/it всегда нужно doesn’t, а не don’t.',
      },
    ],
    markersRu: 'usually, always, often, rarely, every day, on Fridays, never.',
  },

  present_continuous: {
    id: 'present_continuous',
    title: 'Present Continuous',
    taglineRu: 'То, что происходит прямо сейчас или временно в этот период',
    coreIdeaRu:
      'Если Simple — это «вообще», то Continuous — это «временно / в процессе прямо сейчас». Носители часто используют его не только для «прямо в эту секунду», но и для периода («на этой неделе я читаю новый цикл») и даже для жалоб на чьи-то бесячие привычки с always.',
    formulas: {
      pos: 'am / is / are + V-ing',
      neg: '’m not / isn’t / aren’t + V-ing',
      q: 'Am / Is / Are + S + V-ing?',
      spokenNote: 'В разговорной речи всегда стягивается: I’m, you’re, he’s, they’re. Без am/is/are говорить нельзя («I working» — грубая ошибка).',
    },
    whenToUse: [
      {
        scenarioRu: 'Действие прямо в момент речи',
        exampleEn: 'Hold on, I’m trying to fix my mic.',
        translationRu: 'Подожди, я пытаюсь починить микрофон.',
      },
      {
        scenarioRu: 'Временная ситуация («сейчас в моей жизни», не обязательно в эту секунду)',
        exampleEn: 'I’m rewatching Attack on Titan this month.',
        translationRu: 'В этом месяце я пересматриваю «Атаку титанов».',
      },
      {
        scenarioRu: 'Раздражение от чужой повторяющейся привычки (с always / constantly)',
        exampleEn: 'He’s always spoiling the best scenes!',
        translationRu: 'Он вечно спойлерит лучшие сцены!',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I’m knowing how to solve this.',
        rightEn: 'I know how to solve this.',
        whyRu: 'know — глагол состояния (stative verb), он не бывает в Continuous.',
      },
      {
        wrongEn: 'Why you looking at me?',
        rightEn: 'Why are you looking at me?',
        whyRu: 'Нельзя пропускать вспомогательный глагол are (даже если в русском его нет).',
      },
    ],
    markersRu: 'now, right now, at the moment, these days, this week, currently.',
  },

  present_perfect: {
    id: 'present_perfect',
    title: 'Present Perfect',
    taglineRu: 'Прошлое действие, чей результат или опыт важен прямо сейчас',
    coreIdeaRu:
      'Главный секрет для русскоязычных: Present Perfect — это НАСТОЯЩЕЕ время, а не прошедшее. Ты смотришь в прошлое, но говоришь о состоянии на текущую секунду («Я уже прошёл игру — значит могу обсуждать финал», «Я потерял ключи — и сейчас стою под дверью»). Как только называешь точное закрытое время (yesterday, in 2021) — дверь в настоящее захлопывается, нужен Past Simple.',
    formulas: {
      pos: 'have / has + V3 (Ved)',
      neg: 'haven’t / hasn’t + V3',
      q: 'Have / Has + S + V3?',
      spokenNote: 'I’ve, you’ve, he’s (= he has), we’ve. В вопросах про опыт: Have you ever + V3?',
    },
    whenToUse: [
      {
        scenarioRu: 'Результат важен прямо сейчас (без уточнения, когда именно случилось)',
        exampleEn: 'They’ve nerfed my favorite character again.',
        translationRu: 'Они снова понерфили моего любимого персонажа (и вот сейчас он слабый).',
      },
      {
        scenarioRu: 'Жизненный опыт («когда-либо / ни разу»)',
        exampleEn: 'Have you ever read fanfiction in English?',
        translationRu: 'Ты когда-нибудь читал фанфики на английском?',
      },
      {
        scenarioRu: 'Период времени ещё не закончился (today, this week, so far)',
        exampleEn: 'I’ve had three coffees today already.',
        translationRu: 'Я сегодня уже выпил три кофе (день ещё не закончился).',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I’ve finished that chapter yesterday.',
        rightEn: 'I finished that chapter yesterday.',
        whyRu: 'Есть закрытый маркер прошлого «yesterday» — с ним Present Perfect запрещён, только Past Simple.',
      },
      {
        wrongEn: 'I know him since 2020.',
        rightEn: 'I’ve known him since 2020.',
        whyRu: 'В русском «я знаю его с 2020» — настоящее, но в английском связь прошлого с настоящим (since) требует Present Perfect.',
      },
    ],
    markersRu: 'already, yet (в - и ?), just, ever, never, recently, so far, since, for.',
  },

  present_perfect_continuous: {
    id: 'present_perfect_continuous',
    title: 'Present Perfect Continuous',
    taglineRu: 'Начал в прошлом и всё ещё в процессе (фокус на «как долго»)',
    coreIdeaRu:
      'Если Present Perfect — это галочка «сделано!», то Present Perfect Continuous — это секундомер «уже 3 часа делаю и до сих пор не закончил» (или только что остановился и видны следы, например уставшие глаза). Для глаголов состояния (know, have, be) вместо него берётся обычный Present Perfect.',
    formulas: {
      pos: 'have / has been + V-ing',
      neg: 'haven’t / hasn’t been + V-ing',
      q: 'Have / Has + S + been + V-ing?',
      spokenNote: 'Типичный вопрос: How long have you been + V-ing?',
    },
    whenToUse: [
      {
        scenarioRu: 'Процесс начался в прошлом и продолжается прямо сейчас',
        exampleEn: 'I’ve been learning English passively for years; now I’m practicing writing.',
        translationRu: 'Я пассивно учу английский уже много лет, а теперь тренирую письмо.',
      },
      {
        scenarioRu: 'Видимые следы недавнего длительного процесса',
        exampleEn: 'My eyes hurt because I’ve been staring at subtitles all night.',
        translationRu: 'У меня болят глаза, потому что я всю ночь пялился в субтитры.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I am waiting here for two hours.',
        rightEn: 'I’ve been waiting here for two hours.',
        whyRu: 'Present Continuous — только «сейчас». Как только добавляется «уже 2 часа» (for/since), нужен Perfect Continuous.',
      },
      {
        wrongEn: 'I’ve been playing this game since three months.',
        rightEn: 'I’ve been playing this game for three months.',
        whyRu: 'since + точка старта (since May, since 2022), for + длительность (for 3 months, for 2 hours).',
      },
    ],
    markersRu: 'for (отрезок), since (точка старта), how long, all day, lately.',
  },

  past_simple: {
    id: 'past_simple',
    title: 'Past Simple',
    taglineRu: 'Закрытое прошлое: факт, который остался там',
    coreIdeaRu:
      'Простое прошедшее время: действие произошло и закончилось в прошлом, и либо названо «когда», либо мы и так понимаем по контексту, что это закрытая история. Также используется для цепочки событий («зашёл, увидел, вышел»).',
    formulas: {
      pos: 'V2 (неправильные) / Ved',
      neg: 'didn’t + V1',
      q: 'Did + S + V1?',
      spokenNote: 'В отрицаниях и вопросах глагол возвращается в первую форму: Did you see? (не Did you saw?).',
    },
    whenToUse: [
      {
        scenarioRu: 'Событие в конкретный завершённый момент прошлого',
        exampleEn: 'They dropped the trailer two days ago.',
        translationRu: 'Они выкатили трейлер два дня назад.',
      },
      {
        scenarioRu: 'Цепочка последовательных действий в рассказе',
        exampleEn: 'I opened Discord, checked the chat, and muted the server.',
        translationRu: 'Я открыл Discord, глянул чат и замьютил сервер.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I didn’t went to sleep early.',
        rightEn: 'I didn’t go to sleep early.',
        whyRu: 'Прошедшее время уже взял на себя didn’t, второй раз менять глагол на V2 нельзя.',
      },
    ],
    markersRu: 'yesterday, ... ago, last week/year, in 2023, when I was a kid.',
  },

  past_continuous: {
    id: 'past_continuous',
    title: 'Past Continuous',
    taglineRu: 'Фон в прошлом: «я делал это, когда случилось то»',
    coreIdeaRu:
      'Представь сцену из фильма: на заднем фоне шёл дождь, я ехал на поезде, и вдруг позвонил друг. Вот фон и процесс в конкретный момент прошлого — это Past Continuous (was/were + V-ing), а внезапное короткое событие — Past Simple.',
    formulas: {
      pos: 'was / were + V-ing',
      neg: 'wasn’t / weren’t + V-ing',
      q: 'Was / Were + S + V-ing?',
    },
    whenToUse: [
      {
        scenarioRu: 'Длительный фон, который прерывается коротким событием',
        exampleEn: 'I was rendering a video when my PC blue-screened.',
        translationRu: 'Я рендерил видео, когда мой ПК ушёл в синий экран.',
      },
      {
        scenarioRu: 'Точный момент в прошлом («стоп-кадр» по времени)',
        exampleEn: 'At midnight yesterday, I was still reading that chapter.',
        translationRu: 'Вчера в полночь я всё ещё читал ту главу.',
      },
      {
        scenarioRu: 'Два параллельных процесса одновременно (while)',
        exampleEn: 'While I was grinding quests, my friend was streaming in Discord.',
        translationRu: 'Пока я фармил квесты, друг стримил в Дискорде.',
      },
      {
        scenarioRu: 'Раздражающая привычка в прошлом (always / constantly)',
        exampleEn: 'He was constantly pinging the map for no reason.',
        translationRu: 'Он постоянно пинговал на карте без причины (и это бесило).',
      },
    ],
    mistakes: [
      {
        wrongEn: 'While I was watching anime, my friend was knocking on the door.',
        rightEn: 'While I was watching anime, my friend knocked on the door.',
        whyRu: 'Фоновый процесс идёт в Past Continuous (was watching), а внезапное короткое действие, которое его прерывает, — всегда в Past Simple (knocked).',
      },
    ],
    markersRu: 'while, when, at 8 PM yesterday, all evening.',
  },

  past_perfect: {
    id: 'past_perfect',
    title: 'Past Perfect',
    taglineRu: '«Предпрошедшее»: то, что случилось ещё ДО другого момента в прошлом',
    coreIdeaRu:
      'Если весь твой рассказ уже идёт в прошлом (Past Simple), но тебе нужно сделать флешбэк на шаг ещё раньше — используй had + V3. Это сразу снимает путаницу в хронологии («Когда я зашёл в кинозал, фильм уже начался»).',
    formulas: {
      pos: 'had + V3',
      neg: 'hadn’t + V3',
      q: 'Had + S + V3?',
      spokenNote: 'В речи had часто сокращается до ’d: I’d already seen it.',
    },
    whenToUse: [
      {
        scenarioRu: 'Действие завершилось до другой точки в прошлом',
        exampleEn: 'By the time I got to the stream, they had already revealed the winner.',
        translationRu: 'К моменту, когда я зашёл на стрим, они уже объявили победителя.',
      },
      {
        scenarioRu: 'Объяснение причины в прошлом',
        exampleEn: 'I failed the quest because I hadn’t talked to the NPC earlier.',
        translationRu: 'Я провалил квест, потому что раньше не поговорил с тем NPC.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I had finished my homework yesterday.',
        rightEn: 'I finished my homework yesterday.',
        whyRu: 'Past Perfect не используется сам по себе без второго прошлого события (или точки отсчёта в прошлом).',
      },
    ],
    markersRu: 'by the time, before, after, already, never (в прошлом контексте).',
  },

  past_perfect_continuous: {
    id: 'past_perfect_continuous',
    title: 'Past Perfect Continuous',
    taglineRu: 'Как долго длился процесс до момента в прошлом',
    coreIdeaRu:
      'То же самое, что Present Perfect Continuous, но сдвинутое в прошлое: сколько времени тянулось действие, прежде чем произошло что-то ещё в прошлом.',
    formulas: {
      pos: 'had been + V-ing',
      neg: 'hadn’t been + V-ing',
      q: 'Had + S + been + V-ing?',
    },
    whenToUse: [
      {
        scenarioRu: 'Длительность процесса до события в прошлом',
        exampleEn: 'I’d been trying to beat that level for two hours before I realized I was underleveled.',
        translationRu: 'Я два часа пытался пройти этот уровень, прежде чем понял, что у меня слишком низкий левел.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I was working there for 3 years before I quit.',
        rightEn: 'I had been working there for 3 years before I quit.',
        whyRu: 'Когда указан стаж до точки в прошлом (for 3 years + before I quit), нужен Past Perfect Continuous.',
      },
    ],
    markersRu: 'for ... before, all day until, how long ... before.',
  },

  future_simple: {
    id: 'future_simple',
    title: 'Future Simple (will)',
    taglineRu: 'Спонтанные решения прямо сейчас, обещания и мнения о будущем',
    coreIdeaRu:
      'Главная ошибка русскоязычных — пихать will везде, где есть будущее. Носители используют will, когда решение родилось прямо в секунду разговора («Ладно, я сделаю»), для обещаний/просьб и для догадок (I think / probably). Для заранее готовых планов берут going to или Present Continuous!',
    formulas: {
      pos: 'will + V1',
      neg: 'won’t + V1',
      q: 'Will + S + V1?',
      spokenNote: 'I’ll, you’ll, it’ll, won’t.',
    },
    whenToUse: [
      {
        scenarioRu: 'Спонтанное решение в момент речи',
        exampleEn: 'You didn’t get the email? Wait, I’ll resend it now.',
        translationRu: 'Не пришло письмо? Погоди, я сейчас перешлю.',
      },
      {
        scenarioRu: 'Мнения, прогнозы без явных доказательств, обещания',
        exampleEn: 'I think the new season will be way better.',
        translationRu: 'Думаю, новый сезон будет гораздо лучше.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'Call me when you will get home.',
        rightEn: 'Call me when you get home.',
        whyRu: 'В придаточных времени и условия (после when, if, until, as soon as) будущее выражается через Present Simple, без will!',
      },
    ],
    markersRu: 'I think, probably, maybe, I promise, right now (решение).',
  },

  future_going_to: {
    id: 'future_going_to',
    title: 'be going to & Present Continuous (future)',
    taglineRu: 'Заранее принятые планы, очевидные прогнозы и точные договорённости',
    coreIdeaRu:
      'Если ты подумал о чём-то заранее — используй going to («Я собираюсь обновить ПК»). Если уже есть точная договорённость с людьми, билеты или слот в календаре — используй Present Continuous («Мы встречаемся в субботу в 18:00»). Также going to используется, когда результат виден прямо сейчас («Тучи чёрные — сейчас ливанёт»).',
    formulas: {
      pos: 'am/is/are going to + V1  |  am/is/are + V-ing (договорённость)',
      neg: 'isn’t / aren’t going to + V1',
      q: 'Are you going to + V1?',
      spokenNote: 'В устной речи going to почти всегда звучит как gonna (I’m gonna watch it tonight).',
    },
    whenToUse: [
      {
        scenarioRu: 'Заранее обдуманное намерение',
        exampleEn: 'I’m going to start practicing speaking every morning.',
        translationRu: 'Я собираюсь начать тренировать говорение каждое утро.',
      },
      {
        scenarioRu: 'Точная договорённость с другими людьми',
        exampleEn: 'We’re playing co-op tonight at 9.',
        translationRu: 'Мы сегодня в 9 вечера играем в кооп (уже договорились).',
      },
      {
        scenarioRu: 'Предсказание по очевидным признакам прямо сейчас',
        exampleEn: 'Look at that lag — the server is going to crash.',
        translationRu: 'Посмотри на этот лаг — сервер сейчас рухнет.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I’m gonna to buy it.',
        rightEn: 'I’m going to buy it. / I’m gonna buy it.',
        whyRu: 'gonna уже включает в себя «to», второе «to» после него ставить нельзя.',
      },
    ],
    markersRu: 'tonight, this weekend, next week (если план/договорённость).',
  },

  future_continuous: {
    id: 'future_continuous',
    title: 'Future Continuous',
    taglineRu: 'Процесс в конкретный момент будущего (или естественный ход дел)',
    coreIdeaRu:
      'Позволяет перенестись в конкретную минуту будущего («Завтра в 9 вечера я буду в самом разгаре просмотра стрима»). Также звучит очень вежливо в вопросах о чужих планах, когда не хочешь давить.',
    formulas: {
      pos: 'will be + V-ing',
      neg: 'won’t be + V-ing',
      q: 'Will + S + be + V-ing?',
    },
    whenToUse: [
      {
        scenarioRu: 'Процесс в заданный момент будущего',
        exampleEn: 'Don’t call me at 8 — I’ll be watching the finale.',
        translationRu: 'Не звони мне в 8 — я буду смотреть финал.',
      },
      {
        scenarioRu: 'Вежливый нейтральный вопрос о планах',
        exampleEn: 'Will you be using your headphones tonight?',
        translationRu: 'Ты будешь пользоваться наушниками сегодня вечером?',
      },
    ],
    mistakes: [
      {
        wrongEn: 'Tomorrow at 5 I will sleep.',
        rightEn: 'Tomorrow at 5 I’ll be sleeping.',
        whyRu: 'В точный час в будущем действие обычно в процессе → Future Continuous.',
      },
    ],
    markersRu: 'this time tomorrow, at 9 PM tonight, all day tomorrow.',
  },

  future_perfect: {
    id: 'future_perfect',
    title: 'Future Perfect',
    taglineRu: 'Дедлайн в будущем: к моменту X это уже будет сделано',
    coreIdeaRu:
      'Ты мысленно встаёшь в будущую точку (например, «к пятнице») и смотришь назад: задача к этому моменту уже выполнена. Главный сигнал — предлог by («к такому-то времени»).',
    formulas: {
      pos: 'will have + V3',
      neg: 'won’t have + V3',
      q: 'Will + S + have + V3?',
    },
    whenToUse: [
      {
        scenarioRu: 'Завершение дела к конкретному сроку в будущем',
        exampleEn: 'By next month, I’ll have finished all 12 tenses.',
        translationRu: 'К следующему месяцу я уже пройду все 12 времён.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'By 6 PM I will finish this task.',
        rightEn: 'By 6 PM I’ll have finished this task.',
        whyRu: 'С предлогом «by» (к дедлайну) стандартно нужен Future Perfect.',
      },
    ],
    markersRu: 'by Friday, by the end of the year, by the time you arrive.',
  },

  future_perfect_continuous: {
    id: 'future_perfect_continuous',
    title: 'Future Perfect Continuous',
    taglineRu: 'Сколько уже будет длиться процесс к точке в будущем',
    coreIdeaRu:
      'Редкое, но понятное время для «юбилеев» и стажа: «К сентябрю будет уже 3 года, как я живу в этом городе». Работает на связке дедлайна (by) и длительности (for).',
    formulas: {
      pos: 'will have been + V-ing',
      neg: 'won’t have been + V-ing',
      q: 'Will + S + have been + V-ing?',
    },
    whenToUse: [
      {
        scenarioRu: 'Подчёркивание стажа к будущему моменту',
        exampleEn: 'By June, I’ll have been coding in TypeScript for two years.',
        translationRu: 'К июню будет уже два года, как я пишу на TypeScript.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'By 2027 I will have been knowing him for 5 years.',
        rightEn: 'By 2027 I’ll have known him for 5 years.',
        whyRu: 'С глаголами состояния (know) используется Future Perfect, без Continuous.',
      },
    ],
    markersRu: 'by ... for (2 years / 5 hours).',
  },

  cond_zero: {
    id: 'cond_zero',
    title: 'Zero Conditional',
    taglineRu: 'Железные факты и закономерности (если А → всегда Б)',
    coreIdeaRu:
      'Описывает то, что работает всегда без привязки к конкретному будущему случаю: законы природы, механики игр, твои постоянные привычки. Слово if здесь спокойно заменяется на whenever («всякий раз, когда»).',
    formulas: {
      pos: 'If + Present Simple, Present Simple',
      neg: 'If + don’t/doesn’t + V1, don’t/doesn’t + V1',
      q: 'What happens if + Present Simple?',
    },
    whenToUse: [
      {
        scenarioRu: 'Правило, механика или постоянная реакция',
        exampleEn: 'If you forget to save, you lose everything when it crashes.',
        translationRu: 'Если забываешь сохраняться, при вылете теряешь всё.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'If you heat water to 100°C, it will boil.',
        rightEn: 'If you heat water to 100°C, it boils.',
        whyRu: 'Для общего закона природы обе части ставятся в Present Simple.',
      },
    ],
    markersRu: 'if, when, whenever.',
  },

  cond_first: {
    id: 'cond_first',
    title: 'First Conditional',
    taglineRu: 'Реальное условие и его вероятный результат в будущем',
    coreIdeaRu:
      'Ты говоришь про реальную ситуацию, которая вполне может произойти сегодня/завтра. Железное правило: хотя обе части по-русски в будущем («Если пойдёт дождь, я останусь дома»), в английском ПОСЛЕ IF стоит Present Simple — никакого will!',
    formulas: {
      pos: 'If + Present Simple, will / can / might + V1',
      neg: 'If + don’t/doesn’t + V1, won’t + V1  (или Unless + V1...)',
      q: 'What will you do if + Present Simple?',
      spokenNote: 'unless = if not («если не»). Например: Unless they fix it, I’ll refund the game.',
    },
    whenToUse: [
      {
        scenarioRu: 'Реальный план/прогноз при выполнении условия',
        exampleEn: 'If I finish my work early, I’ll join the voice chat.',
        translationRu: 'Если я закончу работу пораньше, зайду в войс.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'If they will release a patch tonight, I’ll play.',
        rightEn: 'If they release a patch tonight, I’ll play.',
        whyRu: 'После if, unless, as soon as, in case в 1st Conditional нельзя ставить will.',
      },
    ],
    markersRu: 'if, unless, as soon as, provided that, in case.',
  },

  cond_second: {
    id: 'cond_second',
    title: 'Second Conditional',
    taglineRu: 'Воображаемое или маловероятное настоящее/будущее («Если бы сейчас...»)',
    coreIdeaRu:
      'Показывает, что ситуация вымышленная или очень маловероятная прямо сейчас. Чтобы подать мозгу сигнал «это фантазия, а не реальность», английский делает шаг назад по времени: в условии ставит Past Simple, а в результате — would + V1.',
    formulas: {
      pos: 'If + Past Simple (were), would / could / might + V1',
      neg: 'If + didn’t + V1 (weren’t), wouldn’t + V1',
      q: 'What would you do if + Past Simple?',
      spokenNote: 'В классическом B2 стандарте с I/he/she используется were: «If I were you, I’d wait». В живой речи также встречается was.',
    },
    whenToUse: [
      {
        scenarioRu: 'Фантазия или гипотеза о настоящем (на самом деле всё иначе)',
        exampleEn: 'If I had more free time, I’d learn Japanese.',
        translationRu: 'Если бы у меня было больше свободного времени, я бы учил японский (но сейчас времени нет).',
      },
      {
        scenarioRu: 'Совет в стиле «На твоём месте...»',
        exampleEn: 'If I were you, I wouldn’t pre-order it.',
        translationRu: 'На твоём месте я бы не делал предзаказ.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'If I would have money, I would buy a new monitor.',
        rightEn: 'If I had money, I would buy a new monitor.',
        whyRu: 'Русское «бы» провоцирует поставить would в обе части, но в части с if всегда просто Past Simple!',
      },
    ],
    markersRu: 'If I were you..., what if + Past Simple.',
  },

  cond_third: {
    id: 'cond_third',
    title: 'Third Conditional',
    taglineRu: 'Нереальное прошлое и сожаления («Если бы тогда...»)',
    coreIdeaRu:
      'Поезд уже ушёл — мы мысленно переигрываем ситуацию из прошлого, которую уже не изменить. В условии — Past Perfect (had + V3), в результате — would have + V3.',
    formulas: {
      pos: 'If + had + V3, would / could / might + have + V3',
      neg: 'If + hadn’t + V3, wouldn’t have + V3',
      q: 'What would you have done if + had + V3?',
      spokenNote: 'В разговорной речи оба глагола часто сокращаются: If I’d known, I’d have stayed (произносится «would’ve»).',
    },
    whenToUse: [
      {
        scenarioRu: 'Сожаление или критика уже случившегося в прошлом',
        exampleEn: 'If I hadn’t skipped the cutscene, I would have understood the plot.',
        translationRu: 'Если бы я тогда не скипнул катсцену, я бы понял сюжет.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'If I would have known earlier, I wouldn’t go there.',
        rightEn: 'If I had known earlier, I wouldn’t have gone there.',
        whyRu: 'В if-части строго had + V3 (без would), а в результате о прошлом — would have + V3.',
      },
    ],
    markersRu: 'yesterday, back then, earlier (прошлый контекст в гипотезе).',
  },

  cond_mixed: {
    id: 'cond_mixed',
    title: 'Mixed Conditionals',
    taglineRu: 'Прошлое решение меняет настоящее (или постоянная черта повлияла на прошлое)',
    coreIdeaRu:
      'В жизни условия не всегда живут в одной эпохе. Самый частый тип микса (3 + 2): ты сделал (или не сделал) что-то В ПРОШЛОМ (had V3), и из-за этого прямо СЕЙЧАС всё вот так (would + V1 + now).',
    formulas: {
      pos: 'Прошлое → Сейчас: If + had V3, would + V1 (now)  |  Сейчас → Прошлое: If + Past Simple, would have + V3',
      neg: 'If + hadn’t V3, wouldn’t + V1 (now)',
      q: 'Where would you be now if you hadn’t...?',
    },
    whenToUse: [
      {
        scenarioRu: 'Прошлое действие влияет на твоё положение прямо сейчас',
        exampleEn: 'If I had gone to bed on time, I wouldn’t be so exhausted right now.',
        translationRu: 'Если бы я вчера лёг вовремя, я бы сейчас не был таким выжатым.',
      },
      {
        scenarioRu: 'Постоянная черта характера повлияла на прошлое событие',
        exampleEn: 'If I weren’t so shy, I would have talked to them at the meetup.',
        translationRu: 'Если бы я вообще не был таким стеснительным, я бы заговорил с ними на встрече.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'If I had slept more last night, I wouldn’t have been tired right now.',
        rightEn: 'If I had slept more last night, I wouldn’t be tired right now.',
        whyRu: 'Раз результат относится к «right now», вторая часть должна быть как во 2-м типе (wouldn’t be), а не в 3-м.',
      },
    ],
    markersRu: 'Связка прошлых маркеров (yesterday, years ago) с right now / today.',
  },

  wish_if_only: {
    id: 'wish_if_only',
    title: 'I wish / If only',
    taglineRu: '«Жаль, что...» — сдвиг времени назад, как в Conditionals',
    coreIdeaRu:
      'Конструкция I wish работает ровно по логике условных наклонений (на шаг назад): хочешь изменить настоящее — бери Past Simple; жалеешь о прошлом — Past Perfect; бесит чья-то привычка или погода — wish + would.',
    formulas: {
      pos: 'wish + Past Simple (сейчас)  |  wish + had V3 (прошлое)  |  wish + would V1 (раздражение)',
      neg: 'wish + didn’t V1 / hadn’t V3 / wouldn’t V1',
      q: 'Do you ever wish you had...?',
      spokenNote: 'If only звучит эмоциональнее, чем I wish («Если бы только...»).',
    },
    whenToUse: [
      {
        scenarioRu: 'Сожаление о текущем положении дел (сейчас)',
        exampleEn: 'I wish I knew how to draw properly.',
        translationRu: 'Жаль, что я не умею нормально рисовать.',
      },
      {
        scenarioRu: 'Сожаление о прошлом',
        exampleEn: 'I wish I hadn’t stayed up till 4 AM.',
        translationRu: 'Зря я вчера сидел до 4 утра.',
      },
      {
        scenarioRu: 'Раздражение от чужих действий (НИКОГДА не про себя: не «I wish I would»)',
        exampleEn: 'I wish my neighbors would stop drilling!',
        translationRu: 'Хоть бы соседи уже перестали сверлить!',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I wish I know more words.',
        rightEn: 'I wish I knew more words.',
        whyRu: 'После wish всегда нужен откат времени назад (knew, а не know).',
      },
    ],
    markersRu: 'I wish, If only.',
  },

  modals_past: {
    id: 'modals_past',
    title: 'Modals in the Past',
    taglineRu: 'Упрёки, сожаления и догадки о прошлом (should/must/might have + V3)',
    coreIdeaRu:
      'Снимает частый ступор при обсуждении прошлых событий: как сказать «надо было сделать», «наверное, забыл», «не может быть, что он это сказал». Формула единая: модальный + have + V3.',
    formulas: {
      pos: 'should / must / might / could + have + V3',
      neg: 'shouldn’t / couldn’t / might not + have + V3',
      q: 'Could he have forgotten?',
      spokenNote: 'В речи звучит как shoulda / musta / mighta, но пишется строго should have (НИКОГДА не «should of»!).',
    },
    whenToUse: [
      {
        scenarioRu: 'Упрёк или сожаление: «следовало сделать, но не сделал»',
        exampleEn: 'You should have backed up your files before formatting.',
        translationRu: 'Тебе стоило сделать бэкап файлов до форматирования.',
      },
      {
        scenarioRu: 'Почти 100% уверенность о прошлом (must have) или догадка (might have)',
        exampleEn: 'He didn’t reply — he must have fallen asleep.',
        translationRu: 'Он не ответил — должно быть, уснул.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I should of told you earlier.',
        rightEn: 'I should have told you earlier.',
        whyRu: '«should of» — частая орфографическая ошибка из-за похожего звучания «should’ve».',
      },
    ],
    markersRu: 'should have, shouldn’t have, must have, might have, couldn’t have.',
  },

  passive_voice: {
    id: 'passive_voice',
    title: 'Passive Voice',
    taglineRu: 'Когда важно, ЧТО сделали с объектом, а не КТО это сделал',
    coreIdeaRu:
      'В английском пассив очень любят в новостях, описании багов, патчей и историй, когда исполнитель неизвестен или неважен. Время меняется только в глаголе be, а смысловой глагол всегда замирает в V3.',
    formulas: {
      pos: 'be (в нужном времени) + V3',
      neg: 'S + be (в нужном времени) + not + V3 (в Perfect/Future: Aux + not + be/been + V3)',
      q: 'Be / Aux + S + (be/been) + V3? (Is it fixed? / Was it fixed? / Has it been fixed?)',
    },
    whenToUse: [
      {
        scenarioRu: 'Фокус на событии, а не на исполнителе',
        exampleEn: 'The bug was finally fixed in yesterday’s hotfix.',
        translationRu: 'Баг наконец починили во вчерашнем хотфиксе.',
      },
      {
        scenarioRu: 'Пассив с Present Perfect или Continuous',
        exampleEn: 'My account has been hacked! / The episode is being translated right now.',
        translationRu: 'Мой аккаунт взломали! / Серию прямо сейчас переводят.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'The movie was release last week.',
        rightEn: 'The movie was released last week.',
        whyRu: 'После be в пассиве всегда нужна 3-я форма (released, а не release).',
      },
    ],
    markersRu: 'by (кем), was/were + V3, has been + V3, is being + V3.',
  },

  gerund_infinitive: {
    id: 'gerund_infinitive',
    title: 'Gerund vs Infinitive',
    taglineRu: 'Когда после глагола ставить -ing, а когда to + V1',
    coreIdeaRu:
      'У ряда частых глаголов выбор между -ing и to V полностью меняет смысл. Например, stop doing = бросить дело совсем; stop to do = остановиться по пути, чтобы сделать что-то другое.',
    formulas: {
      pos: 'Verb + V-ing (enjoy, avoid, finish, mind)  |  Verb + to + V1 (decide, hope, plan, refuse)',
      neg: 'Verb + not V-ing  |  Verb + not to V1',
      q: 'Do you mind + V-ing?',
    },
    whenToUse: [
      {
        scenarioRu: 'Глаголы со сменой смысла: stop, remember, forget, try',
        exampleEn: 'I stopped scrolling Twitter vs I stopped to check my phone.',
        translationRu: 'Я перестал скроллить Twitter (бросил) vs я остановился, чтобы проверить телефон (сделал паузу ради другого дела).',
      },
      {
        scenarioRu: 'После предлогов (about, in, of, without, before) — ВСЕГДА герундий (-ing)',
        exampleEn: 'I’m thinking about starting a YouTube channel.',
        translationRu: 'Я подумываю о том, чтобы завести YouTube-канал.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'I’m looking forward to meet you.',
        rightEn: 'I’m looking forward to meeting you.',
        whyRu: 'Здесь «to» — это предлог (с нетерпением жду чего?), а после предлога всегда идёт -ing.',
      },
    ],
    markersRu: 'look forward to + -ing, mind + -ing, suggest + -ing, avoid + -ing.',
  },

  connectors: {
    id: 'connectors',
    title: 'Connectors & Discourse',
    taglineRu: 'Связки, чтобы мысли в письме звучали цельно, а не как набор обрывков',
    coreIdeaRu:
      'Для B2 письма критически важно уметь связывать контрасты и причины. Главная грамматическая ловушка здесь — путаница между союзами (после которых идёт подлежащее + глагол) и предлогами (после которых идёт существительное или -ing).',
    formulas: {
      pos: 'although / even though + S + V  |  despite / in spite of + Noun / V-ing',
      neg: 'unless (= if not) + Present Simple',
      q: 'Did you keep reading even though it was late?',
    },
    whenToUse: [
      {
        scenarioRu: 'Контраст: although (с целым предложением) vs despite (с существительным/-ing)',
        exampleEn: 'Even though the plot was messy, I loved it. / Despite the messy plot, I loved it.',
        translationRu: 'Хотя сюжет был запутанным, мне понравилось. / Несмотря на запутанный сюжет...',
      },
      {
        scenarioRu: 'Предосторожность: in case («на всякий случай, если вдруг»)',
        exampleEn: 'Save your draft in case the browser crashes.',
        translationRu: 'Сохрани черновик на случай, если браузер вылетит.',
      },
    ],
    mistakes: [
      {
        wrongEn: 'Despite it was raining, we went out.',
        rightEn: 'Despite the rain, we went out. / Although it was raining, we went out.',
        whyRu: 'После despite нельзя ставить целое придаточное с глаголом (если только не добавить the fact that).',
      },
    ],
    markersRu: 'although, even though, despite, however, meanwhile, in case, unless.',
  },
};
