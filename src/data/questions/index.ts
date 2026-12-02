import type { ExamQuestion } from '@/types';
import { EXAM01_QUESTIONS } from './exam01Questions';
import { EXAM02_QUESTIONS, EXAM03_QUESTIONS } from './exam02And03Questions';
import { CURRICULUM_QUESTIONS } from './curriculumQuestions';

export const QUESTION_BANK: ExamQuestion[] = [
  ...EXAM01_QUESTIONS,
  ...EXAM02_QUESTIONS,
  ...EXAM03_QUESTIONS,
  ...CURRICULUM_QUESTIONS,
];

export const QUESTION_MAP: Record<string, ExamQuestion> = Object.fromEntries(
  QUESTION_BANK.map((q) => [q.id, q])
);

export { EXAM01_QUESTIONS, EXAM02_QUESTIONS, EXAM03_QUESTIONS, CURRICULUM_QUESTIONS };
