import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { ExamScreenPage, SubmitDialogPage } from '../pages';
import { CATEGORIES } from './constants';

/** Clean all storage on the given page. Safe to call on any origin. */
export async function cleanStorage(page: Page): Promise<void> {
  try {
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
  } catch {
    // Ignore SecurityError on restricted origins (e.g., about:blank)
  }
}

/** Navigate to home, clear storage, and reload for a clean state. */
export async function cleanHomePage(page: Page): Promise<void> {
  await page.goto('/');
  await cleanStorage(page);
  await page.reload();
  await page.waitForLoadState('domcontentloaded');
}

/** Navigate from home to a category's start screen. */
export async function navigateToStartScreen(
  page: Page,
  categoryId: string,
  examId: string
): Promise<void> {
  const categoryKey = categoryId === CATEGORIES.AWS ? 'aws' : 'istqb';
  await page
    .getByTestId(
      `category-card-${categoryKey === 'aws' ? 'aws-cloud' : 'istqb-testing'}`
    )
    .click();
  await expect(
    page.getByRole('heading', { name: categoryId, exact: true })
  ).toBeVisible();
  await page.getByTestId(`exam-card-${examId}`).click();
  await expect(page.getByTestId('start-exam-button')).toBeVisible();
}

/** Start an exam from the start screen. */
export async function startExam(page: Page): Promise<void> {
  await page.getByTestId('start-exam-button').click();
  await expect(page.getByTestId('question-0')).toBeVisible();
}

/** Complete an exam by answering all with option 'a', submit, and wait for results. */
export async function completeExam(page: Page): Promise<void> {
  const examScreen = new ExamScreenPage(page);
  const submitDialog = new SubmitDialogPage(page);

  await examScreen.answerAllQuestions('a');
  await examScreen.submitExam();
  await expect(submitDialog.dialog).toBeVisible();
  await submitDialog.confirmSubmit();

  await expect(page.getByTestId('results-pass-fail-badge')).toBeVisible({
    timeout: 15000,
  });
}

/** Full flow: navigate to start screen, start exam, complete it, land on results. */
export async function completeFullExam(
  page: Page,
  examId: string = 'istqb-foundation',
  category: string = CATEGORIES.ISTQB
): Promise<void> {
  await navigateToStartScreen(page, category, examId);
  await startExam(page);
  await completeExam(page);
}

/** Navigate from results back to the start screen. */
export async function navigateBackToStartScreen(
  page: Page,
  category: string = CATEGORIES.ISTQB,
  examId: string = 'istqb-foundation'
): Promise<void> {
  await page.getByTestId('back-button').click();
  const categoryCardId =
    category === CATEGORIES.AWS
      ? 'category-card-aws-cloud'
      : 'category-card-istqb-testing';
  await expect(page.getByTestId(categoryCardId)).toBeVisible();
  await navigateToStartScreen(page, category, examId);
}

/**
 * Inject pre-completed exam state directly into localStorage to skip
 * the UI flow for test setup. Much faster than completing via UI clicks.
 */
export async function injectCompletedExamState(page: Page, examId: string, testSet: number = 1): Promise<void> {
  const examScreen = new ExamScreenPage(page);
  const questionCount = await examScreen.getQuestionCount();
  const answers: Record<number, number> = {};
  for (let i = 0; i < questionCount; i++) {
    answers[i] = 0; // Answer 'a' (index 0) for all questions
  }
  await page.evaluate(({ examId, testSet, answers, questionCount }) => {
    const testResult = {
      id: `e2e-${Date.now()}`,
      examId,
      testSet,
      mode: 'full',
      score: { correct: questionCount, total: questionCount, percentage: 100 },
      answers,
      timeElapsed: 60,
      completedAt: new Date().toISOString(),
      passed: true,
    };
    const existing = JSON.parse(localStorage.getItem('examHistory') || '{"attempts":[],"bestScore":0,"averageScore":0,"totalAttempts":0}');
    existing.attempts.push(testResult);
    existing.bestScore = 100;
    existing.averageScore = 100;
    existing.totalAttempts = existing.attempts.length;
    localStorage.setItem('examHistory', JSON.stringify(existing));
  }, { examId, testSet, answers, questionCount });
}

export * from './constants';
export * from './factories';