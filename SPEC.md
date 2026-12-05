# Техническое задание (ТЗ): English Tenses & Conditionals Trainer

> **Версия документа:** 2.1 (финальная спецификация)  
> **Назначение:** Детальная спецификация веб-приложения для перевода сильного пассивного знания английского (B1–B2: YouTube, фанфики, аниме с субтитрами) в уверенный активный навык (письмо и говорение) через активный вывод, контрастное обучение и ИИ-фидбек.

---

## 1. Обзор проекта и методические принципы

### 1.1 Проблема и цель
- **Профиль пользователя:** ~20 лет, высокий пассивный уровень восприятия английского, но активная речь и письмо работают «на ощущениях», из-за чего интуиция сбоит на выборе времён, условных наклонений и сопутствующих конструкций.
- **Ключевой методический принцип — Active-Output-First:**
  При высоком пассиве тесты с выбором варианта (Multiple Choice) тренируют в основном *узнавание*, а не извлечение формы из памяти. Поэтому:
  - **Основная нагрузка (70–80% времени):** перевод **RU → EN** (особенно вслепую), **Cloze** без подсказок, **трансформация предложений (Rewriting)**, **Micro-Dialogue (ответ на реплику)** и **свободное письмо / говорение**.
  - **Вспомогательная нагрузка (20–30%):** короткие **Multiple Choice** тесты — только как быстрая разминка и калибровка контрастов с обязательным разбором *каждого* неверного варианта.

### 1.2 Ключевые архитектурные принципы
- **100% локальность (Zero-Backend):** Приложение работает целиком в браузере (SPA).
  - **IndexedDB (через библиотеку `idb`)** хранит тяжёлые данные: базу вопросов, дневник писем/диалогов с фидбеком, состояние интервального повторения (SRS) и лог типичных ошибок. Это защищает от потолка `localStorage` (~5 МБ) и `QuotaExceededError`.
  - **`localStorage`** хранит только лёгкие данные: настройки, выбранную тему, выбранную модель и API-ключи Groq.
- **Независимость от одного ИИ:** Даже без ключей Groq пользователь может учиться на встроенном стартовом пакете, копировать готовые промпты для генерации или проверки в любой внешний чат-ИИ (ChatGPT, Claude, Gemini, DeepSeek) и импортировать результат в JSON.
- **Расширяемость грамматики:** Система тем (`TopicId`) строится как открытый каталог, а не закрытый список из 12 времён, чтобы позже легко подключать модальные глаголы в прошлом (`should have done`), пассив, герундий/инфинитив и слова-связки.

---

## 2. Технологический стек и структура проекта

### 2.1 Рекомендуемый стек
- **Фреймворк:** React 18+ с TypeScript.
- **Сборщик:** Vite.
- **Стейт-менеджмент и навигация:** **Zustand** (`useAppStore`) + переключение 7 вкладок через состояние (явно **без `react-router`**, чтобы не плодить лишний бойлерплейт и prop drilling).
- **Валидация JSON:** **Zod** — строгие схемы для всех 5 типов заданий с `safeParse` и частичным пропуском битых элементов при импорте.
- **Стилизация:** Tailwind CSS (дизайн-токены для тёмной/светлой темы).
- **Иконки:** `lucide-react`.
- **Хранение данных:** `idb` (обёртка над IndexedDB) + `localStorage` для настроек и ключей, с экспортом/импортом полного бэкапа в `.json`.
- **ИИ-интеграция:** Fetch API напрямую к Groq Chat Completions (`https://api.groq.com/openai/v1/chat/completions`) с `response_format: { type: "json_object" }` (и авто-фолбэком без него при `400 json_validate_failed`).
- **Голос и аудио (Итерация 2):** Браузерный Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition` + `window.speechSynthesis`).

### 2.2 Рекомендуемая структура каталогов `src/`
```text
src/
├── app/
│   ├── App.tsx                  # Оболочка SPA, переключение вкладок из Zustand, провайдер темы
│   └── navigation.ts            # Конфигурация разделов
├── stores/
│   └── useAppStore.ts           # Zustand: активная вкладка, настройки, статус ключей, сессия
├── data/
│   ├── curriculum.ts            # Каталог тем (TopicId) и шаги «Лесенки»
│   ├── referenceData.ts         # Лаконичный справочник: таблица 3×4, пары, Conditionals, Stative Verbs
│   ├── errorTags.ts             # Фиксированный словарь каноничных тегов ошибок (~22 тега)
│   ├── starterQuestions.ts      # Компактный стартовый пакет (строго 10–15 заданий на первые шаги)
│   └── prompts.ts               # Шаблоны промптов (генерация, проверка, уточнение, письмо)
├── types/
│   ├── grammar.ts               # Расширяемый TopicId, метаданные тем и шагов
│   ├── questions.ts             # TypeScript-типы + Zod-схемы MC, Cloze, Rewriting, Translation, MicroDialogue
│   └── storage.ts               # Схемы дневника, SRS, лога ошибок, настроек и ключей Groq
├── services/
│   ├── db.ts                    # IndexedDB (idb): все 4 стора (questions, journal, srs, errorLog) создаются сразу в v1
│   ├── settingsService.ts       # localStorage: настройки, тема, ключи Groq
│   ├── backupService.ts         # Полный экспорт/импорт данных в JSON
│   ├── groqClient.ts            # Ротация ключей Groq (70B+ модели, cooldown 60с, фолбэк 400)
│   ├── aiService.ts             # Генерация, проверка RU→EN / Rewriting / Письма, «Уточнить у ИИ»
│   ├── jsonImportService.ts     # Очистка markdown, Zod-валидация с частичным пропуском, дедупликация
│   ├── errorLogService.ts       # Лог типичных ошибок и подмешивание их в промпт генератора
│   ├── srsService.ts            # Алгоритм «Работа над ошибками»
│   └── speechService.ts         # Обёртка над Web Speech API (STT + TTS)
├── components/
│   ├── common/                  # Кнопки, бейджи, модалки, FollowUpChat, TTSButton, MicButton
│   ├── reference/               # Лаконичная таблица 3×4, карточки конфликтов, Conditionals, Stative
│   ├── curriculum/              # Карта «Лесенки» и конструктор Custom Mix
│   ├── practice/                # Экраны MC (разминка), Cloze, Rewriting
│   ├── translation/             # Тренажёр RU → EN, разбор Groq и «Уточнить у ИИ»
│   ├── writing/                 # Micro-Dialogue, свободное письмо, дневник, пакетная проверка
│   ├── generator/               # Генератор Groq (5–8 шт.) + ручной импорт JSON
│   ├── daily/                   # Ежедневная мини-сессия «15 минут в день»
│   └── settings/                # Менеджер ключей Groq, выбор модели, тема, бэкапы
└── utils/
    ├── textNormalize.ts         # Безопасная нормализация (без трогания неоднозначных 'd / 's)
    └── hash.ts                  # Стабильные хэши для дедупликации вопросов
