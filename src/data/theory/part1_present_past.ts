import type { DetailedTopicTheory } from '../detailedTheoryGuides';

export const PART1_THEORY: Record<string, DetailedTopicTheory> = {
  present_simple: {
    id: 'present_simple',
    deepLogicRu:
      'В школе часто говорят, что Present Simple — это «действие вообще» или «каждый день». На самом деле носители языка используют его для всего, что воспринимается как постоянный факт, неизменная характеристика мира или устойчивая система координат — вне привязки к конкретной минуте «прямо сейчас». Даже если действие не происходит в эту секунду, оно остаётся правдой: ваш код работает, стример выходит в эфир по пятницам, а сервер перезагружается в 3 ночи. Сюда же относится будущее по расписанию: если событие вшито в календарь, расписание поездов или сетку турнира, для носителя это уже установленный факт настоящего.',
    allUses: [
      {
        titleRu: 'Постоянные факты, свойства и общие истины',
        explanationRu:
          'Всё, что верно в принципе: законы природы, характеристики людей, устройств, приложений или правил игры.',
        examples: [
          {
            en: 'This SSD boots up Windows in under ten seconds.',
            ru: 'Этот SSD загружает Windows меньше чем за десять секунд.',
          },
          {
            en: 'Water boils at 100 degrees Celsius, even if you watch the pot.',
            ru: 'Вода кипит при 100 градусах Цельсия, даже если ты смотришь на кастрюлю.',
          },
        ],
      },
      {
        titleRu: 'Регулярные привычки, рутина и частотность',
        explanationRu:
          'Действия, которые повторяются с определённой периодичностью (usually, rarely, every weekend, twice a week). Важно: речь о привычном паттерне, а не о том, что происходит прямо сейчас.',
        examples: [
          {
            en: 'We usually hop on Discord around 9 PM for a couple of ranked matches.',
            ru: 'Мы обычно залетаем в Discord около 9 вечера на пару рейтинговых каток.',
          },
          {
            en: 'She watches new anime episodes with subtitles as soon as they drop.',
            ru: 'Она смотрит новые серии аниме с субтитрами, как только они выходят.',
          },
        ],
      },
      {
        titleRu: 'Расписания, графики и программы (будущее как факт)',
        explanationRu:
          'Будущие события, которые не зависят от ваших личных планов, а заданы официальным расписанием: транспорт, пары в универе, релизы, матчи и стримы.',
        examples: [
          {
            en: 'The finals start at 18:00 UTC tomorrow, so don’t be late.',
            ru: 'Финал начинается завтра в 18:00 UTC, так что не опаздывай.',
          },
          {
            en: 'My morning lecture finishes at 11:20, and then I’m free.',
            ru: 'Моя утренняя пара заканчивается в 11:20, а потом я свободен.',
          },
        ],
      },
      {
        titleRu: 'Спортивные комментарии, обзоры и пересказ сюжета',
        explanationRu:
          'Когда комментатор или блогер описывает быструю последовательность событий прямо на глазах у зрителей либо пересказывает сюжет фильма/игры, используется Present Simple — он делает картинку динамичной и «живой».',
        examples: [
          {
            en: 'He dodges the ultimate, flashes over the wall, and steals the objective!',
            ru: 'Он уворачивается от ульты, флешается через стену и забирает объект!',
          },
          {
            en: 'In the third episode, the main character discovers the whole town is a simulation.',
            ru: 'В третьей серии главный герой узнаёт, что весь город — это симуляция.',
          },
        ],
      },
      {
        titleRu: 'Заголовки новостей и инструкции (how-to)',
        explanationRu:
          'В новостных заголовках Present Simple описывает уже случившиеся события для краткости и драматизма, а в туториалах — пошаговые действия.',
        examples: [
          {
            en: 'Indie studio releases surprise patch after community feedback.',
            ru: 'Инди-студия выпускает неожиданный патч после отзывов сообщества.',
          },
          {
            en: 'You click "Settings", open the Privacy tab, and toggle off tracking.',
            ru: 'Ты нажимаешь «Настройки», открываешь вкладку «Приватность» и отключаешь трекинг.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Present Simple vs Present Continuous (привычка vs процесс сейчас)',
        explanationRu:
          'Present Simple показывает, чем вы занимаетесь вообще или регулярно; Present Continuous — что происходит в конкретный момент или временно в этот период жизни.',
        pairA: {
          en: 'I edit YouTube videos on weekends.',
          ru: 'Я монтирую ролики для YouTube по выходным (регулярная привычка).',
        },
        pairB: {
          en: 'I’m editing a YouTube video right now, call you later.',
          ru: 'Я прямо сейчас монтирую ролик для YouTube, перезвоню позже.',
        },
      },
      {
        vsTitleRu: 'Present Simple vs Future Simple (расписание vs решение/прогноз)',
        explanationRu:
          'Для фиксированного расписания носители выбирают Present Simple, а will — для спонтанных решений или предсказаний.',
        pairA: {
          en: 'The train leaves at 7:45 AM.',
          ru: 'Поезд отправляется в 7:45 утра (официальное расписание).',
        },
        pairB: {
          en: 'Wait for me, I’ll grab a taxi and meet you at the station.',
          ru: 'Подожди меня, я вызову такси и встречу тебя на вокзале (решение сейчас).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Окончание -s / -es в 3-м лице ед. ч. (he/she/it): после шипящих и -o пишем -es (watches, fixes, goes); согласная + y → -ies (tries, studies), но гласная + y → просто -s (plays, buys).',
      'Эмфатический do/does в утверждениях: «I DO like your idea!» или «He DOES work hard» — добавляет сильное эмоциональное ударение («Да правда же нравится!» / «Он реально пашет»).',
      'Частая ошибка русскоязычных — забывать -s в длинных предложениях, где подлежащее далеко от глагола: «The guy who streams every night *plays* (не play) support».',
      'Глаголы состояния (know, want, understand, believe) почти всегда идут в Present Simple, даже если речь о моменте «прямо сейчас»: «I don’t understand this meme» (не *I’m not understanding*).',
    ],
  },

  present_continuous: {
    id: 'present_continuous',
    deepLogicRu:
      'В школе Present Continuous сводят к формуле «прямо сейчас, в эту секунду». Но для носителей это прежде всего ощущение незавершённого, временного процесса, который находится в развитии вокруг точки «сейчас» — эта точка может длиться три секунды, а может три месяца. Если вы учите Python в этом семестре или живёте у друга, пока идёт ремонт, это тоже Present Continuous, даже если в данную секунду вы пьёте чай. Вторая важная функция — «динамическая рамка» для раздражающих привычек (с always) и личных договорённостей на ближайшее будущее.',
    allUses: [
      {
        titleRu: 'Действие в процессе прямо в момент речи',
        explanationRu:
          'То, что буквально происходит перед глазами или на фоне в данную секунду (now, right now, at the moment).',
        examples: [
          {
            en: 'Hold on, my game is updating and my ping is spiking.',
            ru: 'Погоди, у меня игра обновляется и пинг скачет.',
          },
          {
            en: 'Why are you whispering? Everyone in the dorm is already awake.',
            ru: 'Почему ты шепчешься? В общаге уже все проснулись.',
          },
        ],
      },
      {
        titleRu: 'Временные ситуации и проекты (вокруг «сейчас»)',
        explanationRu:
          'Действия, которые длятся ограниченный период времени (this week, these days, this semester), даже если в конкретную секунду вы делаете что-то другое.',
        examples: [
          {
            en: 'I’m taking an online course on 3D modeling this semester.',
            ru: 'В этом семестре я прохожу онлайн-курс по 3D-моделированию.',
          },
          {
            en: 'She’s staying at her sister’s place while her apartment is being painted.',
            ru: 'Она временно живёт у сестры, пока в её квартире красят стены.',
          },
        ],
      },
      {
        titleRu: 'Постепенные изменения и тренды',
        explanationRu:
          'Когда ситуация развивается, меняется или набирает обороты (get, become, grow, change).',
        examples: [
          {
            en: 'AI tools are getting noticeably faster every few months.',
            ru: 'ИИ-инструменты становятся заметно быстрее каждые несколько месяцев.',
          },
          {
            en: 'Your English pronunciation is really improving!',
            ru: 'Твоё английское произношение реально улучшается!',
          },
        ],
      },
      {
        titleRu: 'Личные планы и договорённости на ближайшее будущее',
        explanationRu:
          'Когда время, место или участники уже согласованы (билеты куплены, встреча в календаре, созвон назначен).',
        examples: [
          {
            en: 'We’re meeting the designer on Zoom at 3 PM to review the mockups.',
            ru: 'Мы встречаемся с дизайнером в Zoom в 15:00, чтобы обсудить макеты.',
          },
          {
            en: 'I’m flying to Tbilisi next Friday—already booked the tickets.',
            ru: 'Я лечу в Тбилиси в следующую пятницу — билеты уже куплены.',
          },
        ],
      },
      {
        titleRu: 'Раздражение или удивление от чужой привычки (always / constantly)',
        explanationRu:
          'Хотя со словом always обычно учат Present Simple, в Continuous связка always/constantly + V-ing передаёт эмоциональное раздражение: «вечно ты…!».',
        examples: [
          {
            en: 'He’s always spoiling the plot of new episodes in our group chat!',
            ru: 'Он вечно спойлерит сюжет новых серий в нашем общем чате!',
          },
          {
            en: 'My laptop is constantly running out of RAM when I open Chrome.',
            ru: 'У моего ноута постоянно заканчивается оперативка, когда я открываю Chrome.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Present Continuous vs Present Simple (временно vs постоянно)',
        explanationRu:
          'Continuous подчёркивает временный характер ситуации или процесс в развитии; Simple — постоянное положение дел.',
        pairA: {
          en: 'I live in Kazan.',
          ru: 'Я живу в Казани (это мой постоянный дом).',
        },
        pairB: {
          en: 'I’m living in Kazan for a two-month internship.',
          ru: 'Я живу в Казани на время двухмесячной стажировки (временно).',
        },
      },
      {
        vsTitleRu: 'Stative vs Dynamic meaning (один глагол — два смысла)',
        explanationRu:
          'Некоторые глаголы состояния меняют значение в Continuous: из пассивного состояния превращаются в активное действие.',
        pairA: {
          en: 'I think this boss fight is unfair.',
          ru: 'Я считаю, что этот босс-файт несправедливый (мнение — состояние).',
        },
        pairB: {
          en: 'I’m thinking about upgrading my GPU next month.',
          ru: 'Я обдумываю апгрейд видеокарты в следующем месяце (активный процесс размышления).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Глаголы-перевёртыши в Continuous: have = «принимать/проводить» (having lunch, having a great time), see = «встречаться» (I’m seeing my dentist / dating someone), taste/smell = «пробовать на вкус/нюхать» (She’s tasting the ramen), feel = «ощупывать» или подчёркивать текущее самочувствие (I’m feeling much better today).',
      'Орфография -ing: немая -e отпадает (make → making, но see → seeing); короткая ударная гласная + одна согласная удваивается (run → running, stop → stopping, но open → opening — ударение на первый слог); -ie меняется на -y (lie → lying, die → dying).',
      '«Be being + прилагательное» означает временное нетипичное поведение, а не черту характера: «You’re being toxic today» = «Ты сегодня ведёшь себя токсично (хотя обычно ты нормальный)».',
      'Типичная ошибка — использовать Continuous с глаголами владения и чувств: нельзя говорить *I’m having a new iPhone* или *I’m knowing him*. Правильно: «I have a new iPhone» и «I know him».',
    ],
  },

  present_perfect: {
    id: 'present_perfect',
    deepLogicRu:
      'Главная проблема с Present Perfect для русскоязычных — мы переводим его прошедшим временем («сделал»), и мозг тянет поставить Past Simple. Но для носителя Present Perfect — это вообще не про прошлое, а про НАСТОЯЩЕЕ: это мост между тем, что случилось раньше, и тем, что мы имеем прямо сейчас. Вам не важно, в какой день или час произошло действие; важно, что к текущей секунде у вас есть результат, опыт в копилке или незавершённый период времени (today, this week). Как только вы называете закрытую точку в прошлом (yesterday, in 2022, an hour ago), мост обрывается и время превращается в Past Simple.',
    allUses: [
      {
        titleRu: 'Результат в настоящем (время не важно или не названо)',
        explanationRu:
          'Действие уже завершилось, но его последствия прямо сейчас перед нами. Часто с already, just, yet.',
        examples: [
          {
            en: 'I’ve finally fixed the memory leak, so the app doesn’t crash anymore.',
            ru: 'Я наконец-то починил утечку памяти, так что приложение больше не крашится.',
          },
          {
            en: 'Have you pushed your commits to GitHub yet?',
            ru: 'Ты уже запушил свои коммиты на GitHub?',
          },
        ],
      },
      {
        titleRu: 'Жизненный опыт (когда-либо в жизни до сих пор)',
        explanationRu:
          'Факты из вашей биографии без привязки к дате: бывал ли ты, пробовал ли, видел ли. Часто с ever, never, before, three times.',
        examples: [
          {
            en: 'Have you ever watched a full 12-episode anime in one sitting?',
            ru: 'Ты когда-нибудь смотрел целый 12-серийный сезон аниме за один присест?',
          },
          {
            en: 'I’ve never played Elden Ring, though everyone says it’s a masterpiece.',
            ru: 'Я никогда не играл в Elden Ring, хотя все говорят, что это шедевр.',
          },
        ],
      },
      {
        titleRu: 'Незавершённый период времени (today, this week, this year)',
        explanationRu:
          'Если временной отрезок ещё не закончился к моменту речи, носитель использует Present Perfect (если период уже закрыт — переходим на Past Simple).',
        examples: [
          {
            en: 'I’ve drunk three cups of coffee today and it’s only noon.',
            ru: 'Я выпил три чашки кофе сегодня, а сейчас только полдень.',
          },
          {
            en: 'Our channel has gained five thousand subscribers this month.',
            ru: 'Наш канал набрал пять тысяч подписчиков в этом месяце.',
          },
        ],
      },
      {
        titleRu: 'Ситуация началась в прошлом и длится до сих пор (со stative verbs)',
        explanationRu:
          'С глаголами состояния (know, have, be, like) и конструкциями с for / since: действие началось когда-то и всё ещё актуально сейчас.',
        examples: [
          {
            en: 'We’ve known each other since we met in a Minecraft server back in 2018.',
            ru: 'Мы знаем друг друга с тех пор, как познакомились на сервере в Minecraft ещё в 2018-м.',
          },
          {
            en: 'How long have you had this mechanical keyboard?',
            ru: 'Как давно у тебя эта механическая клавиатура?',
          },
        ],
      },
      {
        titleRu: 'Свежие новости и анонсы',
        explanationRu:
          'Когда мы сообщаем о событии, которое только что произошло (часто первым предложением в новости), а детали дальше идут в Past Simple.',
        examples: [
          {
            en: 'Valve has just announced a major update for Counter-Strike.',
            ru: 'Valve только что анонсировала крупное обновление для Counter-Strike.',
          },
          {
            en: 'Hey, I’ve got the internship! They emailed me ten minutes ago.',
            ru: 'Эй, я получил стажировку! Они написали мне на почту десять минут назад.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Present Perfect vs Past Simple (связь с «сейчас» vs закрытое прошлое)',
        explanationRu:
          'Present Perfect держит фокус на текущем результате или опыте без даты. Past Simple отправляет событие в закрытое прошлое с конкретным временем (или подразумеваемым моментом).',
        pairA: {
          en: 'I’ve lost my AirPods—I can’t find them anywhere.',
          ru: 'Я потерял свои AirPods — нигде не могу их найти (их нет прямо сейчас).',
        },
        pairB: {
          en: 'I lost my AirPods on the bus yesterday, so I bought new ones.',
          ru: 'Я потерял AirPods вчера в автобусе, поэтому купил новые (закрытый эпизод в прошлом).',
        },
      },
      {
        vsTitleRu: 'Present Perfect vs Present Perfect Continuous (результат vs процесс)',
        explanationRu:
          'Present Perfect отвечает на вопрос «сколько / что уже готово?», а Continuous — «как долго / чем ты занимался?».',
        pairA: {
          en: 'I’ve written 150 lines of code today.',
          ru: 'Я написал 150 строк кода сегодня (акцент на готовом результате).',
        },
        pairB: {
          en: 'I’ve been writing code all morning, and my eyes hurt.',
          ru: 'Я пишу код всё утро, и у меня болят глаза (акцент на процессе и длительности).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      '«Been to» vs «Gone to»: «She’s been to Tokyo» = она съездила в Токио и уже вернулась (жизненный опыт). «She’s gone to Tokyo» = она уехала в Токио и сейчас там (или в пути).',
      'Позиция маркеров: just и already обычно стоят между have/has и V3 («I’ve already seen it»), а yet — в самом конце вопросов и отрицаний («Have you finished yet?» / «Not yet»).',
      'В американском английском в разговорной речи с just, already, yet нередко используют Past Simple («Did you eat yet?»), но на экзаменах и в стандарте B2–C1 ожидается Present Perfect («Have you eaten yet?»).',
      'После конструкции «It’s the first / second time…» почти всегда идёт Present Perfect: «It’s the first time I’ve ever tried VR» (не *I try* или *I tried*).',
    ],
  },

  present_perfect_continuous: {
    id: 'present_perfect_continuous',
    deepLogicRu:
      'Present Perfect Continuous — это время про «инерцию процесса». Оно описывает действие, которое началось в прошлом и либо всё ещё тянется прямо в настоящем, либо только-только остановилось, но его следы видны налицо (запыхался, руки в краске, сервер дымится). В отличие от обычного Present Perfect, где важен итоговый чекбокс «сделано / сколько штук», здесь фокус на самом процессе, затраченном времени и усталости/последствиях этого процесса.',
    allUses: [
      {
        titleRu: 'Процесс начался в прошлом и всё ещё продолжается сейчас',
        explanationRu:
          'Классическое использование с for (как долго) и since (с какого момента) для динамических действий.',
        examples: [
          {
            en: 'I’ve been grinding this ranked ladder for three hours straight.',
            ru: 'Я гриндю этот рейтинг уже три часа подряд.',
          },
          {
            en: 'She’s been learning Japanese since she started university.',
            ru: 'Она учит японский с тех пор, как поступила в университет.',
          },
        ],
      },
      {
        titleRu: 'Действие только что закончилось, но видны явные следы',
        explanationRu:
          'Мы не называем длительность, но по текущему состоянию человека или обстановки понятно, чем он занимался последние минуты/часы.',
        examples: [
          {
            en: 'Why are your eyes so red? Have you been crying or staring at code all night?',
            ru: 'Почему у тебя такие красные глаза? Ты плакал или пялился в код всю ночь?',
          },
          {
            en: 'Look at the sidewalk—it’s been raining heavily.',
            ru: 'Посмотри на тротуар — только что шёл сильный дождь (асфальт мокрый).',
          },
        ],
      },
      {
        titleRu: 'Повторяющееся действие на протяжении недавнего периода',
        explanationRu:
          'Не обязательно непрерывный процесс без пауз — это может быть серия регулярных попыток или действий в последнее время (lately, recently).',
        examples: [
          {
            en: 'I’ve been watching a lot of tech teardowns on YouTube lately.',
            ru: 'В последнее время я смотрю много разборов техники на YouTube.',
          },
          {
            en: 'He’s been messaging me every day about that group project.',
            ru: 'Он пишет мне каждый день по поводу этого группового проекта.',
          },
        ],
      },
      {
        titleRu: 'Эмоциональный упрёк или раздражение («что ты тут делал?!»)',
        explanationRu:
          'Вопросы с How long / What have you been doing часто несут оттенок недовольства или удивления от затянувшегося процесса.',
        examples: [
          {
            en: 'Where have you been? I’ve been waiting in the lobby for twenty minutes!',
            ru: 'Где ты был? Я жду тебя в лобби уже двадцать минут!',
          },
          {
            en: 'Who’s been messing with my OBS settings? Nothing works!',
            ru: 'Кто копался в моих настройках OBS? Ничего не работает!',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Present Perfect Continuous vs Present Perfect (длительность vs количество/итог)',
        explanationRu:
          'Если вы считаете объём, количество раз или гордитесь завершённым фактом — это Present Perfect. Если измеряете длительность процесса или показываете его следы — Continuous.',
        pairA: {
          en: 'I’ve been watching this series all evening.',
          ru: 'Я смотрю этот сериал весь вечер (акцент на том, как долго тянется процесс).',
        },
        pairB: {
          en: 'I’ve watched four episodes tonight.',
          ru: 'Я посмотрел четыре серии сегодня вечером (акцент на количестве/результате).',
        },
      },
      {
        vsTitleRu: 'Present Perfect Continuous vs Present Continuous (сколько времени vs прямо сейчас)',
        explanationRu:
          'Present Continuous говорит о том, что происходит в моменте; Present Perfect Continuous добавляет «историю» — сколько времени это уже длится.',
        pairA: {
          en: 'It’s raining.',
          ru: 'Идёт дождь (просто факт на сейчас).',
        },
        pairB: {
          en: 'It’s been raining since 6 AM.',
          ru: 'Дождь идёт с 6 утра (длительность от прошлого к настоящему).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Глаголы состояния (know, believe, own, hate, understand) НЕ ставятся в Present Perfect Continuous! Нельзя сказать *I’ve been knowing him for 5 years* — только «I’ve known him for 5 years».',
      'Глаголы live и work могут использоваться в обеих формах (have lived / have been living) почти без разницы, но Continuous звучит чуть более временно и живо, а Simple — более постоянно.',
      'В отрицаниях Present Perfect Continuous звучит редко и неестественно для обозначения «я давно этого не делал»: вместо *I haven’t been playing CS for a year* носители скажут «I haven’t played CS for a year» (Present Perfect).',
      'В живой речи «have been» и «has been» почти всегда стягиваются: I’ve been (/aɪv bɪn/), she’s been (/ʃiːz bɪn/). Не путайте «she’s been» (she has been) с «she’s» (she is).',
    ],
  },

  past_simple: {
    id: 'past_simple',
    deepLogicRu:
      'Past Simple — это «закрытая папка» в прошлом. Главное условие для его выбора — действие полностью отрезано от настоящего: время его совершения закончилось (yesterday, last week, in 2020, 5 minutes ago) или из контекста очевидно, что эпизод завершён. Важный миф из школы: многие думают, что если действие длилось долго (три часа, пять лет), то нужен Continuous. Это неправда! Простая длительность в прошлом («Я играл 5 часов вчера», «Он жил в Берлине два года») — это стопроцентный Past Simple, потому что вы подводите итог закрытому отрезку времени.',
    allUses: [
      {
        titleRu: 'Завершённые единичные события в прошлом',
        explanationRu:
          'Факты и действия, которые случились и закончились в известный или подразумеваемый момент прошлого.',
        examples: [
          {
            en: 'I bought a new monitor during the Black Friday sale.',
            ru: 'Я купил новый монитор на распродаже в Чёрную пятницу.',
          },
          {
            en: 'Did you see the trailer they dropped at the Game Awards?',
            ru: 'Ты видел трейлер, который они выкатили на Game Awards?',
          },
        ],
      },
      {
        titleRu: 'Цепочка последовательных действий (нарратив)',
        explanationRu:
          'Когда вы рассказываете историю шаг за шагом: сначала сделал одно, потом второе, затем третье — все глаголы идут в Past Simple.',
        examples: [
          {
            en: 'I booted up my PC, opened Figma, and realized I forgot to save the file.',
            ru: 'Я включил комп, открыл Figma и понял, что забыл сохранить файл.',
          },
          {
            en: 'She grabbed her headphones, hopped on the subway, and listened to a podcast.',
            ru: 'Она схватила наушники, запрыгнула в метро и послушала подкаст.',
          },
        ],
      },
      {
        titleRu: 'Завершённая длительность в прошлом (с for)',
        explanationRu:
          'Даже если действие длилось часами или годами, но оно закончилось в прошлом и не служит фоном для другого события, используется Past Simple.',
        examples: [
          {
            en: 'We played Elden Ring for six hours yesterday without taking a break.',
            ru: 'Мы вчера играли в Elden Ring шесть часов без перерыва.',
          },
          {
            en: 'He worked at that startup for three years before moving to another team.',
            ru: 'Он проработал в том стартапе три года, прежде чем перешёл в другую команду.',
          },
        ],
      },
      {
        titleRu: 'Прошлые привычки и состояния, которых больше нет',
        explanationRu:
          'То, что вы регулярно делали раньше (часто с always, usually, every summer — как альтернатива used to).',
        examples: [
          {
            en: 'Back in high school, I watched anime till 3 AM every single night.',
            ru: 'В старшей школе я смотрел аниме до трёх ночи каждый божий день.',
          },
          {
            en: 'We always met at that tiny coffee shop near the campus.',
            ru: 'Мы всегда встречались в той маленькой кофейне рядом с кампусом.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Past Simple vs Present Perfect (закрытый эпизод vs связь с настоящим)',
        explanationRu:
          'Как только появляется маркер закрытого прошлого (yesterday, ago, when I was a kid) — ставим Past Simple. Если важно лишь «уже сделано / есть опыт» без даты — Present Perfect.',
        pairA: {
          en: 'I finished the assignment an hour ago.',
          ru: 'Я закончил задание час назад (указано конкретное время в прошлом).',
        },
        pairB: {
          en: 'I’ve finished the assignment—we can submit it now.',
          ru: 'Я закончил задание — можем сдавать прямо сейчас (важен текущий результат).',
        },
      },
      {
        vsTitleRu: 'Past Simple vs Past Continuous (факт/длительность целиком vs стоп-кадр в процессе)',
        explanationRu:
          'Past Simple называет действие целиком как завершённый блок (даже с «5 часов»). Past Continuous вырезает стоп-кадр внутри процесса.',
        pairA: {
          en: 'I studied for four hours yesterday.',
          ru: 'Я занимался четыре часа вчера (итог закрытого дня — Past Simple).',
        },
        pairB: {
          en: 'At 8 PM yesterday, I was studying for my exam.',
          ru: 'Вчера в 8 вечера я как раз готовился к экзамену (в этой точке процесс шёл).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'В вопросах и отрицаниях с did / didn’t смысловой глагол возвращается в начальную форму (V1): «Did you *go*?» (не *Did you went?*), «I didn’t *know*» (не *didn’t knew*).',
      'Орфография -ed: согласная + y → -ied (tried, studied), но гласная + y → -ed (played); удвоение конечной согласной в ударном закрытом слоге (stopped, planned, но visited).',
      'Вопросы к подлежащему обходятся без did: «Who *broke* the build?» (а не *Who did break?*), «What *happened* in the last episode?».',
      'Уточнение времени в прошлом всегда требует Past Simple, даже если период кажется недавним: «in the morning» (если уже вечер) или «just now» («минуту назад») чаще идут в Past Simple.',
    ],
  },

  past_continuous: {
    id: 'past_continuous',
    deepLogicRu:
      'Самое живучее школьное заблуждение: «Past Continuous нужен, когда действие в прошлом длилось долго». Это неверно! Фраза «Я играл 5 часов вчера» — это Past Simple («I played for 5 hours yesterday»), потому что здесь просто констатируется факт завершённой длительности. Past Continuous работает иначе: это «стоп-кадр в процессе». Мы переносимся в конкретную секунду или отрезок прошлого и видим, что действие было в самом разгаре — не началось и не закончилось в эту точку, а именно текло вокруг неё. Поэтому Past Continuous идеально описывает фон, который перебило короткое событие, два параллельных процесса (while), раздражающие привычки в прошлом (always) или ситуации, где вы намеренно подчёркиваете, что «весь вечер торчали в процессе».',
    allUses: [
      {
        titleRu: 'Процесс в конкретный момент прошлого (стоп-кадр)',
        explanationRu:
          'В указанную секунду или час (at 9 PM yesterday, at midnight, this time last week) действие уже началось, но ещё не завершилось.',
        examples: [
          {
            en: 'At 11 PM last night, I was still debugging that weird CSS bug.',
            ru: 'Вчера в 11 вечера я всё ещё дебажил тот странный баг в CSS.',
          },
          {
            en: 'What were you doing when the power went out?',
            ru: 'Что ты делал в тот момент, когда вырубили свет?',
          },
        ],
      },
      {
        titleRu: 'Фоновый процесс, прерванный коротким событием',
        explanationRu:
          'Длинное фоновое действие идёт в Past Continuous, а внезапное событие, которое его перебило или случилось посреди него, — в Past Simple.',
        examples: [
          {
            en: 'I was streaming on Twitch when my cat stepped on the power strip.',
            ru: 'Я стримил на Twitch, когда мой кот наступил на сетевой фильтр.',
          },
          {
            en: 'We were walking out of the cinema when it suddenly started pouring.',
            ru: 'Мы выходили из кинотеатра, когда внезапно хлынул ливень.',
          },
        ],
      },
      {
        titleRu: 'Два параллельных процесса одновременно (while)',
        explanationRu:
          'Когда два длительных действия идут синхронно бок о бок в один и тот же период прошлого.',
        examples: [
          {
            en: 'While I was rendering the video, my laptop fans were sounding like a jet engine.',
            ru: 'Пока я рендерил видео, кулеры ноута гудели как реактивный двигатель.',
          },
          {
            en: 'She was taking notes on her iPad while the professor was explaining the algorithm.',
            ru: 'Она делала заметки на iPad, пока преподаватель объяснял алгоритм.',
          },
        ],
      },
      {
        titleRu: 'Раздражающие привычки в прошлом (always / constantly)',
        explanationRu:
          'Аналог Present Continuous для прошлого: подчёркивает, что чьё-то регулярное поведение раньше сильно бесило или удивляло.',
        examples: [
          {
            en: 'My old roommate was always blasting music at 2 AM before exams.',
            ru: 'Мой бывший сосед вечно врубал музыку на полную в два ночи перед экзаменами.',
          },
          {
            en: 'Back then, that app was constantly crashing after every update.',
            ru: 'Тогда это приложение постоянно вылетало после каждого обновления.',
          },
        ],
      },
      {
        titleRu: 'Вежливые и осторожные просьбы (в настоящем!)',
        explanationRu:
          'На уровне B2–C1 Past Continuous с глаголами wonder, hope, think звучит мягче и вежливее, чем Present Simple, даже когда вы говорите о сейчас.',
        examples: [
          {
            en: 'I was wondering if you could review my pull request today.',
            ru: 'Я хотел спросить (мне было интересно), не мог бы ты глянуть мой PR сегодня?',
          },
          {
            en: 'We were hoping to get your feedback before Friday’s deadline.',
            ru: 'Мы надеялись получить твой фидбек до пятничного дедлайна.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Past Continuous vs Past Simple (просто длительность vs стоп-кадр)',
        explanationRu:
          'Слова «5 hours» или «2 years» сами по себе НЕ делают время Continuous. Если вы подводите итог, сколько длилось действие — это Past Simple. Continuous нужен, если вы погружаетесь внутрь процесса (или подчёркиваете, что всё время было занято им).',
        pairA: {
          en: 'I played Valorant for five hours yesterday.',
          ru: 'Я играл в Valorant пять часов вчера (простой факт длительности в прошлом).',
        },
        pairB: {
          en: 'I was playing Valorant at 9 PM when my friend texted me.',
          ru: 'Я был в процессе игры в Valorant в 9 вечера, когда мне написал друг.',
        },
      },
      {
        vsTitleRu: 'When + Past Simple vs When + Past Continuous (последовательность vs пересечение)',
        explanationRu:
          'Два Past Simple с when показывают цепочку («сначала А, потом Б»). Past Continuous + Past Simple показывают, что А уже шло, когда случилось Б.',
        pairA: {
          en: 'When my friend arrived, we ordered pizza.',
          ru: 'Когда друг пришёл, мы заказали пиццу (сначала пришёл, потом заказали).',
        },
        pairB: {
          en: 'When my friend arrived, we were ordering pizza.',
          ru: 'Когда друг пришёл, мы как раз заказывали пиццу (процесс уже шёл в момент его прихода).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'НЕ путайте длительность с процессом: «I lived in Moscow for 10 years» (Past Simple — факт), а не *I was living for 10 years*. Continuous с «all day / all evening» допустим только тогда, когда вы хотите подчеркнуть непрерывную суету и атмосферу («I was working all day and didn’t even check my phone»).',
      'Глаголы состояния (know, want, believe, have = владеть) не ставятся в Past Continuous, даже если ситуация была «в моменте»: «When I saw him, I *knew* (не *was knowing*) something was wrong».',
      '«When» обычно стоит перед коротким действием (Past Simple), а «While» — перед длительным (Past Continuous). Ставить «while» перед мгновенным действием вроде *while the glass broke* — ошибка.',
      'Если в прошлом два коротких действия произошли одновременно или одно за другим, оба идут в Past Simple: «I clicked the link and the page froze».',
    ],
  },
};
