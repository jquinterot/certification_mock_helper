import { test, expect } from '../../fixtures';
import { EXAM_IDS } from '../../utils/constants';

test.describe('Retake Exam', () => {
  test('should retake exam from results screen', async ({ completedExamPage: page, resultsScreenPage, startScreenPage }) => {
    await test.step('Click retake button on results screen', async () => {
      await resultsScreenPage.retake();
    });

    await test.step('Start screen is visible again', async () => {
      await startScreenPage.expectReady();
    });
  });

  test('should complete retaken exam and see results again', async ({ completedExamPage: page, resultsScreenPage, examSteps, navigationSteps }) => {
    test.slow();

    await test.step('Click retake', async () => {
      await resultsScreenPage.retake();
      await page.waitForLoadState('domcontentloaded');
      await page.getByTestId('start-exam-button').click();
      await expect(page.getByTestId('question-0')).toBeVisible();
    });

    await test.step('Complete the retaken exam', async () => {
      await examSteps.completeExamAndExpectResults();
    });
  });
});