```

---

## 3. Учебная программа (Curriculum — «Лесенка»)

### 3.1 Расширяемый каталог тем (`TopicId`)
`TopicId` проектируется как открытый строковый идентификатор из реестра тем (`TOPIC_CATALOG: Record<string, TopicMeta>`), чтобы новые грамматические блоки добавлялись данными без переписывания компонентов.

**Базовые темы (Блоки 1–6):**
1. **Present:** `present_simple`, `present_continuous`, `present_perfect`, `present_perfect_continuous`
2. **Past:** `past_simple`, `past_continuous`, `past_perfect`, `past_perfect_continuous`
3. **Future:** `future_simple`, `future_going_to`, `future_continuous`, `future_perfect`, `future_perfect_continuous`
4. **Conditionals & Wishes:** `cond_zero`, `cond_first`, `cond_second`, `cond_third`, `cond_mixed`, `wish_if_only`

**Запланированное расширение (Блок 7 — будущие итерации, архитектура готова сразу):**
- `modals_past` — Модальные в прошлом (`should have done`, `might have been`, `couldn't have known`)
- `passive_voice` — Пассивный залог во временах
- `gerund_infinitive` — Герундий и инфинитив (`stop doing` vs `stop to do`, `remember doing/to do`)
- `connectors` — Связки и дискурсивные маркеры (`even though`, `despite`, `unless`, `meanwhile`)

### 3.2 Пошаговый маршрут («Лесенка» с кумулятивными миксами)
Пользователь проходит шаги по порядку (при желании может открыть любой шаг без жёсткой блокировки).

