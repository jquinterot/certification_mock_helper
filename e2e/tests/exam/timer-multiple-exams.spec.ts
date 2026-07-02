import { test, expect } from '../../fixtures';
import { EXAM_IDS } from '../../utils/constants';

test.describe('Timer & Multiple Exams', () => {
  test('should display a valid timer format during exam', async ({ cleanPage: page, examSteps, examScreenPage }) => {
    await test.step('Navigate to ISTQB Foundation exam', async () => {
      await page.getByTestId('category-card-istqb-testing').click();
      await page.getByTestId(`exam-card-${EXAM_IDS.ISTQB_FOUNDATION}`).click();
      await page.getByTestId('start-exam-button').click();
      await examScreenPage.expectQuestionVisible(0);
    });

    await test.step('Timer is visible', async () => {
      await expect(examScreenPage.timerDisplay).toBeVisible();
    });

    await test.step('Timer shows valid time format', async () => {
      await examScreenPage.expectTimerFormat();
    });
  });

  test('should show multiple attempts in history after completing 2 exams', async ({ cleanPage: page, examSteps, navigationSteps, startScreenPage, examHistoryPage }) => {
    test.slow();

    await test.step('Complete first exam', async () => {
      await navigationSteps.navigateToStartScreen('ISTQB Testing', EXAM_IDS.ISTQB_FOUNDATION);
      await examSteps.startExam();
      await examSteps.completeExamAndExpectResults();
    });

    await test.step('Navigate back and complete second exam', async () => {
      await page.getByTestId('back-button').click();
      await expect(page.getByTestId('category-card-istqb-testing')).toBeVisible();
      await navigationSteps.navigateToStartScreen('ISTQB Testing', EXAM_IDS.ISTQB_FOUNDATION);
      await page.waitForLoadState('domcontentloaded');
      await examSteps.startExam();
      await examSteps.completeExamAndExpectResults();
    });

    await test.step('Navigate to history', async () => {
      await page.getByTestId('back-button').click();
      await expect(page.getByTestId('category-card-istqb-testing')).toBeVisible();
      await page.getByTestId('category-card-istqb-testing').click();
      await page.getByTestId(`exam-card-${EXAM_IDS.ISTQB_FOUNDATION}`).click();
      await startScreenPage.viewHistory();
      await examHistoryPage.expectHistoryVisible();
    });

    await test.step('History shows 2 attempts', async () => {
      await expect(examHistoryPage.attemptItems).toHaveCount(2, { timeout: 10000 });
    });

    await test.step('Total attempts stat shows 2', async () => {
      const attemptsText = await examHistoryPage.totalAttempts.textContent();
      expect(attemptsText).toContain('2');
    });
  });
});