import type { DetailedTopicTheory } from '../detailedTheoryGuides';

export const PART2_THEORY: Record<string, DetailedTopicTheory> = {
  past_perfect: {
    id: 'past_perfect',
    deepLogicRu:
      'Past Perfect (had + V3) — это «прошедшее в квадрате», или точка отсчёта назад из прошлого. Носители используют его не просто потому, что событие случилось давно, а чтобы показать, что одно действие уже завершилось до другого момента или события в прошлом. Если хронология и так очевидна из порядка слов или союзов before / after, Past Perfect часто становится факультативным и его спокойно заменяют на Past Simple. Но как только вы нарушаете прямой порядок событий (флешбэк), подводите итог к прошлому моменту или объясняете причину того, что увидели в прошлом, Past Perfect становится обязательным.',
    allUses: [
      {
        titleRu: 'Действие, завершившееся до другого события в прошлом',
        explanationRu:
          'Базовый сценарий: сначала произошло действие А (Past Perfect), а затем действие Б (Past Simple). Это особенно важно в рассказах, когда вы «отматываете» время назад.',
        examples: [
          {
            en: 'When I joined the Discord voice channel, my teammates had already started the match.',
            ru: 'Когда я зашёл в голосовой канал в Discord, мои тиммейты уже начали матч.',
          },
          {
            en: 'She realized she had forgotten to save the project file only after her laptop crashed.',
            ru: 'Она поняла, что забыла сохранить файл проекта, только после того как её ноутбук завис.',
          },
        ],
      },
      {
        titleRu: 'Результат или опыт к определённому моменту в прошлом (by + время)',
        explanationRu:
          'С маркерами вроде by 10 p.m., by the end of the semester, by that time мы фиксируем итог, который уже был достигнут к прошлой отсечке.',
        examples: [
          {
            en: 'By the time the stream ended, the YouTuber had raised over ten thousand dollars for charity.',
            ru: 'К моменту окончания стрима ютубер уже собрал больше десяти тысяч долларов на благотворительность.',
          },
          {
            en: 'I had finished all three lab reports by Friday night, so the weekend was completely free.',
            ru: 'Я закончил все три лабораторные к вечеру пятницы, так что выходные были полностью свободны.',
          },
        ],
      },
      {
        titleRu: 'Причина состояния или эмоции в прошлом',
        explanationRu:
          'Часто Past Perfect объясняет, почему в прошлом возникла та или иная ситуация или реакция (после because, as, или просто по смыслу).',
        examples: [
          {
            en: 'He was hyped because he had finally beaten the final boss on nightmare difficulty.',
            ru: 'Он был на диком подъёме, потому что наконец прошёл финального босса на кошмарной сложности.',
          },
          {
            en: 'The server went down because someone had pushed an untested hotfix straight to production.',
            ru: 'Сервер лёг, потому что кто-то залил непроверенный хотфикс прямо в прод.',
          },
        ],
      },
      {
        titleRu: 'Неосуществившиеся планы и сожаления (hardly / no sooner, third conditional)',
        explanationRu:
          'На уровне B2–C1 Past Perfect используется в инверсии «едва… как» (hardly… when / no sooner… than), а также в нереальных условиях прошлого (If I had known…).',
        examples: [
          {
            en: 'No sooner had I launched the game than a 40 GB update popped up.',
            ru: 'Не успел я запустить игру, как вылезло обновление на 40 гигабайт.',
          },
          {
            en: 'If we had booked the concert tickets earlier, we wouldn’t have paid triple the price.',
            ru: 'Если бы мы забронировали билеты на концерт раньше, нам бы не пришлось платить втридорога.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Past Simple vs Past Perfect',
        explanationRu:
          'Past Simple описывает последовательную цепочку событий одно за другим (сначала А, потом Б). Past Perfect «прыгает» назад из точки в прошлом (когда наступило Б, А уже было позади).',
        pairA: {
          en: 'When I opened the fridge, someone ate the last slice of pizza.',
          ru: 'Неестественно: звучит так, будто кто-то съел пиццу прямо у меня на глазах в момент открытия.',
        },
        pairB: {
          en: 'When I opened the fridge, someone had already eaten the last slice of pizza.',
          ru: 'Когда я открыл холодильник, кто-то уже съел последний кусок пиццы (до этого момента).',
        },
      },
      {
        vsTitleRu: 'Past Perfect с before / after vs упрощение до Past Simple',
        explanationRu:
          'Слова before и after сами по себе однозначно задают порядок событий, поэтому носители часто используют Past Simple в обеих частях, хотя Past Perfect грамматически безупречен.',
        pairA: {
          en: 'After I had watched the season finale, I muted all anime spoilers on Twitter.',
          ru: 'После того как я досмотрел финал сезона, я замьютил все спойлеры по аниме в Твиттере (подчёркнута завершённость).',
        },
        pairB: {
          en: 'After I watched the season finale, I muted all anime spoilers on Twitter.',
          ru: 'После того как я посмотрел финал сезона, я замьютил спойлеры (нейтрально и очень часто в речи).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Сокращение ’d — ловушка: I’d gone — это I had gone (Past Perfect, после ’d стоит V3), а I’d go — это I would go (после ’d стоит инфинитив).',
      'Не используйте Past Perfect просто для «очень давнего прошлого». Если есть только одно событие («в 2015 году я переехал»), нужен обычный Past Simple, даже если это было сто лет назад.',
      'С глаголами состояния (know, have, be, own) Past Perfect также показывает длительность до точки в прошлом: «We had known each other for years before we met offline».',
      'В косвенной речи Present Perfect и Past Simple при сдвиге времён обычно переходят в Past Perfect: «I lost my AirPods» → He said he had lost his AirPods.',
    ],
  },

  past_perfect_continuous: {
    id: 'past_perfect_continuous',
    deepLogicRu:
      'Past Perfect Continuous (had been + V-ing) — это длительность или «разогрев» процесса, который тянулся вплоть до определённого момента в прошлом. Если Past Perfect фиксирует голый факт завершения («сделал 5 заданий»), то Past Perfect Continuous погружает нас в сам процесс («сидел над ними три часа подряд и поэтому выдохся»). Действие могло либо только что закончиться к той прошлой точке, либо ещё продолжаться в тот момент — главное, что виден накопившийся результат или усталость от процесса.',
    allUses: [
      {
        titleRu: 'Длительность действия до момента в прошлом (for / since)',
        explanationRu:
          'Показывает, как долго что-то уже происходило к моменту, когда случилось другое прошлое событие.',
        examples: [
          {
            en: 'They had been grinding ranked matches for five hours before they finally hit Diamond.',
            ru: 'Они гриндили рейтинговые матчи пять часов подряд, прежде чем наконец взяли Алмаз.',
          },
          {
            en: 'I had been waiting in the Discord lobby since 7 p.m. when the raid leader finally showed up.',
            ru: 'Я ждал в лобби Discord с семи вечера, когда рейд-лидер наконец появился.',
          },
        ],
      },
      {
        titleRu: 'Видимая причина физического состояния или следы процесса в прошлом',
        explanationRu:
          'Мы видим следствие в прошлом (усталость, красные глаза, мокрый асфальт) и объясняем его тем, что до этого долго длился процесс.',
        examples: [
          {
            en: 'My eyes were hurting because I had been editing YouTube Shorts all night without a break.',
            ru: 'У меня болели глаза, потому что я всю ночь без перерыва монтировал YouTube Shorts.',
          },
          {
            en: 'The laptop fans were screaming because the neural network had been training for hours.',
            ru: 'Вентиляторы ноутбука ревели, потому что нейросеть обучалась уже несколько часов.',
          },
        ],
      },
      {
        titleRu: 'Повторяющиеся действия до переломного момента в прошлом',
        explanationRu:
          'Подчёркивает серию попыток или регулярное действие, которое длилось какой-то период до развязки.',
        examples: [
          {
            en: 'She had been trying to fix that CSS bug all morning before a teammate spotted the missing semicolon.',
            ru: 'Она всё утро пыталась починить этот баг в CSS, пока коллега не заметил пропущенную точку с запятой.',
          },
          {
            en: 'We had been saving up for a new GPU for months when the price suddenly doubled.',
            ru: 'Мы несколько месяцев копили на новую видеокарту, когда цена внезапно выросла вдвое.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Past Perfect Continuous vs Past Perfect',
        explanationRu:
          'Past Perfect Continuous фокусируется на продолжительности и самом процессе («как долго?»), а Past Perfect — на завершённом результате и количестве («сколько / что уже сделано?»).',
        pairA: {
          en: 'He had been binge-watching that anime all weekend, so he looked like a zombie on Monday.',
          ru: 'Он смотрел это аниме запоем все выходные, поэтому в понедельник выглядел как зомби (важен сам процесс).',
        },
        pairB: {
          en: 'He had watched all 24 episodes by Sunday night, so he had nothing left for Monday.',
          ru: 'Он посмотрел все 24 серии к вечеру воскресенья, так что на понедельник ничего не осталось (важен итог).',
        },
      },
      {
        vsTitleRu: 'Past Continuous vs Past Perfect Continuous',
        explanationRu:
          'Past Continuous просто показывает срез момента в прошлом («что делал в 8 вечера?»), без указания, сколько времени это уже длилось до того. Past Perfect Continuous обязательно считает «пробег» процесса до этой точки.',
        pairA: {
          en: 'When the Wi-Fi died, I was downloading a new patch.',
          ru: 'Когда пропал Wi-Fi, я скачивал новый патч (просто факт процесса в тот момент).',
        },
        pairB: {
          en: 'When the Wi-Fi died, I had been downloading that patch for two hours at 99%.',
          ru: 'Когда пропал Wi-Fi, я качал этот патч уже два часа, и он был на 99% (обидно за потраченное время).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Глаголы состояния (know, love, want, believe, own, be) не ставятся в Continuous: вместо ❌ had been knowing используйте обычный Past Perfect — «I had known him for years».',
      'Если вы называете конкретное количество раз или завершённых объектов (three times, five emails, 100 pages), почти всегда нужен Past Perfect, а не Continuous.',
      'В отрицаниях фокус обычно сдвигается на факт отсутствия действия, поэтому вместо «hadn’t been doing» носители чаще выбирают Past Perfect: «I hadn’t slept for two days».',
    ],
  },

  future_simple: {
    id: 'future_simple',
    deepLogicRu:
      'Future Simple (will + V1) — это не просто «любое будущее», как часто учат в школе. Для носителя will — это прежде всего решение, принятое прямо сейчас в момент речи, личное мнение/прогноз («я думаю, так будет»), обещание или готовность помочь. Когда у человека уже есть готовый план или билет в кармане, он обычно избегает will и выбирает going to или Present Continuous. Зато когда нужно мгновенно отреагировать на ситуацию («Ой, я сейчас открою дверь!») или сделать предсказание из головы без очевидных улик — will звучит максимально естественно.',
    allUses: [
      {
        titleRu: 'Спонтанные решения в момент речи',
        explanationRu:
          'Вы ничего не планировали заранее — идея или реакция возникла прямо в секунду разговора.',
        examples: [
          {
            en: 'Oh, your mic is muted? Wait, I’ll send you the audio settings screenshot in Discord.',
            ru: 'Ой, у тебя микрофон выключен? Погоди, я сейчас скину тебе скрин настроек звука в Discord.',
          },
          {
            en: 'The coffee machine is broken again. Fine, I’ll just order an iced latte on the app.',
            ru: 'Кофемашина опять сломалась. Ладно, тогда просто закажу айс-латте в приложении.',
          },
        ],
      },
      {
        titleRu: 'Личные прогнозы, мнения и ожидания (I think, probably, maybe)',
        explanationRu:
          'Когда мы опираемся не на физические улики перед глазами, а на собственный опыт, интуицию или предположение.',
        examples: [
          {
            en: 'I think the new episode of that sci-fi series will break all streaming records.',
            ru: 'Думаю, новая серия этого сай-фай сериала побьёт все рекорды стриминга.',
          },
          {
            en: 'Don’t worry, the professor will probably upload the lecture slides tonight.',
            ru: 'Не переживай, преподаватель, скорее всего, загрузит слайды лекции сегодня вечером.',
          },
        ],
      },
      {
        titleRu: 'Обещания, предложения помощи, отказы и угрозы',
        explanationRu:
          'Вся эмоциональная «волевая» зона языка: клятва, помощь, категорический отказ (won’t = не хочет/отказывается) или предупреждение.',
        examples: [
          {
            en: 'I promise I won’t spoil the ending of the movie for you.',
            ru: 'Обещаю, я не буду спойлерить тебе концовку фильма.',
          },
          {
            en: 'My phone won’t charge properly—maybe the USB-C port is full of dust.',
            ru: 'Мой телефон никак не хочет заряжаться — наверное, порт USB-C забился пылью.',
          },
        ],
      },
      {
        titleRu: 'Неизбежные факты о будущем и условные предложения 1 типа',
        explanationRu:
          'Вещи, которые произойдут объективно (возраст, дата, погода в прогнозе), а также главная часть First Conditional.',
        examples: [
          {
            en: 'If you don’t back up your SSD, you’ll regret it sooner or later.',
            ru: 'Если не сделаешь бэкап SSD, рано или поздно пожалеешь.',
          },
          {
            en: 'Next semester will start on September 1st whether we’re ready or not.',
            ru: 'Следующий семестр начнётся 1 сентября, готовы мы или нет.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Future Simple (will) vs be going to',
        explanationRu:
          'Will — решение «с колёс» или мнение; going to — решение уже было принято до разговора, либо прогноз основан на явных признаках прямо сейчас.',
        pairA: {
          en: 'Wait, there’s no milk left? I’ll grab some on my way home.',
          ru: 'Что, молока не осталось? Сейчас захвачу по пути домой (решил только что).',
        },
        pairB: {
          en: 'I’m going to grab some milk after class—it’s on my shopping list.',
          ru: 'Я собираюсь купить молока после пар — оно у меня в списке покупок (план был заранее).',
        },
      },
      {
        vsTitleRu: 'Present Simple vs Present Perfect в придаточном времени',
        explanationRu:
          'После союзов when, as soon as, until, before, after, if носители НЕ ставят will — используется Present Simple, а чтобы подчеркнуть полную завершённость к моменту главного действия — Present Perfect.',
        pairA: {
          en: 'I’ll text you as soon as the render finishes.',
          ru: 'Я напишу тебе, как только рендер закончится (верно: Present Simple после as soon as).',
        },
        pairB: {
          en: 'I’ll text you as soon as the render has finished.',
          ru: 'Я напишу тебе, как только рендер полностью завершится (Present Perfect в придаточном подчёркивает полную завершённость; will здесь не ставится).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'В разговорной речи will почти всегда сокращается до ’ll (I’ll, she’ll, it’ll), а will not — до won’t. Полное «I will» звучит как особое ударение или твёрдая решимость.',
      'Для предложений помощи в вопросах с I / we вместо will используют Shall: «Shall I share my screen?» (Мне расшарить экран?), а не ❌ Will I share my screen?.',
      'Won’t часто означает не будущее время, а «упрямый отказ» в настоящем — даже для техники: «The app won’t open» (Приложение ни в какую не открывается).',
      'После will никогда не добавляется -s (he will goes — ошибка) и не ставится частица to (will to go — ошибка).',
    ],
  },

  future_going_to: {
    id: 'future_going_to',
    deepLogicRu:
      'Конструкция be going to (в разговорной речи часто gonna) выражает уже созревшее намерение или неизбежность, которую видно невооружённым глазом. Если will — это искра момента или гипотеза, то going to — это «вектор уже задан». Вы либо уже приняли решение до начала диалога («я собираюсь переустановить Windows на выходных»), либо смотрите на факты прямо перед собой и понимаете, к чему всё идёт («глянь на эти тучи — сейчас ливанёт»).',
    allUses: [
      {
        titleRu: 'Заранее принятые планы и личные намерения',
        explanationRu:
          'Вы обдумали это до момента разговора, даже если ещё не купили билеты и не назначили точное время.',
        examples: [
          {
            en: 'I’m going to build a new gaming PC once the next-gen graphics cards drop.',
            ru: 'Я собираюсь собрать новый игровой ПК, как только выйдут видеокарты нового поколения.',
          },
          {
            en: 'Are you going to watch the new anime season tonight, or are you saving it for the weekend?',
            ru: 'Ты собираешься смотреть новый сезон аниме сегодня вечером или прибережёшь на выходные?',
          },
        ],
      },
      {
        titleRu: 'Прогноз на основе очевидных признаков в настоящем',
        explanationRu:
          'Вы видите, слышите или чувствуете причину прямо сейчас, и результат кажется почти неизбежным.',
        examples: [
          {
            en: 'Look at that ping spike—we’re going to lose this teamfight for sure!',
            ru: 'Посмотри на этот скачок пинга — мы точно проиграем этот тимфайт!',
          },
          {
            en: 'Your battery is at 2% and you don’t have a power bank; your phone is going to die any second.',
            ru: 'У тебя 2% заряда и нет пауэрбанка; телефон сядет с секунды на секунду.',
          },
        ],
      },
      {
        titleRu: 'Твёрдая решимость или предупреждение',
        explanationRu:
          'Когда говорящий хочет подчеркнуть, что от своего намерения не отступит, или предупреждает о последствиях.',
        examples: [
          {
            en: 'I’m not going to rewrite this entire essay from scratch just because the template changed.',
            ru: 'Я не собираюсь переписывать всё это эссе с нуля только из-за того, что поменялся шаблон.',
          },
          {
            en: 'Watch out! You’re going to spill your energy drink all over the mechanical keyboard.',
            ru: 'Осторожнее! Сейчас разольёшь энергетик прямо на механическую клавиатуру.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'be going to vs Present Continuous для будущего',
        explanationRu:
          'Be going to — это намерение в голове («хочу и планирую это сделать»). Present Continuous — это уже зафиксированная договорённость с людьми, бронь или запись в календаре.',
        pairA: {
          en: 'I’m going to meet my study group this week to prep for the exam.',
          ru: 'Я собираюсь встретиться со своей учебной группой на этой неделе (намерение, время ещё не закреплено).',
        },
        pairB: {
          en: 'I’m meeting my study group at 4 p.m. in the campus library.',
          ru: 'Я встречаюсь со своей учебной группой в 4 часа в библиотеке кампуса (уже договорились).',
        },
      },
      {
        vsTitleRu: 'be going to vs Future Simple (will) в прогнозах',
        explanationRu:
          'Если прогноз вытекает из видимых улик прямо сейчас — выбираем going to. Если это просто ваше мнение, вера или рассуждение («я думаю, лет через пять…») — выбираем will.',
        pairA: {
          en: 'Look at the dark clouds—it’s going to rain in ten minutes.',
          ru: 'Посмотри на чёрные тучи — через десять минут пойдёт дождь (улики перед глазами).',
        },
        pairB: {
          en: 'I think it will rain a lot this autumn.',
          ru: 'Думаю, этой осенью будет много дождей (общее мнение, предположение).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'В неформальной речи и переписке going to звучит как gonna («I’m gonna stream tonight»), но в официальных письмах, эссе и на экзаменах нужно писать полностью — going to.',
      'С глаголами движения go и come носители обычно избегают громоздкого «going to go / going to come» и заменяют его на Present Continuous: «I’m going to the cinema tonight» вместо «I’m going to go…».',
      'Не забывайте глагол be (am / is / are) перед going to: ❌ I going to play — частая ошибка.',
      'Прошедшая форма «was / were going to» используется для несостоявшихся планов: «I was going to call you, but my Wi-Fi cut out» (Я собирался тебе позвонить, но вырубился Wi-Fi).',
    ],
  },

  future_continuous: {
    id: 'future_continuous',
    deepLogicRu:
      'Future Continuous (will be + V-ing) — это «стоп-кадр» в будущем. Вы мысленно переноситесь в конкретный момент завтра или через неделю и описываете, что в эту самую секунду будет в самом разгаре. Но у этого времени есть и вторая, не менее важная функция в живом английском: с его помощью задают вежливые, ненавязчивые вопросы о чужих планах. Вопрос «Will you be using your tablet?» звучит мягче и тактичнее, чем прямолинейный «Will you use your tablet?», потому что вы просто интересуетесь ходом событий, а не давите на человека.',
    allUses: [
      {
        titleRu: 'Действие в процессе в конкретный момент будущего',
        explanationRu:
          'Как Past Continuous, только впереди: к указанному часу или событию действие уже начнётся и ещё не закончится.',
        examples: [
          {
            en: 'This time tomorrow, I’ll be flying to Tokyo and binge-watching downloaded anime on the plane.',
            ru: 'Завтра в это же время я буду лететь в Токио и смотреть скачанное аниме в самолёте.',
          },
          {
            en: 'Don’t call me at 8 p.m.—I’ll be streaming the tournament finals on Twitch.',
            ru: 'Не звони мне в восемь вечера — я буду стримить финал турнира на Twitch.',
          },
        ],
      },
      {
        titleRu: 'Вежливые и тактичные вопросы о планах собеседника',
        explanationRu:
          'Когда вы хотите что-то попросить, одолжить или подстроиться под чужой график, Future Continuous убирает ощущение требования или допроса.',
        examples: [
          {
            en: 'Will you be using your drawing tablet tonight, or can I borrow it for an hour?',
            ru: 'Ты будешь пользоваться графическим планшетом сегодня вечером или я могу взять его на часик?',
          },
          {
            en: 'Will you be heading past the coffee shop on your way back to the dorm?',
            ru: 'Ты случайно не будешь проходить мимо кофейни по дороге обратно в общагу?',
          },
        ],
      },
      {
        titleRu: 'Событие, которое произойдёт естественным ходом вещей (как часть рутины)',
        explanationRu:
          'Подчёркивает, что ничего специально придумывать не нужно — так всё равно сложится по расписанию или привычке.',
        examples: [
          {
            en: 'I’ll be seeing Alex in the Discord server later anyway, so I can pass on your message.',
            ru: 'Я всё равно позже пересекусь с Алексом в Discord, так что могу передать твоё сообщение.',
          },
          {
            en: 'The developers will be releasing weekly balance patches throughout the whole season.',
            ru: 'Разработчики будут выпускать еженедельные балансные патчи на протяжении всего сезона.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Future Simple vs Future Continuous',
        explanationRu:
          'Future Simple называет факт или решение («сделаю»), а Future Continuous показывает процесс в разгаре («буду делать в тот момент») либо мягкий запрос без давления.',
        pairA: {
          en: 'Will you help me debug this Python script? — Yes, I’ll look at it after lunch.',
          ru: 'Поможешь мне отдебажить этот скрипт на Python? — Да, посмотрю после обеда (просьба и решение).',
        },
        pairB: {
          en: 'At 2 p.m. I’ll be debugging this Python script, so please don’t schedule any calls.',
          ru: 'В два часа дня я буду дебажить этот скрипт, так что, пожалуйста, не ставьте мне созвоны (процесс в моменте).',
        },
      },
      {
        vsTitleRu: 'Present Continuous (для будущего) vs Future Continuous',
        explanationRu:
          'Present Continuous говорит о договорённости («что я делаю завтра вечером»). Future Continuous фокус делает именно на срезе времени или на том, что событие случится «само собой» по расписанию.',
        pairA: {
          en: 'I’m taking my driving test on Friday morning.',
          ru: 'Я сдаю экзамен по вождению в пятницу утром (зафиксированный план).',
        },
        pairB: {
          en: 'At 10 a.m. on Friday, I’ll be taking my driving test, so wish me luck!',
          ru: 'В пятницу в 10 утра я как раз буду сдавать экзамен по вождению, так что пожелай мне удачи!',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Глаголы состояния (know, want, believe, own, remember) в Future Continuous не используются: вместо ❌ I’ll be knowing говорите «I’ll know».',
      'Как и с обычным will, в придаточных времени после when / while / as soon as Future Continuous не ставят: «While I’m streaming, don’t spam the chat» (❌ while I’ll be streaming).',
      'Не путайте с модальным предположением о настоящем: фраза «She’ll be sleeping right now» иногда значит «Она, наверное, сейчас спит» — это естественное употребление will be V-ing для догадки о текущем моменте.',
    ],
  },

  future_perfect: {
    id: 'future_perfect',
    deepLogicRu:
      'Future Perfect (will have + V3) — это «взгляд назад из будущего». Вы ставите в будущем конкретный дедлайн или точку (к пятнице, к моменту твоего приезда, к концу года) и говорите, что к этой черте действие уже будет полностью завершено. В русском мы обычно переводим его словами «уже сделаю / уже закончу / успею». Если Future Continuous ловит процесс посередине, то Future Perfect фиксирует готовый результат до наступления дедлайна.',
    allUses: [
      {
        titleRu: 'Завершение действия к определённому сроку в будущем (by + время)',
        explanationRu:
          'Самый частый сценарий с маркерами by Friday, by midnight, by the end of the month, by 2030.',
        examples: [
          {
            en: 'By the end of this week, I’ll have finished editing all the gameplay footage for the new video.',
            ru: 'К концу этой недели я уже закончу монтировать весь геймплей для нового ролика.',
          },
          {
            en: 'The servers will have migrated to the new cloud cluster by 6 a.m. tomorrow.',
            ru: 'Серверы уже переедут на новый облачный кластер к шести утра завтрашнего дня.',
          },
        ],
      },
      {
        titleRu: 'Действие завершится до другого будущего события (by the time / before)',
        explanationRu:
          'Показывает, что к моменту начала события Б (в Present Simple) событие А уже останется позади.',
        examples: [
          {
            en: 'By the time you get home from uni, the food delivery will have arrived.',
            ru: 'К тому времени, как ты вернёшься из университета, доставка еды уже приедет.',
          },
          {
            en: 'Don’t worry—we’ll have fixed the critical bug before the client sees the demo.',
            ru: 'Не переживай — мы успеем починить критический баг до того, как клиент увидит демо.',
          },
        ],
      },
      {
        titleRu: 'Предположение о том, что уже произошло к настоящему моменту',
        explanationRu:
          'На уровне B2–C1 will have + V3 часто выражает уверенную догадку о прошлом/настоящем («наверняка уже…»).',
        examples: [
          {
            en: 'You’ll have heard by now that the studio delayed the game release until next year.',
            ru: 'Ты наверняка уже слышал, что студия перенесла релиз игры на следующий год.',
          },
          {
            en: 'He hasn’t replied on Discord yet, so he’ll have already gone to sleep.',
            ru: 'Он ещё не ответил в Discord, значит, скорее всего, уже лёг спать.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Future Simple vs Future Perfect',
        explanationRu:
          'Future Simple просто сообщает, что действие случится («я сделаю это в пятницу»). Future Perfect гарантирует, что к пятнице оно уже будет готово.',
        pairA: {
          en: 'I’ll submit the coursework on Friday.',
          ru: 'Я сдам курсовую в пятницу (само действие в пятницу).',
        },
        pairB: {
          en: 'I’ll have submitted the coursework by Friday.',
          ru: 'Я уже сдам курсовую к пятнице (в пятницу она точно будет сдана).',
        },
      },
      {
        vsTitleRu: 'Future Perfect vs Future Continuous',
        explanationRu:
          'Future Perfect — «дело сделано к точке»; Future Continuous — «дело в самом разгаре в эту точку».',
        pairA: {
          en: 'By 9 p.m., I’ll have watched the whole season.',
          ru: 'К девяти вечера я уже досмотрю весь сезон (буду свободен).',
        },
        pairB: {
          en: 'At 9 p.m., I’ll be watching the season finale.',
          ru: 'В девять вечера я как раз буду смотреть финал сезона (ещё в процессе).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'После by the time, when, before, until вместо `will` используются времена группы Present (Present Simple, Present Perfect или Present Continuous): «By the time the stream starts…» / «By the time you’ve finished…» (❌ by the time the stream will start).',
      'Предлог by (к какому-то моменту) — главный спутник Future Perfect; если стоит until (до какого-то момента без акцента на завершённом итоге), чаще нужен Future Simple или Continuous.',
      'В речи конструкцию часто сжимают: I will have → I’ll have (звучит почти как «ай-лэв»).',
    ],
  },

  future_perfect_continuous: {
    id: 'future_perfect_continuous',
    deepLogicRu:
      'Future Perfect Continuous (will have been + V-ing) — самое «дальнее» по смыслу время: оно измеряет, сколько именно времени или сил накопится у процесса к определённой точке в будущем. Носители используют его, когда хотят подчеркнуть внушительный стаж, юбилейную дату или усталость к будущему моменту («к маю я буду учить японский уже три года»). В отличие от обычного Future Perfect, здесь важен не завершённый продукт, а непрерывная продолжительность пути до этой будущей отсечки.',
    allUses: [
      {
        titleRu: 'Подсчёт длительности процесса к будущему моменту (for + период)',
        explanationRu:
          'Обычно в предложении есть два ориентира: будущая точка (by next month, when…) и период длительности (for two years, for six hours).',
        examples: [
          {
            en: 'By next month, our channel will have been uploading weekly tech reviews for five years straight.',
            ru: 'К следующему месяцу нашему каналу исполнится пять лет, как мы каждую неделю выкладываем обзоры техники.',
          },
          {
            en: 'When the plane finally lands, we’ll have been travelling for nearly twenty hours.',
            ru: 'Когда самолёт наконец приземлится, мы будем в пути уже почти двадцать часов.',
          },
        ],
      },
      {
        titleRu: 'Объяснение будущего состояния или усталости накопившимся процессом',
        explanationRu:
          'Помогает объяснить, почему к какому-то моменту в будущем кто-то будет выжат как лимон или станет профи.',
        examples: [
          {
            en: 'By the time finals are over, I’ll have been surviving on energy drinks and instant noodles for two weeks.',
            ru: 'К концу сессии я уже две недели буду выживать на энергетиках и лапше быстрого приготовления.',
          },
          {
            en: 'She’ll be exhausted at 6 p.m. because she’ll have been coding non-stop since morning.',
            ru: 'В шесть вечера она будет без сил, потому что будет кодить без остановки с самого утра.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Future Perfect Continuous vs Future Perfect',
        explanationRu:
          'Future Perfect Continuous отвечает на вопрос «как долго к тому моменту?» и подчёркивает сам процесс, а Future Perfect — «сколько уже сделано к тому моменту?».',
        pairA: {
          en: 'By midnight, I’ll have been playing Elden Ring for six hours.',
          ru: 'К полуночи я буду играть в Elden Ring уже шесть часов подряд (акцент на длительности).',
        },
        pairB: {
          en: 'By midnight, I’ll have beaten three major bosses.',
          ru: 'К полуночи я уже пройду трёх главных боссов (акцент на результате).',
        },
      },
      {
        vsTitleRu: 'Future Continuous vs Future Perfect Continuous',
        explanationRu:
          'Future Continuous просто показывает, что действие будет идти в заданный момент; Future Perfect Continuous добавляет «счётчик времени» — сколько оно уже будет тянуться к этому моменту.',
        pairA: {
          en: 'At 5 p.m., I’ll be working on my portfolio website.',
          ru: 'В пять вечера я буду работать над сайтом-портфолио (просто срез момента).',
        },
        pairB: {
          en: 'At 5 p.m., I’ll have been working on my portfolio website for four hours.',
          ru: 'В пять вечера я буду работать над сайтом-портфолио уже четыре часа (накопленная длительность).',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'С глаголами состояния (know, be, have, love, own) вместо Future Perfect Continuous обязательно ставьте Future Perfect: «Next week, we’ll have known each other for ten years» (❌ will have been knowing).',
      'В придаточных с by the time / when / before используется Present Simple, а не will: «By the time the update drops, we’ll have been waiting for a year».',
      'Это время редко используют в коротких бытовых репликах без указания длительности (for…) — если длительность не важна, проще сказать Future Continuous.',
    ],
  },
};