| Этап | Шаг | Название шага | Включённые темы | Тип шага |
| :--- | :--- | :--- | :--- | :--- |
| **Блок 1: Настоящее** | 1.1 | Present Simple | `present_simple` | Изучение |
| | 1.2 | Present Continuous | `present_continuous` | Изучение |
| | 1.3 | **Микс 1–2:** Привычка vs Процесс (+ Stative Verbs) | `present_simple`, `present_continuous` | Контраст-микс |
| **Блок 2: База прошлого** | 2.1 | Past Simple | `past_simple` | Изучение |
| | 2.2 | Past Continuous | `past_continuous` | Изучение |
| | 2.3 | **Микс 3–4:** Событие vs Фон в прошлом | `past_simple`, `past_continuous` | Контраст-микс |
| | 2.4 | **Большой микс (1–4)** | Все 4 темы выше | Кумулятивный микс |
| **Блок 3: Мост к настоящему** | 3.1 | Present Perfect | `present_perfect` | Изучение |
| | 3.2 | Present Perfect Continuous | `present_perfect_continuous` | Изучение |
| | 3.3 | **Микс 5–6:** Результат vs Длительность до сейчас | `present_perfect`, `present_perfect_continuous` | Контраст-микс |
| | 3.4 | **Спец-микс (Главный бой):** Past Simple vs Present Perfect | `past_simple`, `present_perfect` | Критический контраст |
| | 3.5 | **Большой микс (1–6)** | 6 тем выше | Кумулятивный микс |
| **Блок 4: Будущее** | 4.1 | Future Simple (`will`) | `future_simple` | Изучение |
| | 4.2 | Планы и договорённости (`going to` / Pres. Cont.) | `future_going_to` | Изучение |
| | 4.3 | Future Continuous | `future_continuous` | Изучение |
| | 4.4 | **Микс будущего:** Спонтанность vs План vs Процесс | `future_simple`, `future_going_to`, `future_continuous` | Контраст-микс |
| | 4.5 | **Большой микс (1–9)** | 9 тем выше | Кумулятивный микс |
| **Блок 5: Продвинутые времена** | 5.1 | Past Perfect | `past_perfect` | Изучение |
| | 5.2 | Past Perfect Continuous | `past_perfect_continuous` | Изучение |
| | 5.3 | **Микс:** Past Simple vs Past Perfect (хронология) | `past_simple`, `past_perfect` | Контраст-микс |
| | 5.4 | Future Perfect & Future Perfect Continuous | `future_perfect`, `future_perfect_continuous` | Изучение |
| | 5.5 | **Финальный микс времён (все 12+)** | Все времена блоков 1–5 | Мастер-микс |
| **Блок 6: Условные (Conditionals)** | 6.1 | Zero & First Conditionals | `cond_zero`, `cond_first` | Изучение + контраст |
| | 6.2 | Second Conditional | `cond_second` | Изучение |
| | 6.3 | **Микс 1st vs 2nd Conditional** | `cond_first`, `cond_second` | Контраст-микс |
| | 6.4 | Third Conditional | `cond_third` | Изучение |
| | 6.5 | Mixed Conditionals | `cond_mixed` | Изучение |
| | 6.6 | Бонус: `I wish / If only` | `wish_if_only` | Изучение |
| | 6.7 | **Гранд-микс:** Все времена + Conditionals | Все темы блоков 1–6 | Мастер-микс |

### 3.3 Наполнение каждого шага (сдвиг в активный вывод)
1. **Мини-шпаргалка шага** (суть, формула, 2 живых примера).
2. **Разминка Multiple Choice:** 3–4 вопроса для быстрой калибровки контраста.
3. **Активная грамматика (Cloze + Rewriting):** 4–5 заданий на ручной ввод формы и перестройку фразы.
4. **Перевод RU → EN:** 4–5 предложений (в микс-шагах — вслепую, без подсказки времени).
5. **Micro-Dialogue или своё предложение:** 1–2 ответа на короткую реплику / ситуацию.

### 3.4 Свободный режим (Custom Mix)
Панель с чекбоксами по любым темам каталога + выбор типов заданий и объёма сессии (например: *только `past_simple` + `present_perfect` + `cond_third`, упор на переводы и Rewriting*).

---

## 4. Функциональные модули

### 4.1 Лаконичный справочник
Справочник остаётся лёгким и быстрым, без тяжёлых графических виджетов (без SVG-таймлайнов и конструктора «один глагол во всех 12 временах»), чтобы не раздувать фронтенд:
1. **Текстовая таблица 12 времён (3×4):**
   - Строки: *Past / Present / Future*, столбцы: *Simple / Continuous / Perfect / Perfect Continuous*.
   - Переключатель полярности `+ / - / ?`.
   - В ячейке: формула, суть в 1 строке и 1 живой пример B1–B2. По клику — короткая карточка с 2–3 примерами и частой ошибкой.
2. **Конфликтные пары (Confusion Cards):** Текстовые карточки «Одно событие — два смысла» для 6 главных пар (*Past Simple vs Present Perfect*, *Past Simple vs Past Continuous*, *Past Simple vs Past Perfect*, *Present Simple vs Continuous*, *Will vs Going to vs Pres. Cont.*, *1st vs 2nd vs 3rd Conditional*).
3. **Conditionals & `wish / if only`:** Компактная таблица формул, степени реальности, союзов (`unless`, `in case`, `as long as`, `provided that`) и краткой заметки про инверсию B2 (`Had I known...`).
4. **Stative Verbs и ловушки маркеров:** Карточка глаголов состояния и двойного смысла (*think, have, see, feel, taste, be*) + нестандартное поведение маркеров (`always + Continuous`, `today / this week`).

---

### 4.2 Активная практика: Тесты, Cloze и Rewriting

#### 1) Multiple Choice (Разминка и контрастная калибровка)
- Вопрос с контекстом + 4 варианта.
- **Обязательный контрастный разбор:** при ошибке показываются рядом два блока:
  - *Почему выбранный вариант (`option`) не подходит в этом контексте.*
  - *Почему правильный вариант (`correctOption`) верен.*
- Можно раскрыть пояснения и для остальных вариантов.

#### 2) Cloze («Раскрой скобки» без лишних подсказок)
- Предложение вида: `I ___ (not / see) him since we graduated.`
- Опциональный переключатель режима **«Без подсказки инфинитива / с переводом»** или стандартный ввод глагольной формы.
- **Безопасная нормализация ввода (`textNormalize.ts`):**
  - Нижний регистр, тримминг, схлопывание множественных пробелов, замена типографских апострофов (`’` → `'`).
  - Эквивалентность только **однозначных** сокращений (`n't` ↔ ` not`, `'ve` ↔ ` have`, `'ll` ↔ ` will`, `'re` ↔ ` are`, `'m` ↔ ` am`).
  - **Неоднозначные сокращения `'d` (`had` vs `would`) и `'s` (`is` vs `has`) НЕ нормализуются вслепую** — их допустимые формы явно перечисляются в массиве `acceptedAnswers`.

