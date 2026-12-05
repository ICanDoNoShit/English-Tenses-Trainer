import type { DetailedTopicTheory } from '../detailedTheoryGuides';

export const PART4_THEORY: Record<string, DetailedTopicTheory> = {
  modals_past: {
    id: 'modals_past',
    deepLogicRu:
      'Конструкция modal + have + V3 работает как машина времени: вы не меняете сам факт в прошлом, а оцениваете его с позиции настоящего момента. Носители чётко разделяют две ветки смысла: дедукцию (насколько вероятно, что это произошло, судя по уликам сейчас) и оценку/сожаление (следовало ли это делать или нет). Например, must have — это логический вывод «наверняка так и было», а should have — упрёк или сожаление «зря не сделали». Отдельная зона — ненужность действия в прошлом: needn\'t have + V3 показывает, что человек зря потратил усилия, хотя в этом не было смысла, тогда как didn\'t need to означает, что необходимость отпала заранее и делать это не пришлось.',
    allUses: [
      {
        titleRu: 'Уверенная дедукция в прошлом: must have + V3',
        explanationRu:
          'Используется, когда у вас есть веские основания или очевидные следы в настоящем и вы почти на 100% уверены, что событие произошло.',
        examples: [
          {
            en: 'The streets are soaked — it must have rained heavily overnight.',
            ru: 'Улицы насквозь мокрые — ночью наверняка прошёл сильный ливень.',
          },
          {
            en: 'She isn\'t answering her phone; she must have left it at the office.',
            ru: 'Она не отвечает на звонки; должно быть, она оставила телефон в офисе.',
          },
        ],
      },
      {
        titleRu: 'Логическая невозможность: can\'t have / couldn\'t have + V3',
        explanationRu:
          'Выражает уверенность в том, что событие в прошлом точно не могло произойти (отрицательная дедукция).',
        examples: [
          {
            en: 'He can\'t have finished the entire report in twenty minutes — it\'s thirty pages long.',
            ru: 'Не может быть, чтобы он закончил весь отчёт за двадцать минут — там тридцать страниц.',
          },
          {
            en: 'You couldn\'t have seen Mark at the mall yesterday; he\'s been in Berlin all week.',
            ru: 'Ты никак не мог видеть Марка вчера в торговом центре — он всю неделю в Берлине.',
          },
        ],
      },
      {
        titleRu: 'Предположение и упущенная возможность: may / might / could have + V3',
        explanationRu:
          'May / might / could have передают догадку («возможно, так случилось»). Кроме того, could have часто означает «мог бы сделать, но не сделал».',
        examples: [
          {
            en: 'They might have taken the wrong exit on the highway, which is why they\'re late.',
            ru: 'Возможно, они свернули не на тот съезд на трассе, поэтому и опаздывают.',
          },
          {
            en: 'You could have texted me instead of letting me wait outside in the cold.',
            ru: 'Ты мог бы хотя бы написать мне, вместо того чтобы заставлять ждать на морозе.',
          },
        ],
      },
      {
        titleRu: 'Критика и сожаление: should have / shouldn\'t have + V3',
        explanationRu:
          'Оценка прошлого решения как правильного или ошибочного: «следовало сделать» или «зря сделали».',
        examples: [
          {
            en: 'We should have booked the tickets earlier — the prices have doubled.',
            ru: 'Нам следовало забронировать билеты раньше — цены выросли вдвое.',
          },
          {
            en: 'I shouldn\'t have drunk that double espresso at 9 p.m.',
            ru: 'Зря я выпил тот двойной эспрессо в девять вечера.',
          },
        ],
      },
      {
        titleRu: 'Напрасное действие: needn\'t have + V3 vs didn\'t need to + V1',
        explanationRu:
          'Needn\'t have + V3 означает «сделал, но зря — в этом не было нужды». Didn\'t need to + V1 чаще означает «не было необходимости, поэтому и не делал».',
        examples: [
          {
            en: 'You needn\'t have brought any snacks; we already ordered way too much pizza.',
            ru: 'Не стоило приносить закуски — мы и так заказали слишком много пиццы.',
          },
          {
            en: 'Because the meeting moved online, I didn\'t need to commute to downtown.',
            ru: 'Поскольку встречу перенесли в онлайн, мне не пришлось ехать в центр.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'must have + V3 vs should have + V3',
        explanationRu:
          'Must have — это логический вывод о факте («наверняка сделал»), а should have — моральная или практическая оценка («следовало бы сделать, но не сделал»).',
        pairA: {
          en: 'He must have saved the file — the green checkmark is there.',
          ru: 'Он наверняка сохранил файл — вон горит зелёная галочка.',
        },
        pairB: {
          en: 'He should have saved the file before restarting his laptop.',
          ru: 'Ему следовало сохранить файл перед перезагрузкой ноутбука.',
        },
      },
      {
        vsTitleRu: 'needn\'t have + V3 vs didn\'t need to + V1',
        explanationRu:
          'В первом случае действие было выполнено впустую, во втором — его вообще не пришлось выполнять.',
        pairA: {
          en: 'I needn\'t have watered the lawn — it started pouring ten minutes later.',
          ru: 'Зря я поливал газон — через десять минут хлынул ливень.',
        },
        pairB: {
          en: 'I didn\'t need to water the lawn because it had rained all morning.',
          ru: 'Мне не нужно было поливать газон, потому что всё утро шёл дождь.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Mustn\'t have НЕ используется для отрицательной дедукции в прошлом. Вместо «he mustn\'t have seen it» всегда говорите «he can\'t have seen it» или «he couldn\'t have seen it».',
      'Could have имеет два разных оттенка: вероятность («he could have missed the train» — возможно, опоздал) и упрёк/неиспользованный шанс («you could have told me!» — мог бы и сказать!).',
      'В живой речи have в таких конструкциях редуцируется до /əv/ (звучит как «shoulda / musta / coulda»), но на письме всегда пишется полностью — никогда не пишите «should of».',
      'Ought to have + V3 по смыслу полностью совпадает с should have + V3, но звучит чуть более формально и реже встречается в отрицаниях.',
    ],
  },

  passive_voice: {
    id: 'passive_voice',
    deepLogicRu:
      'Носители выбирают Passive Voice не из любви к канцеляриту, а чтобы управлять фокусом внимания: в начало предложения ставится объект или человек, который испытывает действие, потому что именно он сейчас тема разговора. Исполнитель (agent) при этом либо очевиден, либо неизвестен, либо неважен, либо его намеренно опускают для дипломатичности. Механизм страдательного залога един для всех времён и модальных глаголов: нужная форма глагола be (или get в разговорной речи) + третья форма смыслового глагола (V3). Понимая это, вы легко строите даже сложные формы вроде Continuous Passive (is being built) и Perfect Passive (has been fixed).',
    allUses: [
      {
        titleRu: 'Базовый Passive: Present Simple и Past Simple (am/is/are, was/were + V3)',
        explanationRu:
          'Используется для регулярных процессов, фактов, инструкций и завершённых событий в прошлом, когда важнее сам результат или объект.',
        examples: [
          {
            en: 'All customer support tickets are reviewed within two hours.',
            ru: 'Все обращения в службу поддержки рассматриваются в течение двух часов.',
          },
          {
            en: 'The original bridge was built in 1894 and restored twice.',
            ru: 'Изначальный мост был построен в 1894 году и дважды реставрировался.',
          },
        ],
      },
      {
        titleRu: 'Процесс прямо сейчас или в прошлом: Continuous Passive (be + being + V3)',
        explanationRu:
          'Показывает, что над объектом прямо в данный момент (или в конкретный момент прошлого) совершается действие.',
        examples: [
          {
            en: 'Please use the side entrance — the main lobby is being repainted today.',
            ru: 'Пожалуйста, пользуйтесь боковым входом — главный холл сегодня перекрашивают.',
          },
          {
            en: 'When I walked into the garage, my car was still being inspected.',
            ru: 'Когда я зашёл в автосервис, мою машину всё ещё осматривали.',
          },
        ],
      },
      {
        titleRu: 'Результат к моменту: Perfect Passive (have/has/had + been + V3)',
        explanationRu:
          'Описывает действие над объектом, которое уже завершилось к настоящему моменту или к другому событию в прошлом.',
        examples: [
          {
            en: 'The security patch has already been deployed to all production servers.',
            ru: 'Патч безопасности уже развёрнут на всех боевых серверах.',
          },
          {
            en: 'By the time we arrived, all the front-row seats had been taken.',
            ru: 'К тому времени как мы пришли, все места в первом ряду уже были заняты.',
          },
        ],
      },
      {
        titleRu: 'Модальные глаголы в пассиве: modal + be / have been + V3',
        explanationRu:
          'Передаёт необходимость, возможность или предположение в отношении объекта действия.',
        examples: [
          {
            en: 'This confidential document must not be shared outside the team.',
            ru: 'Этот конфиденциальный документ нельзя передавать за пределы команды.',
          },
          {
            en: 'The package might have been delivered to your neighbor by mistake.',
            ru: 'Посылку могли по ошибке доставить вашему соседу.',
          },
        ],
      },
      {
        titleRu: 'Предлоги by и with в страдательном залоге',
        explanationRu:
          'By указывает на деятеля (кто именно совершил действие), а with — на инструмент, материал или средство, с помощью которого это сделано.',
        examples: [
          {
            en: 'The entire soundtrack was composed by a young studio in Reykjavik.',
            ru: 'Весь саундтрек был написан молодой студией из Рейкьявика.',
          },
          {
            en: 'The lock had been forced open with a heavy crowbar.',
            ru: 'Замок взломали с помощью тяжёлого лома.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'by (деятель) vs with (инструмент / материал)',
        explanationRu:
          'Если речь о человеке, организации или активной силе — ставим by; если о предмете или веществе в руках деятеля — ставим with.',
        pairA: {
          en: 'The portrait was painted by a street artist.',
          ru: 'Портрет был написан уличным художником.',
        },
        pairB: {
          en: 'The portrait was painted with cheap acrylics on cardboard.',
          ru: 'Портрет был написан дешёвым акрилом на картоне.',
        },
      },
      {
        vsTitleRu: 'Present Continuous Passive vs Present Perfect Passive',
        explanationRu:
          'Is being done значит «в процессе прямо сейчас», а has been done — «уже готово к настоящему моменту».',
        pairA: {
          en: 'The database is being migrated right now, so the app is offline.',
          ru: 'Базу данных прямо сейчас переносят, поэтому приложение недоступно.',
        },
        pairB: {
          en: 'The database has been migrated, so you can log back in.',
          ru: 'Базу данных уже перенесли, так что можете снова заходить.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Непереходные глаголы (arrive, happen, sleep, die, seem, belong) не имеют прямого дополнения и никогда не ставятся в Passive Voice.',
      'Глаголы с двумя дополнениями (give, send, offer, show, tell) чаще образуют пассив с человеком в роли подлежащего: «I was offered a job» звучит гораздо естественнее, чем «A job was offered to me».',
      'В разговорном английском вместо be часто используют get + V3 для неожиданных или неприятных событий: «got fired», «got stuck», «got promoted».',
      'В конструкциях с безличными отчётами (It is said that... / He is believed to...) пассив помогает передать слухи, новости или мнение экспертов максимально нейтрально.',
    ],
  },

  gerund_infinitive: {
    id: 'gerund_infinitive',
    deepLogicRu:
      'Выбор между герундием (V-ing) и инфинитивом (to + V1) в английском почти всегда опирается на внутреннюю семантику. Герундий ощущается как процесс, занятие, уже существующий опыт или факт из прошлого (поэтому он естественно стоит после предлогов и глаголов восприятия/завершения). Инфинитив, благодаря частице to (изначально указывающей направление), смотрит вперёд — на цель, намерение, решение, будущее действие или результат. Кроме того, есть небольшая, но критичная группа глаголов (stop, remember, forget, try, regret), где смена формы полностью меняет смысл высказывания.',
    allUses: [
      {
        titleRu: 'Глаголы, требующие герундия (V-ing): avoid, suggest, mind, keep, enjoy, admit',
        explanationRu:
          'Эти глаголы описывают отношение к процессу, предложение идеи или продолжение/избегание действия, поэтому после них всегда идёт форма на -ing.',
        examples: [
          {
            en: 'I suggest taking the train instead of driving during rush hour.',
            ru: 'Я предлагаю поехать на поезде, а не за рулём в час пик.',
          },
          {
            en: 'Would you mind keeping the door closed while I\'m on this call?',
            ru: 'Вы не против, если дверь останется закрытой, пока я на звонке?',
          },
        ],
      },
      {
        titleRu: 'Глаголы, требующие инфинитива (to + V1): decide, manage, afford, refuse, promise',
        explanationRu:
          'Глаголы решения, усилия, намерения и будущей цели требуют полного инфинитива с частицей to.',
        examples: [
          {
            en: 'After two hours of debugging, we finally managed to find the memory leak.',
            ru: 'После двух часов отладки нам наконец удалось найти утечку памяти.',
          },
          {
            en: 'Can we really afford to delay the launch until next quarter?',
            ru: 'Мы действительно можем позволить себе отложить запуск до следующего квартала?',
          },
        ],
      },
      {
        titleRu: 'После предлогов — всегда герундий (V-ing)',
        explanationRu:
          'Любой предлог (in, on, at, for, about, without, instead of, look forward to) требует после себя существительного или герундия — даже если там есть слово to в роли предлога.',
        examples: [
          {
            en: 'She\'s really looking forward to meeting the design team in person.',
            ru: 'Она с нетерпением ждёт личной встречи с командой дизайна.',
          },
          {
            en: 'He left the meeting without saying a single word.',
            ru: 'Он ушёл со встречи, не сказав ни единого слова.',
          },
        ],
      },
      {
        titleRu: 'Глаголы со сменой смысла: stop, remember, forget, try',
        explanationRu:
          'С V-ing речь идёт о самом процессе или воспоминании о прошлом; с to + V1 — о цели, задаче на будущее или попытке с усилием.',
        examples: [
          {
            en: 'I\'ll never forget seeing the Northern Lights for the first time.',
            ru: 'Я никогда не забуду, как впервые увидел северное сияние.',
          },
          {
            en: 'Don\'t forget to lock the balcony door before you go to bed.',
            ru: 'Не забудь запереть балконную дверь перед сном.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'stop doing vs stop to do',
        explanationRu:
          'Stop doing — прекратить само занятие; stop to do — остановиться (прервать другое дело), чтобы сделать что-то ещё.',
        pairA: {
          en: 'He stopped checking his email after 8 p.m. to protect his sleep.',
          ru: 'Он перестал проверять почту после восьми вечера, чтобы беречь сон.',
        },
        pairB: {
          en: 'On the way home, he stopped to pick up some groceries.',
          ru: 'По дороге домой он остановился, чтобы зайти за продуктами.',
        },
      },
      {
        vsTitleRu: 'remember doing vs remember to do',
        explanationRu:
          'Remember doing — помнить факт из прошлого; remember to do — не забыть выполнить задачу.',
        pairA: {
          en: 'I clearly remember sending you the invoice on Tuesday.',
          ru: 'Я отчётливо помню, как отправлял тебе счёт во вторник.',
        },
        pairB: {
          en: 'Please remember to send the invoice before Friday afternoon.',
          ru: 'Пожалуйста, не забудь отправить счёт до вечера пятницы.',
        },
      },
      {
        vsTitleRu: 'try doing vs try to do',
        explanationRu:
          'Try doing — поэкспериментировать со способом («попробуй этот вариант»); try to do — приложить усилие, чтобы справиться с трудной задачей.',
        pairA: {
          en: 'If the app freezes, try clearing the cache and restarting.',
          ru: 'Если приложение зависает, попробуй очистить кэш и перезапустить его.',
        },
        pairB: {
          en: 'I tried to lift the box myself, but it was far too heavy.',
          ru: 'Я попытался поднять коробку сам, но она оказалась слишком тяжёлой.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Никогда не используйте конструкцию «suggest someone to do something». После suggest идёт либо герундий («I suggest leaving now»), либо придаточное с that («I suggest that we leave now»).',
      'В выражениях look forward to, be used to, get used to, object to слово to — это предлог, а не частица инфинитива, поэтому после него обязателен V-ing («used to waking up early»).',
      'Глаголы восприятия (see, hear, watch, feel) меняют оттенок: с V-ing вы застали процесс в разгаре («saw him crossing the street»), а с голым инфинитивом без to — видели действие от начала до конца («saw him cross the street»).',
      'После make и let в активном залоге частица to опускается («made me laugh», «let me go»), но в пассиве после made частица to возвращается («I was made to wait»).',
    ],
  },

  connectors: {
    id: 'connectors',
    deepLogicRu:
      'На уровне B2+ ошибки со словами-связками почти всегда связаны не со смыслом, а с грамматикой: разные коннекторы требуют разной структуры вокруг себя. Носители делят их на три чётких класса. Первый — подчинительные и сочинительные союзы (although, even though, whereas, while, unless), которые соединяют две полноценные грамматические основы (подлежащее + сказуемое). Второй — предлоги и предложные обороты (despite, in spite of, due to, because of), после которых идёт только существительное, местоимение или герундий (V-ing). Третий — вводные наречия (however, therefore, nevertheless, moreover), которые стоят в начале или середине нового предложения и отделяются запятой или точкой с запятой.',
    allUses: [
      {
        titleRu: 'Уступка через союз: although / even though / though + S + V',
        explanationRu:
          'Вводят придаточное предложение с полноценным подлежащим и сказуемым. Even though звучит сильнее и подчёркивает контраст.',
        examples: [
          {
            en: 'Although the forecast promised sunshine, it drizzled all afternoon.',
            ru: 'Хотя прогноз обещал солнце, весь день моросил дождь.',
          },
          {
            en: 'She took the job even though the commute was over an hour.',
            ru: 'Она согласилась на работу, даже несмотря на то что дорога занимала больше часа.',
          },
        ],
      },
      {
        titleRu: 'Уступка через предлог: despite / in spite of + Noun / V-ing',
        explanationRu:
          'Работают как предлоги: после них нельзя сразу ставить глагол в личной форме — нужно существительное, герундий или конструкция the fact that.',
        examples: [
          {
            en: 'Despite the tight deadline, the team delivered a polished release.',
            ru: 'Несмотря на сжатые сроки, команда выпустила качественный релиз.',
          },
          {
            en: 'In spite of feeling exhausted, he stayed up to finish the presentation.',
            ru: 'Несмотря на сильную усталость, он не лёг спать, чтобы доделать презентацию.',
          },
        ],
      },
      {
        titleRu: 'Контраст и сопоставление: whereas / while vs however / nevertheless',
        explanationRu:
          'Whereas и while сравнивают два факта внутри одного предложения; however и nevertheless связывают два отдельных предложения или части через точку с запятой.',
        examples: [
          {
            en: 'Our Berlin office focuses on hardware, whereas the Lisbon team builds software.',
            ru: 'Наш берлинский офис занимается железом, тогда как команда в Лиссабоне разрабатывает софт.',
          },
          {
            en: 'The prototype looked promising; however, the battery drained too quickly.',
            ru: 'Прототип выглядел многообещающе; однако батарея разряжалась слишком быстро.',
          },
        ],
      },
      {
        titleRu: 'Причина и следствие: because / since vs due to / because of vs therefore / consequently',
        explanationRu:
          'Because/since + клауза; due to/because of + существительное; therefore/consequently вводят результат в новом предложении.',
        examples: [
          {
            en: 'The flight was delayed due to severe fog over the runway.',
            ru: 'Рейс задержали из-за густого тумана над взлётной полосой.',
          },
          {
            en: 'Demand exceeded our projections; therefore, we hired three more engineers.',
            ru: 'Спрос превзошёл наши прогнозы; поэтому мы наняли ещё трёх инженеров.',
          },
        ],
      },
      {
        titleRu: 'Условие и предосторожность: unless, provided (that), in case',
        explanationRu:
          'Unless = «если не»; provided (that) = «при условии, что»; in case = «на случай если» (действие делается заранее для подстраховки).',
        examples: [
          {
            en: 'We won\'t hit the target unless everyone sticks to the schedule.',
            ru: 'Мы не достигнем цели, если все не будут придерживаться графика.',
          },
          {
            en: 'Grab a light jacket in case it gets chilly by the water.',
            ru: 'Захвати лёгкую куртку на случай, если у воды станет прохладно.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'although + клауза vs despite + существительное / V-ing',
        explanationRu:
          'Оба переводятся как «несмотря на / хотя», но although требует подлежащего со сказуемым, а despite — именной группы.',
        pairA: {
          en: 'Although the traffic was terrible, we arrived on time.',
          ru: 'Хотя пробки были ужасными, мы приехали вовремя.',
        },
        pairB: {
          en: 'Despite the terrible traffic, we arrived on time.',
          ru: 'Несмотря на ужасные пробки, мы приехали вовремя.',
        },
      },
      {
        vsTitleRu: 'in case (подстраховка) vs if (условие)',
        explanationRu:
          'In case объясняет, зачем вы делаете что-то заранее («чтобы быть готовым, если вдруг...»), а if — при каком условии произойдёт результат.',
        pairA: {
          en: 'I\'ll download the offline map in case we lose signal in the mountains.',
          ru: 'Я скачаю офлайн-карту на случай, если в горах пропадёт связь.',
        },
        pairB: {
          en: 'I\'ll switch to the offline map if we lose signal in the mountains.',
          ru: 'Я переключусь на офлайн-карту, если в горах пропадёт связь.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Никогда не пишите «despite of» — правильно либо «despite», либо «in spite of». Чтобы поставить после них целое предложение с глаголом, добавьте «the fact that» («despite the fact that it rained»).',
      'Не ставьте запятую сразу после although («Although, it was late...» — ошибка), зато после вводного however в начале предложения запятая обязательна («However, it was late»).',
      'Не соединяйте две части одного предложения через however с простой запятой («It was expensive, however we bought it» — пунктуационная ошибка comma splice). Ставьте точку или точку с запятой перед however.',
      'После союзов времени и условия (unless, in case, provided that, as soon as) для будущего времени используется Present Simple, а не will.',
    ],
  },
};
