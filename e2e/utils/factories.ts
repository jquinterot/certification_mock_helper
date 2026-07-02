import examData from '../data/exams.json';

/**
 * Factory Design Pattern: Dynamically create test data objects.
 * Centralizes test data creation so scenarios can be generated
 * with different datasets without duplicating test logic.
 */

export interface ExamTestData {
  id: string;
  name: string;
  shortName: string;
  category: string;
  description: string;
  questionCount: number;
  durationMinutes: number;
  passingScore: number;
  testSetCount: number;
  domains: string[];
}

export interface CategoryTestData {
  name: string;
  testIdCard: string;
  examIds: string[];
}

export interface ExamConfig {
  examId: string;
  mode: 'full' | 'section';
  testSet: number;
}

/** Get all exam test data from the external JSON file. */
export function getAllExams(): ExamTestData[] {
  return examData.exams as ExamTestData[];
}

/** Get all category test data from the external JSON file. */
export function getAllCategories(): CategoryTestData[] {
  return examData.categories as CategoryTestData[];
}

/** Get a specific exam by ID. */
export function getExam(examId: string): ExamTestData {
  const exam = getAllExams().find((e) => e.id === examId);
  if (!exam) throw new Error(`Exam not found: ${examId}`);
  return exam;
}

/** Get all exams in a category. */
export function getExamsByCategory(category: string): ExamTestData[] {
  return getAllExams().filter((e) => e.category === category);
}

/** Get a category by name. */
export function getCategory(name: string): CategoryTestData {
  const category = getAllCategories().find((c) => c.name === name);
  if (!category) throw new Error(`Category not found: ${name}`);
  return category;
}

/**
 * Factory: Create an exam configuration with optional overrides.
 * @example
 * const config = createExamConfig({ examId: 'istqb-foundation', mode: 'section' });
 */
export function createExamConfig(overrides: Partial<ExamConfig> = {}): ExamConfig {
  return {
    examId: 'aws-ml',
    mode: 'full',
    testSet: 1,
    ...overrides,
  };
}

/**
 * Factory: Create a set of answer options for a question.
 * Returns all 4 options (a, b, c, d) by default.
 */
export function createAnswerOptions(count: number = 4): string[] {
  const all = ['a', 'b', 'c', 'd'];
  return all.slice(0, count);
}

/**
 * Factory: Get the fast exam (fewest questions) for quick test execution.
 */
export function getFastExam(): ExamTestData {
  return getAllExams().reduce((fastest, current) =>
    current.questionCount < fastest.questionCount ? current : fastest
  );
}

/**
 * Get exam IDs suitable for data-driven testing.
 * By default returns all registered exams.
 */
export function getExamIdsForDataDrivenTests(): string[] {
  return getAllExams().map((e) => e.id);
}