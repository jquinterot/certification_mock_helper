import { test, expect } from '../../fixtures';
import { EXAM_IDS } from '../../utils/constants';

test.describe('Mobile & Responsive Design', () => {
  test('home page displays correctly on mobile viewport', async ({ cleanPage: page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    await test.step('Category cards are visible on mobile', async () => {
      await expect(page.getByTestId('category-card-aws-cloud')).toBeVisible();
      await expect(page.getByTestId('category-card-istqb-testing')).toBeVisible();
    });

    await test.step('Theme toggle is visible on mobile', async () => {
      await expect(page.getByTestId('theme-toggle')).toBeVisible();
    });

    await test.step('Stats are visible on mobile', async () => {
      await expect(page.getByText('Certifications').first()).toBeVisible();
      await expect(page.getByText('Test Sets')).toBeVisible();
      await expect(page.getByText('Total Questions')).toBeVisible();
    });
  });

  test('category page displays correctly on tablet viewport', async ({ cleanPage: page, homePage }) => {
    await page.setViewportSize({ width: 768, height: 1024 });

    await test.step('Navigate to category page', async () => {
      await homePage.selectCategory('aws');
      await expect(page.getByRole('heading', { name: 'AWS Cloud', exact: true })).toBeVisible();
    });

    await test.step('Exam cards are visible on tablet', async () => {
      await expect(page.locator('[data-test-id^="exam-card-"]').first()).toBeVisible();
    });
  });

  test('exam screen displays correctly on mobile viewport', async ({ cleanPage: page, examSteps, examScreenPage }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    await test.step('Start ISTQB Foundation exam', async () => {
      await page.getByTestId('category-card-istqb-testing').click();
      await page.getByTestId(`exam-card-${EXAM_IDS.ISTQB_FOUNDATION}`).click();
      await examSteps.startExam();
    });

    await test.step('Question card is visible on mobile', async () => {
      await examScreenPage.expectQuestionVisible(0);
    });

    await test.step('Answer options are visible on mobile', async () => {
      await expect(examScreenPage.answerOption(0, 'a')).toBeVisible();
      await expect(examScreenPage.answerOption(0, 'b')).toBeVisible();
    });

    await test.step('Question navigator exists on mobile (may be hidden by responsive design)', async () => {
      await expect(examScreenPage.questionNavigator).toBeAttached();
    });

    await test.step('Can answer and navigate on mobile', async () => {
      await examScreenPage.selectAnswer(0, 'a');
      await examScreenPage.expectAnsweredCount(1);
    });
  });

  test('results screen displays correctly on mobile viewport', async ({ completedExamPage: page, resultsScreenPage }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    await test.step('Results elements are visible on mobile', async () => {
      await resultsScreenPage.expectResultsVisible();
      await expect(resultsScreenPage.domainBreakdown).toBeVisible();
    });

    await test.step('Action buttons are visible on mobile', async () => {
      await expect(resultsScreenPage.reviewAllButton).toBeVisible();
      await expect(resultsScreenPage.retakeButton).toBeVisible();
    });
  });
});