#### 3) Трансформация предложений (Rewriting) — НОВЫЙ МОДУЛЬ
- Пользователю даётся готовое предложение и конкретная задача на перестройку смысла/времени:
  - *Исходник:* `I didn't save my progress, so I lost two hours of gameplay.`
  - *Задача:* «Перепиши это как сожаление о прошлом (используй `3rd Conditional` или `I wish`).»
- Пользователь пишет переделанное предложение сам.
- **Проверка:**
  - Через **Groq** (оценивает сохранение смысла, правильность новой грамматической конструкции и естественность) + кнопка **«Уточнить у ИИ»**.
  - **Офлайн-фолбэк:** показывает 1–2 эталонных варианта (`referenceAnswers`) и объяснение трансформации.

---

### 4.3 Перевод RU → EN + «Уточнить у ИИ»
- **Два режима:** «С подсказкой темы» и «Вслепую (Blind Mode)» — вслепую пользователь сам определяет нужное время по русскому смыслу.
- **Ввод:** Текст (и опционально микрофон в Итерации 2).
- **Проверка через Groq:**
  - Статус (`perfect` / `acceptable` / `tense_error` / `grammar_error`).
  - Разбор выбора времени на русском.
  - Замечания по остальной грамматике/предлогам/артиклям.
  - Два варианта: минимально исправленный вариант пользователя + естественная фраза носителя (`nativeVersion`).
  - **Авто-тегирование ошибок:** Groq возвращает массив кратких тегов ошибок (если они были) для **Лога типичных ошибок** (см. п. 4.6).
- **Кнопка «Уточнить у ИИ» (Follow-up Q&A) — НОВАЯ ФИЧА:**
  - Прямо под карточкой разбора появляется компактное поле для 1–2 уточняющих вопросов в том же контексте (например: *«А почему здесь нельзя Past Simple, я же видел похожее в сериале?»*).
  - ИИ получает исходное задание, ответ пользователя, свой первый разбор и вопрос пользователя → даёт краткое, точное объяснение без воды.
- **Офлайн-фолбэк:** эталонный перевод + логика выбора времени + кнопка «Скопировать для внешнего ИИ».

---

### 4.4 Micro-Dialogue («Ответ на реплику») и Свободное письмо
- **Режим «Ответ на реплику» (Micro-Dialogue) — НОВЫЙ МОДУЛЬ:**
  - Вместо абстрактных тем даётся живая реплика из 1–2 предложений (в духе комментария под видео на YouTube, поста в Reddit или сообщения друга в Discord), например:
    > *«Wait, you still haven't finished Cyberpunk? Didn't you buy it like two years ago?»*
  - Задача: ответить естественно в 1–2 предложениях, обязательно задействовав целевую конструкцию (например, `Present Perfect Continuous` или `2nd Conditional`).
  - Проверяется через Groq (с фокусом на то, звучит ли ответ естественно в диалоге и верно ли использовано целевое время) + доступно «Уточнить у ИИ».
- **Свободный режим и дневник (`IndexedDB`):**
  - Можно писать (или диктовать в Итерации 2) любые свои предложения, выбирая целевые темы.
  - Записи сохраняются в IndexedDB со статусом (`unreviewed`, `reviewed_groq`, `reviewed_manual`), фильтрами по теме/статусу и возможностью **пакетной проверки** (выделить до 8 предложений → проверить через Groq или скопировать пронумерованный промпт для любого внешнего ИИ).

---

### 4.5 Работа над ошибками (SRS) и Лог типичных ошибок

#### 1) Очередь «Работа над ошибками» (SRS)
- Ошибки в MC и Cloze автоматически попадают в очередь `srs` в IndexedDB.
- Интервалы повторения: `0` (сразу/сегодня) → `1 день` → `3 дня` → `mastered` (после 3 верных ответов подряд).

#### 2) Лог типичных ошибок (Error Pattern Log) — с каноничным словарём тегов
- Сохраняет повторяющиеся паттерны промахов пользователя в `errorLog` (IndexedDB) со счётчиком частоты и датой последнего промаха.
- **Защита от расползания тегов (`src/data/errorTags.ts`):** Чтобы LLM не придумывала синонимы на одну и ту же ошибку (`wrong_past_simple`, `ps_vs_pp`, `past_simple_instead_of_present_perfect`), в промпте задаётся **фиксированный словарь из 22 каноничных тегов** (плюс передаются уже активные теги пользователя):
  - `past_simple_vs_present_perfect`, `present_simple_vs_continuous`, `past_simple_vs_continuous`, `past_simple_vs_past_perfect`, `present_perfect_vs_continuous`
  - `will_vs_going_to`, `future_in_time_clause`, `future_continuous_vs_simple`
  - `would_after_if`, `wrong_conditional_type`, `mixed_conditional_error`, `wish_tense_shift`
  - `stative_in_continuous`, `for_vs_since`, `wrong_irregular_verb`, `missing_auxiliary`
  - `wrong_question_word_order`, `subject_verb_agreement`, `modal_past_error`
  - `passive_voice_error`, `gerund_vs_infinitive`, `article_or_preposition_error`
