import { test as base, expect, type Page } from '@playwright/test';
import {
  HomePage,
  CategoryMenuPage,
  StartScreenPage,
  ExamScreenPage,
  ResultsScreenPage,
  ExamHistoryPage,
  ExitDialogPage,
  SubmitDialogPage,
} from '../pages';
import { NavigationSteps, ExamSteps, ThemeSteps } from '../steps';
import {
  cleanStorage,
  cleanHomePage,
  completeFullExam,
  navigateBackToStartScreen,
} from '../utils/helpers';
import { EXAM_IDS, CATEGORIES } from '../utils/constants';

export { expect };

// ─────────────────────────────────────────────────────────────────────────────
// Custom Fixtures
// ─────────────────────────────────────────────────────────────────────────────

/**
 * The custom test fixture provides:
 * - `cleanPage`: Page with auto-cleaned storage before/after each test
 * - Page Object Model instances (auto-instantiated, zero-cost)
 * - Step library instances (auto-instantiated)
 * - `completedExamPage`: Page that has completed an exam and is on the results screen
 * - `historyPage`: Page navigated to the exam history page after completing an exam
 */
type AppFixtures = {
  cleanPage: Page;
  homePage: HomePage;
  categoryMenuPage: CategoryMenuPage;
  startScreenPage: StartScreenPage;
  examScreenPage: ExamScreenPage;
  resultsScreenPage: ResultsScreenPage;
  examHistoryPage: ExamHistoryPage;
  exitDialogPage: ExitDialogPage;
  submitDialogPage: SubmitDialogPage;
  navigationSteps: NavigationSteps;
  examSteps: ExamSteps;
  themeSteps: ThemeSteps;
  completedExamPage: Page;
  historyPage: Page;
};

export const test = base.extend<AppFixtures>({
  // Auto-cleaning page fixture: clears storage before and after each test
  cleanPage: async ({ page }, use) => {
    await cleanHomePage(page);
    await use(page);
    await cleanStorage(page);
  },

  // POM fixtures — zero-cost, just instantiates the class
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  categoryMenuPage: async ({ page }, use) => {
    await use(new CategoryMenuPage(page));
  },

  startScreenPage: async ({ page }, use) => {
    await use(new StartScreenPage(page));
  },

  examScreenPage: async ({ page }, use) => {
    await use(new ExamScreenPage(page));
  },

  resultsScreenPage: async ({ page }, use) => {
    await use(new ResultsScreenPage(page));
  },

  examHistoryPage: async ({ page }, use) => {
    await use(new ExamHistoryPage(page));
  },

  exitDialogPage: async ({ page }, use) => {
    await use(new ExitDialogPage(page));
  },

  submitDialogPage: async ({ page }, use) => {
    await use(new SubmitDialogPage(page));
  },

  // Step library fixtures
  navigationSteps: async ({ page }, use) => {
    await use(new NavigationSteps(page));
  },

  examSteps: async ({ page }, use) => {
    await use(new ExamSteps(page));
  },

  themeSteps: async ({ page }, use) => {
    await use(new ThemeSteps(page));
  },

  // Context fixture: completes an entire exam and lands on the results screen
  completedExamPage: async ({ page }, use) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await cleanStorage(page);
    await completeFullExam(page, EXAM_IDS.ISTQB_FOUNDATION, CATEGORIES.ISTQB);
    await use(page);
    await cleanStorage(page);
  },

  // Context fixture: completes an exam then navigates to the history page
  historyPage: async ({ page }, use) => {
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    await cleanStorage(page);
    await completeFullExam(page, EXAM_IDS.ISTQB_FOUNDATION, CATEGORIES.ISTQB);
    await navigateBackToStartScreen(page, CATEGORIES.ISTQB, EXAM_IDS.ISTQB_FOUNDATION);
    await page.getByTestId('view-history-button').click();
    await expect(page.getByTestId('best-score')).toBeVisible({ timeout: 10000 });
    await use(page);
    await cleanStorage(page);
  },
});