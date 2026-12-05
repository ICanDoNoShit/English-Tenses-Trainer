export interface CanonicalErrorTag {
  tag: string;
  labelRu: string;
}

export const CANONICAL_ERROR_TAGS: CanonicalErrorTag[] = [
  { tag: 'past_simple_vs_present_perfect', labelRu: 'Past Simple вместо Present Perfect (или наоборот)' },
  { tag: 'present_simple_vs_continuous', labelRu: 'Present Simple вместо Continuous (привычка vs процесс)' },
  { tag: 'past_simple_vs_continuous', labelRu: 'Past Simple вместо Past Continuous (событие vs фон)' },
  { tag: 'past_simple_vs_past_perfect', labelRu: 'Нарушена хронология прошлого (Past Simple vs Past Perfect)' },
  { tag: 'present_perfect_vs_continuous', labelRu: 'Результат vs длительность (Present Perfect vs Continuous)' },
  { tag: 'will_vs_going_to', labelRu: 'Спонтанное will vs запланированное going to' },
  { tag: 'future_in_time_clause', labelRu: 'will после when/if/until/as soon as в придаточном времени' },
  { tag: 'future_continuous_vs_simple', labelRu: 'Future Continuous vs Future Simple' },
  { tag: 'future_perfect_error', labelRu: 'Ошибка в Future Perfect / Future Perfect Continuous' },
  { tag: 'connectors_error', labelRu: 'Ошибка в союзах и связках (despite / although / unless)' },
  { tag: 'would_after_if', labelRu: 'would в условии после if (в 1st/2nd/3rd Conditional)' },
  { tag: 'wrong_conditional_type', labelRu: 'Неверный тип Conditional (реальность vs гипотеза)' },
  { tag: 'mixed_conditional_error', labelRu: 'Ошибка в Mixed Conditional (связь прошлого и настоящего)' },
  { tag: 'wish_tense_shift', labelRu: 'Отсутствует сдвиг времени назад после I wish / If only' },
  { tag: 'stative_in_continuous', labelRu: 'Глагол состояния (stative verb) в форме Continuous' },
  { tag: 'for_vs_since', labelRu: 'Путаница предлогов длительности for / since' },
  { tag: 'wrong_irregular_verb', labelRu: 'Неверная форма неправильного глагола (V2/V3)' },
  { tag: 'double_past_with_did', labelRu: 'Двойное прошедшее после did/didn’t (didn’t played → didn’t play)' },
  { tag: 'extra_be_before_verb', labelRu: 'Лишний глагол be перед обычным глаголом (it’s depends / are have)' },
  { tag: 'missing_auxiliary', labelRu: 'Пропущен или неверный вспомогательный глагол (do/did/have/be)' },
  { tag: 'wrong_question_word_order', labelRu: 'Нарушен порядок слов в вопросе' },
  { tag: 'subject_verb_agreement', labelRu: 'Согласование подлежащего и глагола (-s, is/are, was/were)' },
  { tag: 'modal_past_error', labelRu: 'Ошибка в модальном глаголе прошлого (should/might have + V3)' },
  { tag: 'passive_voice_error', labelRu: 'Ошибка в пассивном залоге (be + V3)' },
  { tag: 'gerund_vs_infinitive', labelRu: 'Герундий (-ing) вместо инфинитива (to V) или наоборот' },
  { tag: 'article_or_preposition_error', labelRu: 'Ошибка в артиклях (a/the) или предлогах' },
];

export const CANONICAL_TAG_MAP: Record<string, CanonicalErrorTag> = Object.fromEntries(
  CANONICAL_ERROR_TAGS.map((item) => [item.tag, item])
);
