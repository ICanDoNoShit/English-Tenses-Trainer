import { PART1_THEORY } from './theory/part1_present_past';
import { PART2_THEORY } from './theory/part2_past_future';
import { PART3_THEORY } from './theory/part3_conditionals';
import { PART4_THEORY } from './theory/part4_extensions';

export interface DetailedRule {
  titleRu: string;
  explanationRu: string;
  examples: { en: string; ru: string }[];
}

export interface DetailedContrast {
  vsTitleRu: string;
  explanationRu: string;
  pairA: { en: string; ru: string };
  pairB: { en: string; ru: string };
}

export interface DetailedTopicTheory {
  id: string;
  deepLogicRu: string;
  allUses: DetailedRule[];
  contrasts: DetailedContrast[];
  exceptionsAndNuancesRu: string[];
}

export const DETAILED_TOPIC_THEORY: Record<string, DetailedTopicTheory> = {
  ...PART1_THEORY,
  ...PART2_THEORY,
  ...PART3_THEORY,
  ...PART4_THEORY,
};