- **Как пополняется:** автоматически из поля `errorTags` при проверках Groq (неизвестные теги игнорируются или маппятся в ближайший каноничный).
- **Как используется:** Топ-3–5 самых частых активных паттернов автоматически подставляются в системный промпт при генерации новых заданий (`{{user_weak_patterns}}`), чтобы ИИ создавал упражнения, бьющие прицельно в реальные слабые места пользователя. Пользователь может просматривать и сбрасывать эти паттерны в профиле.

---

### 4.6 Ежедневная мини-сессия («15 минут в день») и Прогресс
- **Ежедневная сессия (Итерация 3):** Одна кнопка собирает тренировку с фокусом на активный вывод:
  1. Повтор просроченных ошибок из SRS (до 3–4 заданий).
  2. Разминка MC по текущему шагу «Лесенки» (2–3 вопроса).
  3. Cloze / Rewriting (3 задания).
  4. Перевод RU → EN вслепую (3–4 предложения).
  5. 1 Micro-Dialogue (ответ на реплику).
- **Прогресс:** Компактный обзор точности (%) и количества попыток по каждой теме из `TOPIC_CATALOG`, стрик дней и статус шагов «Лесенки» (без перегруженных графиков).
- **Бэкап:** Экспорт/импорт всей базы IndexedDB + настроек в один `.json` файл (API-ключи по умолчанию не включаются в экспорт).

---

## 5. Бесконечная база контента: JSON-схемы, лимиты и промпты

### 5.1 Контракт данных (`src/types/questions.ts`)

```typescript
export type TopicId = string; // значения из TOPIC_CATALOG, расширяемые без поломки типов
export type CefrLevel = 'B1' | 'B2' | 'C1';
export type ContentSource = 'builtin' | 'groq' | 'manual_import';
```

#### 1) `mc` — Multiple Choice (разминка с контрастным разбором)
```json
{
  "id": "mc_b2_001",
  "type": "mc",
  "topics": ["past_simple", "present_perfect"],
  "level": "B2",
  "vibe": "gaming",
  "prompt": "I ___ that boss three times already, and my hands are still shaking.",
  "options": ["fought", "have fought", "had fought", "was fighting"],
  "correctIndex": 1,
  "correctExplanation": "Present Perfect (have fought), так как важен результат к текущему моменту и опыт к сейчас ('already', руки до сих пор трясутся).",
  "optionExplanations": {
    "0": "Past Simple отрезает попытки от настоящего момента, но по контексту эффект ощущается прямо сейчас.",
    "1": "Верный вариант: незакрытый период до настоящего + видимый результат сейчас.",
    "2": "Past Perfect требует точки в прошлом, до которой это случилось; здесь вторая часть в настоящем.",
    "3": "Past Continuous описывает процесс в моменте прошлого, а не число завершённых попыток."
  }
}
```

#### 2) `cloze` — Раскрой скобки
```json
{
  "id": "cloze_b1_001",
  "type": "cloze",
  "topics": ["past_continuous", "past_simple"],
  "level": "B1",
  "vibe": "daily",
  "prompt": "While I ___ (walk) home, I ran into an old classmate.",
  "acceptedAnswers": ["was walking"],
  "explanation": "Фоновое длительное действие прерывается коротким событием в прошлом → Past Continuous."
}
```

#### 3) `rewriting` — Трансформация предложения (НОВЫЙ ТИП)
```json
{
  "id": "rw_b2_001",
  "type": "rewriting",
  "topics": ["cond_third"],
  "level": "B2",
  "vibe": "gaming",
  "sourceSentence": "I didn't save my game before the update, so I lost all my progress.",
  "instruction": "Перепиши как сожаление о прошлом, используя Third Conditional (If...).",
  "referenceAnswers": [
    "If I had saved my game before the update, I wouldn't have lost all my progress.",
    "I wouldn't have lost all my progress if I'd saved my game before the update."
  ],
  "explanation": "Для нереального условия в прошлом: If + Past Perfect, would(n't) have + V3."
}
```

#### 4) `translation` — Перевод RU → EN
```json
{
  "id": "tr_b2_001",
  "type": "translation",
  "topics": ["present_perfect_continuous"],
  "level": "B2",
  "vibe": "gaming",
  "ru": "Я пытаюсь пройти этот уровень уже два часа, и у меня до сих пор не получается.",
  "referenceAnswers": [
    "I've been trying to beat this level for two hours, and I still can't do it."
  ],
  "tenseLogicHint": "Действие началось 2 часа назад и всё ещё длится сейчас → Present Perfect Continuous."
}
```

