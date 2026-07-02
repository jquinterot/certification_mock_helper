import { test, expect } from '../../fixtures';
import { EXAM_IDS, CATEGORIES } from '../../utils/constants';

test.describe('Review Mode', () => {
  test('should review all answers from results screen', async ({ completedExamPage: page, resultsScreenPage, examScreenPage }) => {
    await test.step('Click Review All Answers', async () => {
      await resultsScreenPage.reviewAll();
    });

    await test.step('Exam screen is visible in review mode', async () => {
      await examScreenPage.expectQuestionVisible(0);
    });

    await test.step('Answer options show correctness (disabled)', async () => {
      const optionA = examScreenPage.answerOption(0, 'a');
      await expect(optionA).toBeVisible();
      await expect(optionA).toBeDisabled();
    });

    await test.step('Explanation panel is visible in review mode', async () => {
      await expect(examScreenPage.explanationPanel(0)).toBeVisible();
    });
  });

  test('should review flagged answers from results screen', async ({ cleanPage: page, examSteps, examScreenPage, resultsScreenPage }) => {
    test.slow();

    await test.step('Navigate to ISTQB Foundation exam', async () => {
      await page.getByTestId('category-card-istqb-testing').click();
      await page.getByTestId(`exam-card-${EXAM_IDS.ISTQB_FOUNDATION}`).click();
      await page.getByTestId('start-exam-button').click();
      await expect(page.getByTestId('question-0')).toBeVisible();
    });

    await test.step('Answer all questions and flag some', async () => {
      const total = await examScreenPage.getQuestionCount();
      for (let i = 0; i < total; i++) {
        await examScreenPage.goToQuestion(i);
        await examScreenPage.selectAnswer(i, 'a');
        if (i === 0 || i === 1) {
          await examScreenPage.flagCurrentQuestion();
        }
      }
    });

    await test.step('Submit exam', async () => {
      await examScreenPage.submitExam();
      await expect(page.getByTestId('submit-dialog')).toBeVisible();
      await page.getByTestId('submit-dialog-confirm').click();
      await expect(page.getByTestId('results-pass-fail-badge')).toBeVisible({ timeout: 15000 });
    });

    await test.step('Review flagged button is visible', async () => {
      await expect(resultsScreenPage.reviewFlaggedButton).toBeVisible();
    });

    await test.step('Click Review Flagged', async () => {
      await resultsScreenPage.reviewFlaggedButton.click();
      await examScreenPage.expectQuestionVisible(0);
    });
  });
});