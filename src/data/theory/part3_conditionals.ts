import type { DetailedTopicTheory } from '../detailedTheoryGuides';

export const PART3_THEORY: Record<string, DetailedTopicTheory> = {
  cond_zero: {
    id: 'cond_zero',
    deepLogicRu:
      'Для носителей языка Zero Conditional — это вообще не гадание о будущем, а констатация механической или логической связи: «как только срабатывает X, неизбежно происходит Y». Именно поэтому здесь нет времени будущего: действие воспринимается как закон природы, алгоритм программы, правило игры или устоявшаяся привычка. Слово if в таких фразах по смыслу почти равно when или whenever («всякий раз, когда»). Если вы говорите о том, как работает движок игры, физика или ваш организм — выбирайте Zero Conditional.',
    allUses: [
      {
        titleRu: 'Законы природы, физика и научные факты',
        explanationRu:
          'Базовая схема If + Present Simple, Present Simple. Описывает объективные закономерности, которые верны всегда и для всех.',
        examples: [
          {
            en: 'If you heat water to 100°C, it boils.',
            ru: 'Если нагреть воду до 100 °C, она закипает.',
          },
          {
            en: 'If a laptop battery overheats, the system throttles the CPU automatically.',
            ru: 'Если батарея ноутбука перегревается, система автоматически сбрасывает частоты процессора.',
          },
        ],
      },
      {
        titleRu: 'Алгоритмы, механики игр и правила приложений',
        explanationRu:
          'Идеально для описания того, как устроен интерфейс, код или игровая механика. Часто используется с when вместо if.',
        examples: [
          {
            en: 'If your ping spikes above 200 ms, the server kicks you from the ranked match.',
            ru: 'Если пинг подскакивает выше 200 мс, сервер кикает тебя из рейтингового матча.',
          },
          {
            en: 'When you mute someone on Discord, you still see their messages in text channels unless you block them.',
            ru: 'Когда ты мутишь кого-то в Discord, ты всё равно видишь его сообщения в текстовых каналах, если не заблокируешь его.',
          },
        ],
      },
      {
        titleRu: 'Личные привычки и регулярные реакции',
        explanationRu:
          'Описывает повторяющиеся ситуации из вашей повседневной жизни: что вы обычно делаете при определённом триггере.',
        examples: [
          {
            en: 'If I watch anime late at night, I always sleep through my morning lecture.',
            ru: 'Если я смотрю аниме поздно ночью, я всегда просыпаю утреннюю лекцию.',
          },
          {
            en: 'When my friends stream on Twitch, I usually lurk in chat while doing homework.',
            ru: 'Когда мои друзья стримят на Twitch, я обычно сижу в чате на фоне, пока делаю домашку.',
          },
        ],
      },
      {
        titleRu: 'Инструкции и правила с повелительным наклонением (Imperative)',
        explanationRu:
          'В главной части вместо Present Simple можно поставить повелительное наклонение (глагол без to), чтобы дать чёткую инструкцию на случай срабатывания условия.',
        examples: [
          {
            en: 'If the YouTube player freezes, clear your browser cache and reload the tab.',
            ru: 'Если плеер YouTube зависает, очисти кэш браузера и перезагрузи вкладку.',
          },
          {
            en: 'If the boss enters phase two, dodge left immediately.',
            ru: 'Если босс переходит во вторую фазу, сразу уклоняйся влево.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Zero Conditional vs First Conditional',
        explanationRu:
          'Zero Conditional описывает универсальное правило (верно всегда: «если нажать кнопку, дверь открывается»). First Conditional — конкретную ситуацию в будущем («если нажмёшь сейчас, дверь откроется»).',
        pairA: {
          en: 'If you skip lectures, you fall behind. (общее правило для всех)',
          ru: 'Если пропускать лекции, отстаёшь от программы.',
        },
        pairB: {
          en: "If you skip tomorrow's lecture, you'll miss the exam hints. (конкретно завтра)",
          ru: 'Если пропустишь завтрашнюю лекцию, пропустишь подсказки к экзамену.',
        },
      },
      {
        vsTitleRu: 'If vs When в Zero Conditional',
        explanationRu:
          'В Zero Conditional оба союза грамматически верны, но оттенки разные: when подчёркивает, что условие точно происходит регулярно, а if звучит чуть более гипотетически («в тех случаях, когда»).',
        pairA: {
          en: 'When the sun sets, it gets dark. (неизбежно каждый день)',
          ru: 'Когда солнце садится, темнеет.',
        },
        pairB: {
          en: 'If a file is corrupted, the installer stops. (происходит не всегда, а при ошибке)',
          ru: 'Если файл повреждён, установщик останавливается.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Запятая ставится, только если if-часть стоит в начале предложения: «If it rains, I stay home», но «I stay home if it rains».',
      'В придаточном условии можно использовать Present Continuous или Present Perfect для точности (например, «If you are downloading a patch, the game lags»).',
      'Союз unless означает «если не» (if ... not) и уже несёт в себе отрицание, поэтому после него глагол ставится в утвердительной форме: «Unless you save, you lose progress».',
      'Не путайте универсальный Zero Conditional с прошедшими привычками: если правило действовало только в прошлом, обе части уходят в Past Simple («If we had free time back in school, we played CS»).',
    ],
  },

  cond_first: {
    id: 'cond_first',
    deepLogicRu:
      'First Conditional — это реальный сценарий будущего, в который говорящий верит или считает его вполне вероятным. Ключевой момент для понимания: почему в if-части нельзя ставить will? Исторически и логически в английском условие (if-clause) задаёт «точку отсчёта», факт, который должен сначала состояться в настоящем/будущем, чтобы запустился результат. Поэтому английский использует Present Simple как «опорную точку», а само будущее (will, going to, модальные глаголы) переносит только в главную часть.',
    allUses: [
      {
        titleRu: 'Реальный прогноз, план или предупреждение на будущее',
        explanationRu:
          'Классическая формула If + Present Simple, will + V1. Используется для конкретных предстоящих событий.',
        examples: [
          {
            en: "If the studio drops the new trailer tonight, I'll watch it right after dinner.",
            ru: 'Если студия выложит новый трейлер сегодня вечером, я посмотрю его сразу после ужина.',
          },
          {
            en: "If you don't back up your thesis, you'll regret it if your SSD dies.",
            ru: 'Если не сделаешь бэкап диплома, пожалеешь, если твой SSD умрёт.',
          },
        ],
      },
      {
        titleRu: 'Варианты условия: unless, as long as, provided that, in case',
        explanationRu:
          'Вместо обычного if в реальных условиях часто используют более точные союзы: unless («если не»), as long as / provided that («при условии, что»), in case («на случай, если»).',
        examples: [
          {
            en: "We'll lose the raid unless our healer logs on in five minutes.",
            ru: 'Мы сольём рейд, если наш хилер не зайдёт в игру через пять минут.',
          },
          {
            en: "You can borrow my Switch as long as you don't overwrite my Zelda save.",
            ru: 'Можешь взять мой Switch при условии, что не перезапишешь моё сохранение в Зельде.',
          },
        ],
      },
      {
        titleRu: 'Модальные глаголы вместо will: may, might, can, should',
        explanationRu:
          'Главная часть не обязана содержать will. Если результат не гарантирован на 100%, ставьте may/might («возможно»); если речь о возможности — can; если о совете — should.',
        examples: [
          {
            en: 'If you tweak the graphics settings, your FPS might jump to 120.',
            ru: 'Если подкрутишь настройки графики, твой FPS может подскочить до 120.',
          },
          {
            en: 'If you finish the lab early, we can grab coffee before the next seminar.',
            ru: 'Если закончишь лабу пораньше, мы сможем выпить кофе перед следующим семинаром.',
          },
        ],
      },
      {
        titleRu: 'In case vs If (подстраховка заранее)',
        explanationRu:
          'In case означает действие «на всякий случай, заранее», даже если условие потом не наступит. If — действие «только после того, как» условие сработает.',
        examples: [
          {
            en: "I'll download two episodes on my phone in case the Wi-Fi on the train is awful.",
            ru: 'Я скачаю пару серий на телефон на случай, если Wi-Fi в поезде будет ужасным.',
          },
          {
            en: "Provided that the build passes all tests, we'll deploy it before midnight.",
            ru: 'При условии, что сборка пройдёт все тесты, мы задеплоим её до полуночи.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'First Conditional vs Second Conditional',
        explanationRu:
          'Разница не в грамматической «правильности», а в том, как говорящий оценивает шансы: First — это реальный план или высокая вероятность; Second — маловероятная фантазия или гипотеза.',
        pairA: {
          en: "If I get the internship, I'll move to Berlin. (реальный шанс, жду оффер)",
          ru: 'Если получу стажировку, перееду в Берлин.',
        },
        pairB: {
          en: 'If I got a job at Nintendo, I would move to Kyoto. (пока скорее мечта)',
          ru: 'Если бы я получил работу в Nintendo, я бы переехал в Киото.',
        },
      },
      {
        vsTitleRu: 'If vs In case',
        explanationRu:
          'С if вы делаете действие в ответ на проблему; с in case вы готовитесь заранее, до того как проблема возникнет.',
        pairA: {
          en: "I'll buy a power bank if my phone battery dies on the trip. (куплю, когда сядет)",
          ru: 'Я куплю пауэрбанк, если телефон сядет в поездке.',
        },
        pairB: {
          en: "I'll buy a power bank in case my phone battery dies on the trip. (куплю заранее)",
          ru: 'Я куплю пауэрбанк на случай, если телефон сядет в поездке.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Запрет на will в if-части относится к времени будущего, но will изредка встречается в вежливых просьбах («If you will just wait a moment...») или при упрямстве («If you will keep ignoring warnings...»).',
      'Для большей неопределённости в if-части (уровень B2+) можно поставить should: «If you should see Alex, tell him...» («Если вдруг увидишь Алекса...»).',
      'После in case никогда не ставьте will: правильно «in case it rains», а не «in case it will rain».',
      'Запятая нужна только при прямом порядке (сначала if-часть, потом главная). При обратном порядке запятая не ставится.',
    ],
  },

  cond_second: {
    id: 'cond_second',
    deepLogicRu:
      'Second Conditional описывает нереальные, воображаемые или крайне маловероятные ситуации в настоящем и будущем. Почему здесь используется Past Simple, хотя речь идёт о «сейчас» или «завтра»? В английском языке форма прошедшего времени выполняет роль «дистанцирования» (past as distance): сдвигая глагол на шаг назад в прошлое, носитель сигнализирует собеседнику — «это не реальность, это мысленный эксперимент, дистанция от фактов». Именно поэтому «If I had a million dollars» переводится настоящим/условным «Если бы у меня был...», а не «имел вчера».',
    allUses: [
      {
        titleRu: 'Воображаемые ситуации в настоящем и маловероятное будущее',
        explanationRu:
          'Схема If + Past Simple, would + V1. Описывает то, что противоречит текущей реальности, или сценарий с низкими шансами.',
        examples: [
          {
            en: 'If I had a better GPU, I would stream Elden Ring at 1440p without lag.',
            ru: 'Если бы у меня была видеокарта получше, я бы стримил Elden Ring в 1440p без лагов.',
          },
          {
            en: 'If our university moved 8 a.m. classes to 10 a.m., students would actually show up.',
            ru: 'Если бы наш универ перенёс пары с 8 на 10 утра, студенты бы реально на них ходили.',
          },
        ],
      },
      {
        titleRu: 'Советы через конструкцию If I were you',
        explanationRu:
          'Классический способ дать совет. В этой устойчивой фразе традиционно используется were даже с I/he/she/it.',
        examples: [
          {
            en: "If I were you, I wouldn't click that shady Discord Nitro link.",
            ru: 'На твоём месте я бы не нажимал на эту подозрительную ссылку с Discord Nitro.',
          },
          {
            en: 'If I were in your shoes, I would ask the professor for a deadline extension.',
            ru: 'Будь я на твоём месте, я бы попросил у преподавателя продлить дедлайн.',
          },
        ],
      },
      {
        titleRu: 'Модальные глаголы could и might вместо would',
        explanationRu:
          'Если нужно показать «смог бы» (возможность/способность), используйте could. Если «может быть, сделал бы» (неуверенность) — might.',
        examples: [
          {
            en: 'If I spoke Japanese fluently, I could watch raw anime without waiting for subs.',
            ru: 'Если бы я свободно говорил по-японски, я мог бы смотреть аниме в оригинале, не дожидаясь сабов.',
          },
          {
            en: 'If you posted that clip on YouTube Shorts, it might go viral overnight.',
            ru: 'Если бы ты выложил этот клип в YouTube Shorts, он мог бы завируситься за ночь.',
          },
        ],
      },
      {
        titleRu: 'Формальная инверсия: Were I... / Were it not for... (B2–C1)',
        explanationRu:
          'В официальной речи или красивой письменной аргументации союз if можно опустить и вынести were вперёд: «Were I to...» (если бы я...) или «Were it not for...» (если бы не...).',
        examples: [
          {
            en: 'Were I to redesign the app, I would simplify the onboarding screen.',
            ru: 'Если бы мне довелось переделывать приложение, я бы упростил экран знакомства.',
          },
          {
            en: 'Had it not been for your carry in the final round, we would be stuck in Silver.',
            ru: 'Если бы не твой керри в финальном раунде, мы бы так и сидели в Серебре.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Second Conditional vs Third Conditional',
        explanationRu:
          'Second Conditional — про настоящее или будущее («если бы сейчас/завтра...»). Third Conditional — про прошлое, которое уже закрыто и не изменится («если бы тогда...»).',
        pairA: {
          en: "If I knew Python well, I'd automate this report. (я и сейчас не знаю)",
          ru: 'Если бы я хорошо знал Python, я бы автоматизировал этот отчёт.',
        },
        pairB: {
          en: "If I had known Python back then, I would've automated it. (тогда в прошлом)",
          ru: 'Если бы я тогда знал Python, я бы его автоматизировал.',
        },
      },
      {
        vsTitleRu: 'If I were vs If I was',
        explanationRu:
          'Грамматически традиционный вариант для сослагательного наклонения — were для всех лиц. В разговорном языке was с I/he/she встречается постоянно, но на экзаменах и в «If I were you» безопаснее писать were.',
        pairA: {
          en: 'If I were richer, I would build a custom mechanical keyboard.',
          ru: 'Если бы я был богаче, я бы собрал кастомную механическую клавиатуру.',
        },
        pairB: {
          en: 'If the server was down, nobody could log in anyway. (разговорный вариант)',
          ru: 'Если бы сервер лежал, всё равно никто не смог бы войти.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Никогда не ставьте would внутрь стандартной if-части: «If I would have time» — частая ошибка; правильно «If I had time».',
      'В устойчивой фразе для совета всегда сохраняйте were: «If I were you» (вариант «If I was you» считается разговорным и стилистически слабым).',
      'Конструкция «If + were to + V1» подчёркивает, что событие в будущем звучит совсем гипотетически или деликатно: «If they were to nerf this hero, the meta would shift».',
      'Для усиления гипотетического оттенка в главной части можно использовать Conditional Continuous (`would be + V-ing`): «If I weren’t cramming for finals, I would be playing Valorant right now».',
    ],
  },

  cond_third: {
    id: 'cond_third',
    deepLogicRu:
      'Third Conditional — это чистая «альтернативная история» в прошлом. Событие уже свершилось, результат зафиксирован, и изменить ничего нельзя: говорящий просто прокручивает в голове сценарий «а что было бы, если бы тогда всё пошло иначе». Поскольку Past Simple уже занят нереальностью настоящего (Second Conditional), для нереального прошлого английский отступает ещё на один шаг назад — в Past Perfect (had + V3), а в главной части использует перфектный инфинитив (would have + V3).',
    allUses: [
      {
        titleRu: 'Сожаления и упущенные возможности в прошлом',
        explanationRu:
          'Базовая формула If + Past Perfect, would have + V3. Показывает, к какому другому результату в прошлом привёл бы иной выбор.',
        examples: [
          {
            en: 'If I had pre-ordered the collector’s edition, I would have got the artbook.',
            ru: 'Если бы я предзаказал коллекционное издание, я бы получил артбук.',
          },
          {
            en: "If she hadn't spoiled the anime finale in chat, I would have enjoyed the episode.",
            ru: 'Если бы она не проспойлерила финал аниме в чате, мне бы зашла серия.',
          },
        ],
      },
      {
        titleRu: 'Оценка прошлых решений с could have и might have',
        explanationRu:
          'Вместо категоричного would have можно поставить could have («мог бы, была бы возможность») или might have («возможно, произошло бы»).',
        examples: [
          {
            en: 'If we had pushed mid together, we could have won that teamfight.',
            ru: 'Если бы мы запушили мид вместе, мы могли бы выиграть тот тимфайт.',
          },
          {
            en: 'If he had checked his spam folder earlier, he might have seen the interview invite.',
            ru: 'Если бы он проверил папку «Спам» раньше, он, возможно, увидел бы приглашение на собеседование.',
          },
        ],
      },
      {
        titleRu: 'Критика, благодарность и анализ ошибок',
        explanationRu:
          'Часто используется в разборах полётов (постмортемах), работе над ошибками или чтобы поблагодарить кого-то за помощь в прошлом.',
        examples: [
          {
            en: "If the dev team hadn't rolled back the update, the database would have crashed.",
            ru: 'Если бы команда разработки не откатила обновление, база данных бы упала.',
          },
          {
            en: 'I wouldn’t have passed calculus without your notes, if I’m being honest.',
            ru: 'Честно говоря, я бы не сдал матан без твоих конспектов.',
          },
        ],
      },
      {
        titleRu: 'Формальная инверсия: Had I... / Had it not been for... (B2–C1)',
        explanationRu:
          'В продвинутом и письменном английском if можно убрать и вынести had на первое место. Это звучит лаконично и выразительно.',
        examples: [
          {
            en: 'Had I read the patch notes carefully, I wouldn’t have built that item.',
            ru: 'Прочитай я патчноуты внимательно, я бы не собирал этот предмет.',
          },
          {
            en: 'Had it not been for the auto-save feature, I would have lost three hours of editing.',
            ru: 'Если бы не функция автосохранения, я бы потерял три часа монтажа.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Third Conditional vs Mixed Conditional (прошлое -> настоящее)',
        explanationRu:
          'В чистом Third Conditional и причина, и результат остались в прошлом. В Mixed (3+2) причина в прошлом, но её последствие ощущается прямо сейчас.',
        pairA: {
          en: 'If I had gone to sleep earlier, I would have woken up on time. (и то, и то было утром)',
          ru: 'Если бы я лёг раньше, я бы проснулся вовремя.',
        },
        pairB: {
          en: "If I had gone to sleep earlier, I wouldn't be exhausted right now. (последствие сейчас)",
          ru: 'Если бы я лёг раньше, я бы сейчас не был таким выжатым.',
        },
      },
      {
        vsTitleRu: 'would have + V3 vs could have + V3',
        explanationRu:
          'would have описывает уверенный результат («точно бы случилось»), а could have — только открывшуюся возможность («смог бы, но не факт, что воспользовался бы»).',
        pairA: {
          en: 'If I had taken the shortcut, I would have arrived first.',
          ru: 'Если бы я пошёл коротким путём, я бы пришёл первым.',
        },
        pairB: {
          en: 'If I had taken the shortcut, I could have arrived first.',
          ru: 'Если бы я пошёл коротким путём, я мог бы прийти первым.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'В разговорной речи оба сокращения — had и would — звучат как ’d: «If I’d known, I’d’ve told you». Различайте их по следующему глаголу: после had идёт V3 (known), после would — have (have told).',
      'Никогда не ставьте would have в if-часть: «If I would have seen him» — грубая ошибка в стандартном английском (хотя иногда встречается в американском просторечии).',
      'Для длительного действия в нереальном прошлом можно использовать Past Perfect Continuous: «If I hadn’t been scrolling TikTok for two hours, I would have finished my essay».',
      'Отрицание в инверсии строится без сокращения hadn’t: только «Had I not known...», но не «Hadn’t I known...».',
    ],
  },

  cond_mixed: {
    id: 'cond_mixed',
    deepLogicRu:
      'Mixed Conditionals соединяют разные временные пласты, потому что в жизни причина и следствие не обязаны лежать в одном и том же времени. Есть два основных направления: 1) Прошлая ошибка/выбор (Third) влияет на состояние сейчас (Second): «если бы я тогда сделал X, сейчас я бы имел Y». 2) Постоянная черта характера или факт в настоящем (Second) объясняет, почему в прошлом случилось (или не случилось) конкретное событие (Third): «если бы я вообще был таким человеком, я бы тогда поступил иначе».',
    allUses: [
      {
        titleRu: 'Тип 1: Прошлая причина -> результат в настоящем (If + Past Perfect, would + V1)',
        explanationRu:
          'Самый частый смешанный тип: поступок в прошлом не изменить, но его последствия вы расхлёбываете прямо сейчас (часто со словами now, today, right now).',
        examples: [
          {
            en: 'If I hadn’t spent all my savings on a new PC, I would have money for the concert tonight.',
            ru: 'Если бы я не потратил все сбережения на новый ПК, у меня были бы деньги на сегодняшний концерт.',
          },
          {
            en: 'If you had muted notifications before recording, your YouTube video wouldn’t need re-editing now.',
            ru: 'Если бы ты отключил уведомления до записи, твоё видео для YouTube не пришлось бы сейчас переделывать.',
          },
        ],
      },
      {
        titleRu: 'Тип 2: Постоянный факт в настоящем -> результат в прошлом (If + Past Simple, would have + V3)',
        explanationRu:
          'Описывает ситуацию, когда ваше постоянное качество, знание или обстоятельство в настоящем (которое не изменилось) помешало или помогло в прошлом эпизоде.',
        examples: [
          {
            en: 'If I weren’t afraid of heights, I would have gone bungee jumping with the group last summer.',
            ru: 'Если бы я не боялся высоты (вообще), я бы прыгнул с тарзанки с ребятами прошлым летом.',
          },
          {
            en: 'If our Discord bot didn’t have that bug, it wouldn’t have banned half the server yesterday.',
            ru: 'Если бы у нашего бота в Discord не было этого бага (и сейчас), он бы не забанил вчера полсервера.',
          },
        ],
      },
      {
        titleRu: 'Смешанные типы с could / might и длительными формами',
        explanationRu:
          'Как и в обычных условных, вместо would можно ставить could или might, а для процесса прямо сейчас — would be + V-ing.',
        examples: [
          {
            en: 'If I had started my coding project earlier, I could be chilling on Twitch right now.',
            ru: 'Если бы я начал кодить проект раньше, я мог бы сейчас спокойно чиллить на Twitch.',
          },
          {
            en: 'If she spoke better Spanish, she might have understood the unsubtitled interview.',
            ru: 'Если бы она лучше говорила по-испански, она, возможно, поняла бы то интервью без субтитров.',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'Mixed (прошлое -> сейчас) vs Third Conditional (прошлое -> прошлое)',
        explanationRu:
          'Смотрите на время результата: если результат уже закончился в прошлом — это Third. Если результат длится в момент речи (now, today) — это Mixed.',
        pairA: {
          en: 'If I had taken the map, we wouldn’t have got lost yesterday. (всё в прошлом)',
          ru: 'Если бы я взял карту, мы бы вчера не заблудились.',
        },
        pairB: {
          en: 'If I had taken the map, we wouldn’t be lost right now. (сидим в лесу сейчас)',
          ru: 'Если бы я взял карту, мы бы сейчас не потерялись.',
        },
      },
      {
        vsTitleRu: 'Mixed (факт сейчас -> прошлое) vs Second Conditional (факт сейчас -> сейчас)',
        explanationRu:
          'Во втором смешанном типе условие постоянно верно сейчас, но нас интересует конкретный прошлый поступок. В Second Conditional и результат относится к настоящему/будущему.',
        pairA: {
          en: 'If he were more organized, he wouldn’t miss deadlines. (обычно, вообще)',
          ru: 'Если бы он был более организованным, он бы не срывал дедлайны.',
        },
        pairB: {
          en: 'If he were more organized, he wouldn’t have missed yesterday’s deadline. (вчерашний случай)',
          ru: 'Если бы он был более организованным, он бы не сорвал вчерашний дедлайн.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Слово-маркер now / right now / today в главной части — почти стопроцентный сигнал, что перед вами Mixed (If + Past Perfect, would + V1), а не чистый Third Conditional.',
      'Второй тип (Past Simple -> would have + V3) работает только с постоянными чертами или фактами, которые верны до сих пор; для разового прошлого события нужен Past Perfect.',
      'В формальной речи оба типа допускают инверсию в if-части: «Had I saved the file, I wouldn’t be panicking now» или «Were he more careful, he wouldn’t have crashed».',
    ],
  },

  wish_if_only: {
    id: 'wish_if_only',
    deepLogicRu:
      'Конструкции I wish и If only устроены по той же логике «сдвига времени назад», что и условные предложения, просто без второй половины «что бы тогда было». Чтобы выразить сожаление о настоящем («жаль, что сейчас не так»), глагол сдвигается в Past Simple; чтобы пожалеть о прошлом («зря я тогда так сделал») — в Past Perfect. А вот wish + would работает совершенно иначе: это не время, а выражение раздражения или просьбы, чтобы кто-то другой (или погода/техника) наконец изменил своё поведение.',
    allUses: [
      {
        titleRu: 'Сожаление о настоящем: wish / if only + Past Simple (или could)',
        explanationRu:
          'Означает «жаль, что сейчас всё не так, как хочется». Для глагола be в нейтрально-грамотной речи часто ставится were для всех лиц.',
        examples: [
          {
            en: 'I wish I had a second monitor for coding and watching tutorials at the same time.',
            ru: 'Жаль, что у меня нет второго монитора, чтобы одновременно кодить и смотреть туториалы.',
          },
          {
            en: 'If only this anime had a second season already!',
            ru: 'Вот бы у этого аниме уже вышел второй сезон!',
          },
        ],
      },
      {
        titleRu: 'Сожаление о прошлом: wish / if only + Past Perfect',
        explanationRu:
          'Передаёт сожаление о том, что уже случилось и не подлежит исправлению («зря я...», «жаль, что тогда не...»).',
        examples: [
          {
            en: 'I wish I hadn’t bought that game at launch; it’s 50% off now.',
            ru: 'Зря я купил ту игру на релизе; сейчас на неё скидка 50%.',
          },
          {
            en: 'If only I had backed up my phone before updating the OS!',
            ru: 'Если бы я только сделал резервную копию телефона до обновления ОС!',
          },
        ],
      },
      {
        titleRu: 'Раздражение или просьба об изменении: wish / if only + would',
        explanationRu:
          'Используется, когда вам не нравится чьё-то повторяющееся поведение или упрямая проблема (например, баг или погода) и вы хотите, чтобы это прекратилось или произошло.',
        examples: [
          {
            en: 'I wish my teammate would stop rushing alone and dying every round.',
            ru: 'Вот бы мой тиммейт перестал рашить в одиночку и умирать каждый раунд.',
          },
          {
            en: 'I wish YouTube would stop putting two unskippable ads before a 30-second clip.',
            ru: 'Хоть бы YouTube перестал ставить две непропускаемые рекламы перед 30-секундным роликом.',
          },
        ],
      },
      {
        titleRu: 'Разница wish + would (раздражение) и wish + could (невозможность)',
        explanationRu:
          'Про себя самого обычно нельзя сказать «I wish I would...» — вместо этого используют «I wish I could...» («хотел бы я уметь / иметь возможность»).',
        examples: [
          {
            en: 'I wish I could focus for more than twenty minutes without checking Discord.',
            ru: 'Хотел бы я уметь фокусироваться дольше двадцати минут, не заглядывая в Discord.',
          },
          {
            en: 'If only we could pause online matches when someone knocks at the door!',
            ru: 'Вот бы можно было ставить онлайн-матчи на паузу, когда кто-то стучит в дверь!',
          },
        ],
      },
    ],
    contrasts: [
      {
        vsTitleRu: 'wish + Past Simple vs wish + would',
        explanationRu:
          'Past Simple описывает статичное состояние, которое вам не нравится («сейчас факт такой»). Would выражает динамичное недовольство действием, привычкой или ожиданием перемен от кого-то другого.',
        pairA: {
          en: 'I wish my room were quieter. (факт: сейчас шумно)',
          ru: 'Жаль, что у меня в комнате не так тихо.',
        },
        pairB: {
          en: 'I wish my neighbor would stop drilling at 8 a.m. (раздражающее действие)',
          ru: 'Вот бы сосед перестал сверлить в 8 утра.',
        },
      },
      {
        vsTitleRu: 'wish + Past Simple vs wish + Past Perfect',
        explanationRu:
          'Past Simple относится к настоящему («жаль, что сейчас не знаю»), а Past Perfect — к прошлому («жаль, что тогда не сделал»).',
        pairA: {
          en: 'I wish I knew how to edit videos well. (сейчас не умею)',
          ru: 'Жаль, что я не умею хорошо монтировать видео.',
        },
        pairB: {
          en: 'I wish I had learned video editing last summer. (упустил время тогда)',
          ru: 'Жаль, что я не научился монтажу видео прошлым летом.',
        },
      },
    ],
    exceptionsAndNuancesRu: [
      'Никогда не используйте «I wish I would have...» в стандартном английском — это распространённая разговорная ошибка вместо «I wish I had + V3».',
      'Нельзя сказать «I wish I would...» про собственные действия, которые вы сами контролируете; для своих желаний/способностей используйте «I wish I could...» или «I wish I didn’t have to...».',
      'Конструкция If only звучит эмоциональнее и драматичнее, чем I wish, и может стоять как самостоятельное восклицание без продолжения («If only I had listened!»).',
      'Если вы говорите о реальной надежде на будущее (а не о жалобе/фантазии), используйте глагол hope + Present/Future, а не wish: «I hope the patch drops soon» (а не «I wish the patch drops»).',
    ],
  },
};
