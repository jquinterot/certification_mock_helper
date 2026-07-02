import { test, expect } from '../../fixtures';
import { EXAM_IDS } from '../../utils/constants';

test.describe('Saved Test Resume', () => {
  test('should save and exit exam and see saved test in start screen', async ({ cleanPage: page, examSteps, examScreenPage, startScreenPage }) => {
    await test.step('Navigate to ISTQB Foundation exam', async () => {
      await page.getByTestId('category-card-istqb-testing').click();
      await page.getByTestId(`exam-card-${EXAM_IDS.ISTQB_FOUNDATION}`).click();
      await startScreenPage.expectReady();
    });

    await test.step('Start exam and answer some questions', async () => {
      await examSteps.startExam();
      await examScreenPage.selectAnswer(0, 'a');
      await examScreenPage.goToNext();
      await examScreenPage.expectQuestionVisible(1);
      await examScreenPage.selectAnswer(1, 'b');
    });

    await test.step('Save and exit', async () => {
      await examScreenPage.saveExitButton.click();
      await startScreenPage.expectReady();
    });

    await test.step('Saved test appears in saved test list', async () => {
      await expect(startScreenPage.savedTestItems.first()).toBeVisible({ timeout: 5000 });
    });
  });

  test('should resume a saved test and continue answering', async ({ cleanPage: page, examSteps, examScreenPage, startScreenPage }) => {
    await test.step('Navigate to ISTQB Foundation exam', async () => {
      await page.getByTestId('category-card-istqb-testing').click();
      await page.getByTestId(`exam-card-${EXAM_IDS.ISTQB_FOUNDATION}`).click();
    });

    await test.step('Start exam and answer 2 questions', async () => {
      await examSteps.startExam();
      await examScreenPage.selectAnswer(0, 'a');
      await examScreenPage.goToNext();
      await examScreenPage.expectQuestionVisible(1);
      await examScreenPage.selectAnswer(1, 'b');
    });

    await test.step('Save and exit', async () => {
      await examScreenPage.saveExitButton.click();
      await startScreenPage.expectReady();
    });

    await test.step('Resume the saved test', async () => {
      await expect(startScreenPage.savedTestItems.first()).toBeVisible({ timeout: 5000 });
      await startScreenPage.savedTestItems.first().click();
      // Resume goes to the question where it was saved (question 1, not 0)
      await examScreenPage.expectQuestionVisible(1);
    });

    await test.step('Previously answered questions are preserved', async () => {
      await examScreenPage.expectAnsweredCount(2);
    });
  });
});