#### 5) `micro_dialogue` — Ответ на реплику (НОВЫЙ ТИП)
```json
{
  "id": "md_b2_001",
  "type": "micro_dialogue",
  "topics": ["present_perfect_continuous"],
  "level": "B2",
  "vibe": "anime_media",
  "contextLabel": "Discord-чат с другом",
  "incomingMessage": "Wait, you're still watching that 500-episode anime? When did you even start?",
  "taskHintRu": "Ответь в 1–2 предложениях, сколько ты уже его смотришь (используй Present Perfect Continuous).",
  "sampleAnswers": [
    "Yeah, I've been watching it since November, and I'm still only halfway through."
  ]
}
```

#### 6) Пакет импорта (`QuestionPack`)
```json
{
  "packVersion": 2,
  "items": [ /* массив объектов типов mc | cloze | rewriting | translation | micro_dialogue */ ]
}
```

### 5.2 Правила генерации, стартовый пакет и импорт JSON
- **Стартовый пакет (`starterQuestions.ts`) — жёсткое ограничение объёма:** Включает **ровно 10–15 качественных заданий** только для первых 1–2 шагов «Лесенки» (для мгновенного старта). Запрещено генерировать огромные хардкод-массивы или оставлять заглушки `// добавьте остальные сюда` — весь остальной контент генерируется через интерфейс приложения.
- **Безопасный размер пачки через Groq: строго 5–8 заданий за 1 запрос** (по умолчанию **6**). Запросы по 15–20 заданий с длинными объяснениями на русском запрещены в UI генератора, так как приводят к обрыву по выходным токенам и поломке JSON. Если пользователю нужно больше — кнопка «Сгенерировать ещё 6» добавляет следующую пачку с проверкой дублей.
- **Дедупликация:** Сравнение по нормализованному хэшу ключевого текста (`prompt` / `ru` / `sourceSentence` / `incomingMessage`).
- **Валидация через `zod` и парсер импорта (`jsonImportService.ts`):**
  - Парсер автоматически вырезает markdown-обёртку ` ```json ... ``` `, текст до первой `{` и после последней `}`.
  - Каждое задание из `items` прогоняется через **Zod `safeParse`** (по дискриминируемому полю `type`): валидные элементы сохраняются в IndexedDB, битые пропускаются с понятным отчётом («Добавлено 5 из 6, 1 отклонён»), а перед сохранением при ручном импорте показывается превью.

### 5.3 Готовые системные промпты (`src/data/prompts.ts`)

#### Промпт 1: Генерация пачки (5–8 заданий) с учётом слабых мест
```text
You are an expert ESL tutor creating active-practice exercises for a 20-year-old B1-B2 learner (understands YouTube, anime, gaming, fanfiction, needs active writing/speaking accuracy).

Generate EXACTLY {{count}} exercises (5 to 8 max) as a valid JSON object:
{
  "packVersion": 2,
  "items": [ ... ]
}

Target TopicIds (use ONLY these): {{topics_list}}
Allowed types: {{types_list}} ("mc" | "cloze" | "rewriting" | "translation" | "micro_dialogue")
CEFR level: {{level}}
Vibe/context: {{vibe}} (natural, modern conversational English — zero textbook clichés).
User's recent recurring mistake patterns to target when relevant: {{user_weak_patterns}}

Strict rules per type:
- "mc": 4 plausible options, "correctIndex" (0-3), "correctExplanation" (in Russian), "optionExplanations" {"0": "...", "1": "...", "2": "...", "3": "..."} explaining in Russian why THAT exact option fits or fails here.
- "cloze": "prompt" with "___ (verb/hint)", "acceptedAnswers" array, "explanation" in Russian.
- "rewriting": "sourceSentence", "instruction" (in Russian), "referenceAnswers" (1-2 strings), "explanation" in Russian.
- "translation": natural Russian "ru", "referenceAnswers" (1-2 natural English variants), "tenseLogicHint" in Russian.
- "micro_dialogue": "contextLabel" (in Russian), "incomingMessage" (1-2 natural English sentences like Discord/YouTube), "taskHintRu" (in Russian), "sampleAnswers" (1-2 natural replies).

Return ONLY raw valid JSON. No markdown fences, no commentary. Keep Russian explanations concise and sharp so JSON never truncates.
```

#### Промпт 2: Проверка перевода RU → EN / Rewriting / Micro-Dialogue (Groq)
```text
You are a sharp, friendly English tutor evaluating a B1-B2 learner's active output.
Exercise type: {{exercise_type}} ("translation" | "rewriting" | "micro_dialogue")
Prompt / Context shown to user: "{{prompt_context}}"
Target topic(s): {{topics}}
Reference answer(s) if any: {{references}}
User's answer: "{{user_answer}}"
User's existing active error tags (prefer reusing these if applicable): {{existing_user_tags}}

Canonical errorTags dictionary (use ONLY tags from this list, do NOT invent new tag names):
past_simple_vs_present_perfect, present_simple_vs_continuous, past_simple_vs_continuous, past_simple_vs_past_perfect, present_perfect_vs_continuous, will_vs_going_to, future_in_time_clause, future_continuous_vs_simple, would_after_if, wrong_conditional_type, mixed_conditional_error, wish_tense_shift, stative_in_continuous, for_vs_since, wrong_irregular_verb, missing_auxiliary, wrong_question_word_order, subject_verb_agreement, modal_past_error, passive_voice_error, gerund_vs_infinitive, article_or_preposition_error

Evaluate tense/conditional accuracy, grammar, and naturalness. Return ONLY valid JSON:
{
  "status": "perfect" | "acceptable" | "tense_error" | "grammar_error",
  "score": 0,
  "tenseFeedbackRu": "Разбор выбора времени/конструкции на русском: верно ли выбрано и почему.",
  "grammarFeedbackRu": "Замечания по предлогам, артиклям, порядку слов или лексике (или похвала, если чисто).",
  "correctedUserVersion": "Минимально исправленный вариант пользователя.",
  "nativeVersion": "Максимально естественный вариант, как сказал бы носитель.",
  "errorTags": [
    {
      "tag": "canonical_tag_from_list_above",
      "labelRu": "Краткое описание паттерна ошибки на русском"
    }
  ]
}
If the user made no mistakes matching the dictionary, return "errorTags": [].
```

