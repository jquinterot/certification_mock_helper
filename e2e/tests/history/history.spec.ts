import { test, expect } from '../../fixtures';

test.describe('Exam History', () => {
  test('should show progress stats after completing an exam', async ({ completedExamPage: page, resultsScreenPage, homePage, navigationSteps, startScreenPage }) => {
    await test.step('Navigate back to home from results', async () => {
      await resultsScreenPage.goBack();
      await expect(homePage.categoryCardIstqb).toBeVisible();
    });

    await test.step('Navigate to start screen', async () => {
      await navigationSteps.navigateToStartScreen('ISTQB Testing', 'istqb-foundation');
    });

    await test.step('Progress section is visible', async () => {
      await expect(startScreenPage.progressBestScore).toBeVisible({ timeout: 10000 });
    });
  });

  test('should display history section after completing exam', async ({ historyPage: page, examHistoryPage }) => {
    await test.step('History page is displayed', async () => {
      await examHistoryPage.expectHistoryVisible();
    });
  });

  test('should display attempt list on history page', async ({ historyPage: page, examHistoryPage }) => {
    await test.step('Attempt items are displayed', async () => {
      await expect(examHistoryPage.attemptItems.first()).toBeVisible({ timeout: 10000 });
    });
  });

  test('should go back from history page', async ({ historyPage: page, examHistoryPage, startScreenPage }) => {
    await test.step('Click back button', async () => {
      await examHistoryPage.goBack();
    });

    await test.step('Start screen is visible', async () => {
      await expect(startScreenPage.startExamButton).toBeVisible({ timeout: 10000 });
    });
  });

  test('should toggle theme on history page', async ({ historyPage: page, themeSteps }) => {
    await test.step('Toggle theme', async () => {
      await themeSteps.verifyThemeToggle();
    });
  });
});