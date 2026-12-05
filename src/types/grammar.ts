export type TopicId = string;

export type TopicCategory =
  | 'present'
  | 'past'
  | 'future'
  | 'conditionals'
  | 'extensions';

export interface TopicMeta {
  id: TopicId;
  title: string;
  shortTitle: string;
  category: TopicCategory;
  descriptionRu: string;
  formula?: string;
}

export type StepType = 'study' | 'contrast' | 'cumulative' | 'master';

export interface CurriculumStep {
  id: string;
  blockId: string;
  stepNumber: string;
  title: string;
  topics: TopicId[];
  stepType: StepType;
  summaryRu: string;
}

export interface CurriculumBlock {
  id: string;
  title: string;
  subtitle: string;
  isExtension?: boolean;
}