#### Промпт 3: «Уточнить у ИИ» (Follow-up Q&A)
```text
You are continuing a short grammar feedback discussion with a B1-B2 learner.
Original prompt/task: "{{prompt_context}}"
User's English attempt: "{{user_answer}}"
Your previous feedback: "{{previous_feedback_summary}}"
User's follow-up question: "{{user_question}}"

Answer clearly and concisely in Russian (3-5 sentences max). Address their exact doubt (e.g., difference between casual spoken English in shows/YouTube vs standard grammar, or why the meaning shifts). Do not output JSON — reply in plain readable text.
```

#### Промпт 4: Пакетный экспорт своих предложений для любого внешнего ИИ
```text
Проверь мои английские предложения. Я тренирую активное письмо (уровень B1–B2), особенно выбор времён и условных конструкций.

Для каждого пункта:
1. Верно ли выбрано время/конструкция в этом контексте (если нет — объясни по-русски простым языком, как меняется смысл).
2. Исправь мелкие ошибки (предлоги, артикли, порядок слов).
3. Дай 1 максимально естественный разговорный вариант носителя.

Мои предложения:
{{numbered_list_with_target_topics}}
```

---

## 6. Менеджер Groq API и ротация ключей

### 6.1 Хранение и управление ключами
- Пользователь добавляет 1 или несколько ключей Groq (`gsk_...`) в `localStorage`.
- В интерфейсе ключи маскируются (`gsk_••••a9f2`), у каждого есть заметка, переключатель `enabled` и кнопка «Проверить ключи».
- При экспорте общего бэкапа ключи **не экспортируются по умолчанию** (только при явной галочке).

### 6.2 Политика выбора моделей (без 8B!)
- **Модель по умолчанию:** `llama-3.3-70b-versatile`.
- **Важное ограничение:** Не использовать `llama-3.1-8b-instant` даже в качестве автоматического фолбэка, так как 8B-модели заметно хуже справляются с тонкой грамматикой на русском языке, контрастными объяснениями и строгой валидностью JSON.
- В настройках можно выбрать из списка проверенных 70B+ моделей Groq или вручную вписать ID новой крупной модели Groq (на случай обновлений платформы).

### 6.3 Алгоритм ротации и обработки ошибок
У каждого ключа отслеживаются: `status` (`ready | cooldown | invalid`), `cooldownUntil`, `lastUsedAt`, `lastError`.
1. **Round-Robin:** Из активных ключей (`enabled && status !== 'invalid' && cooldownUntil <= now`) берётся следующий по кругу ключ.
2. **При `429 Too Many Requests`:**
   - Ставится **фиксированный cooldown на 60 секунд** (`cooldownUntil = Date.now() + 60_000`) — без расчёта на чтение заголовка `retry-after`, который в браузере часто скрыт CORS-политикой.
   - Запрос автоматически повторяется со следующим доступным ключом.
3. **При `400 Bad Request` (`json_validate_failed`):** При длинных объяснениях на русском с кавычками/апострофами режим `response_format: { type: "json_object" }` в Groq иногда отклоняет валидный по смыслу ответ. `groqClient.ts` автоматически повторяет этот запрос **без `response_format`** (на том же или следующем ключе) и прогоняет сырой текст ответа через парсер очистки markdown (`jsonImportService`).
4. **При `401 / 403`:** Ключ помечается как `invalid`, запрос сразу переходит на следующий ключ.
5. **При `5xx` / сетевой ошибке:** Пауза ~1.2 сек и 1 повторная попытка на следующем ключе.
6. **Если все ключи недоступны:** Понятное сообщение с таймером до выхода ближайшего ключа из cooldown и предложением скопировать промпт для внешнего ИИ.

---

## 7. UI/UX требования

- **Тёмная тема по умолчанию** (+ переключатель на светлую).
- **Навигация:**
  1. `Сегодня (15 мин)` *(после Итерации 3 — главный экран быстрого старта)*
  2. `Лесенка` — маршрут обучения + Custom Mix
  3. `Справочник` — лаконичная таблица 3×4, конфликты, Conditionals, Stative Verbs
  4. `Перевод и Диалоги` — RU → EN, Rewriting, Micro-Dialogue, Свободное письмо + Дневник
  5. `Ошибки` — очередь SRS + Лог типичных ошибок
  6. `База и Генератор` — генератор Groq (5–8 шт.), импорт/экспорт JSON
  7. `Прогресс и Настройки` — точность по темам, ключи Groq, бэкапы
