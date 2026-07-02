import { test, expect } from '../../fixtures';
import { checkAccessibility } from '../../utils/accessibility';
import { EXAM_IDS } from '../../utils/constants';

test.describe('Accessibility (WCAG 2.1 AA)', () => {
  test('home page should have no critical accessibility violations', async ({ cleanPage: page, homePage }) => {
    await test.step('Analyze home page with axe-core', async () => {
      await page.goto('/');
      await page.waitForLoadState('domcontentloaded');
      await checkAccessibility(page, 'Home Page');
    });
  });

  test('category page should have no critical accessibility violations', async ({ cleanPage: page, homePage }) => {
    await test.step('Navigate to category page', async () => {
      await homePage.selectCategory('aws');
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('Analyze category page with axe-core', async () => {
      await checkAccessibility(page, 'Category Page');
    });
  });

  test('start screen should have no critical accessibility violations', async ({ cleanPage: page, navigationSteps }) => {
    await test.step('Navigate to start screen', async () => {
      await navigationSteps.navigateToStartScreen('ISTQB Testing', EXAM_IDS.ISTQB_FOUNDATION);
      await page.waitForLoadState('domcontentloaded');
    });

    await test.step('Analyze start screen with axe-core', async () => {
      await checkAccessibility(page, 'Start Screen');
    });
  });

  test('exam screen should have no critical accessibility violations', async ({ cleanPage: page, examSteps, examScreenPage }) => {
    await test.step('Start exam', async () => {
      await page.getByTestId('category-card-istqb-testing').click();
      await page.getByTestId(`exam-card-${EXAM_IDS.ISTQB_FOUNDATION}`).click();
      await page.getByTestId('start-exam-button').click();
      await expect(page.getByTestId('question-0')).toBeVisible();
    });

    await test.step('Analyze exam screen with axe-core', async () => {
      await checkAccessibility(page, 'Exam Screen');
    });
  });

  test('results screen should have no critical accessibility violations', async ({ completedExamPage: page }) => {
    await test.step('Analyze results screen with axe-core', async () => {
      await checkAccessibility(page, 'Results Screen');
    });
  });

  test('history page should have no critical accessibility violations', async ({ historyPage: page }) => {
    await test.step('Analyze history page with axe-core', async () => {
      await checkAccessibility(page, 'History Page');
    });
  });

  test('keyboard navigation: Tab through home page', async ({ browserName, cleanPage: page }) => {
    test.fixme(browserName === 'firefox' || browserName === 'webkit',
      'Tab order varies by browser engine; known limitation');

    await test.step('Tab key moves focus through interactive elements', async () => {
      await page.keyboard.press('Tab');
      const focusedTag = await page.evaluate(() => document.activeElement?.tagName);
      expect(['BUTTON', 'A', 'INPUT', 'SELECT']).toContain(focusedTag);
    });

    await test.step('Tab reaches theme toggle', async () => {
      for (let i = 0; i < 20; i++) {
        await page.keyboard.press('Tab');
        const focusedTestId = await page.evaluate(() =>
          document.activeElement?.getAttribute('data-test-id')
        );
        if (focusedTestId === 'theme-toggle') return;
      }
      const focusedTestId = await page.evaluate(() =>
        document.activeElement?.getAttribute('data-test-id')
      );
      expect(focusedTestId).toBe('theme-toggle');
    });
  });
});