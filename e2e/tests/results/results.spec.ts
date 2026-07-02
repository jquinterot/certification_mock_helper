import { test, expect } from '../../fixtures';
import { CATEGORIES, EXAM_IDS } from '../../utils/constants';
import { getExam } from '../../utils/factories';

test.describe('Results Screen', () => {
  test('should display results with all required elements', async ({ completedExamPage: page, resultsScreenPage }) => {
    await test.step('All result elements are visible', async () => {
      await resultsScreenPage.expectResultsVisible();
    });
  });

  test('should display domain breakdown section', async ({ completedExamPage: page, resultsScreenPage }) => {
    await test.step('Domain breakdown section is visible', async () => {
      await expect(resultsScreenPage.domainBreakdown).toBeVisible();
    });
  });

  test('should have review all button', async ({ completedExamPage: page, resultsScreenPage }) => {
    await test.step('Review all button is visible', async () => {
      await expect(resultsScreenPage.reviewAllButton).toBeVisible();
    });
  });

  test('should have retake exam button', async ({ completedExamPage: page, resultsScreenPage }) => {
    await test.step('Retake button is visible', async () => {
      await expect(resultsScreenPage.retakeButton).toBeVisible();
    });
  });

  test('should toggle theme on results page', async ({ completedExamPage: page, themeSteps }) => {
    await test.step('Theme toggle works on results page', async () => {
      await themeSteps.verifyThemeToggle();
    });
  });

  test('should navigate back to start screen from results', async ({ completedExamPage: page, resultsScreenPage, homePage, navigationSteps, startScreenPage }) => {
    await test.step('Click back to home button', async () => {
      await resultsScreenPage.goBack();
      await expect(homePage.categoryCardIstqb).toBeVisible();
    });

    await test.step('Navigate to start screen', async () => {
      await navigationSteps.navigateToStartScreen(CATEGORIES.ISTQB, EXAM_IDS.ISTQB_FOUNDATION);
    });

    await test.step('Start screen is visible', async () => {
      await startScreenPage.expectReady();
    });
  });
});