- **Горячие клавиши:** `1–4` для MC-разминки, `Enter` для отправки/перехода дальше.
- **Быстрая шпаргалка (`?`):** Модалка со шпаргалкой по текущим темам прямо внутри любого упражнения без потери прогресса.
- **Web Speech API (Итерация 2):** Если браузер не поддерживает распознавание речи, кнопка микрофона мягко сообщает об этом («Работает в Chrome / Edge»), не ломая интерфейс.

---

## 8. Дорожная карта реализации (Roadmap)

Разработка разбита на узкие, проверяемые этапы, чтобы удерживать чистый контекст, не плодить заглушки и проверять реальную работу Groq и IndexedDB с первых же шагов:

### Итерация 1А: Фундамент + Groq + Ядро перевода (первый рабочий билд)
- Инициализация Vite + React + TypeScript + Tailwind CSS + **`idb`**, **`zod`**, **`zustand`** (переключение вкладок через state, без `react-router`).
- Типы и Zod-схемы (`types/`), словарь каноничных тегов (`errorTags.ts`).
- **IndexedDB (`db.ts`)**: создание сразу всех **4 сторов** (`questions`, `journal`, `srs`, `errorLog`) в первой версии схемы (чтобы избежать багов с миграциями в будущем) + `settingsService.ts` (`localStorage`).
- **Менеджер ключей Groq (`groqClient.ts`):** Round-Robin, фиксированный cooldown 60с на `429`, авто-фолбэк при `400 json_validate_failed`, только 70B+ модели (`llama-3.3-70b-versatile`) + экран настроек и проверки ключей.
- **Лаконичный справочник:** текстовая таблица 3×4 (`+ / - / ?`) + карточки конфликтных пар.
- **Один полностью рабочий активный тренажёр:** Перевод **RU → EN** (с подсказкой и вслепую) + проверка через Groq (`aiService.ts`) + офлайн-фолбэк + кнопка **«Уточнить у ИИ»** под карточкой разбора.
- Компактный `starterQuestions.ts` (строго **10–15 заданий** без заглушек).

### Итерация 1Б: Лесенка, Режимы письма и Бесконечный JSON
- Расширяемый каталог тем (`curriculum.ts`) + интерфейс «Лесенки» (стартовый фокус на Блоках 1–3, но структура готова на все блоки) + Custom Mix.
- Короткая разминка **Multiple Choice** с контрастным разбором каждого варианта.
- **Micro-Dialogue** («Ответ на реплику») + свободное письмо с сохранением в дневник IndexedDB и пакетным экспортом промпта для любого ИИ.
- **Бесконечная база:** Генератор Groq пачками по **5–8 заданий** + парсер ручного импорта JSON на базе **Zod `safeParse`** с частичным пропуском битых элементов, превью и дедупликацией.

### Итерация 2: Полная программа, Rewriting, Cloze, SRS, Лог ошибок и Голос
- Дополнение «Лесенки» и справочника до всех 12 времён + **Conditionals (0, 1, 2, 3, Mixed)** + **`wish / if only`** + **Stative Verbs**.
- Реализация механик **Cloze** (с безопасной нормализацией из `textNormalize.ts`, не трогающей `'d` и `'s`) и **Rewriting** (трансформация предложений).
- **Лог типичных ошибок (`errorLogService.ts`)** с автоматическим сбором каноничных `errorTags` из ответов Groq и подмешиванием топ-слабых мест в промпт генератора (`{{user_weak_patterns}}`).
- Очередь **«Работа над ошибками» (SRS)** в IndexedDB.
- **Web Speech API:** голосовой ввод (STT) и TTS-озвучка исправленных и естественных фраз (Shadowing).
- Полный экспорт/импорт бэкапа в JSON.

### Итерация 3: Ежедневная сессия, аналитика и полировка
- Сборка экрана **«Сегодня (15 минут в день)»** с автоподбором сбалансированной сессии.
- Компактная статистика точности и прогресса по всем темам `TOPIC_CATALOG`.
- Горячие клавиши (`1–4`, `Enter`), кнопка быстрой шпаргалки `?` внутри упражнений, адаптив под мобильные экраны.
- Подготовка задела под **Блок 7** (модальные в прошлом, пассив, герундий/инфинитив) и финальная проверка сборки (`npm run build`).

### Регламент сборки (как вести разработку)
1. **Не просить реализовать весь `SPEC.md` одним залпом.** Использовать этот файл как референс и двигаться узкими задачами (сначала каркас + `db.ts` + `groqClient.ts`, затем один тренажёр за раз).
2. После каждого шага запускать `npm run build` / проверку типов TypeScript.
3. Сразу после завершения **Итерации 1А** протестировать приложение в браузере с реальным ключом Groq, чтобы проверить ротацию, парсинг JSON и промпты на практике до перехода к Итерации 1Б.
