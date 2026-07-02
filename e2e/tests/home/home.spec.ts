import { test, expect } from '../../fixtures';

test.describe('Home Page', () => {
  test('should display the home page with title and description', async ({ cleanPage: page }) => {
    await test.step('I can see the main heading', async () => {
      await expect(page.getByRole('heading', { name: 'Certification Practice Hub' })).toBeVisible();
    });

    await test.step('I can see the description', async () => {
      await expect(page.getByText('Practice exams for AWS and ISTQB certifications')).toBeVisible();
    });
  });

  test('should display both category cards', async ({ cleanPage: page, homePage }) => {
    await test.step('AWS Cloud category card is visible', async () => {
      await expect(homePage.categoryCardAws).toBeVisible();
    });

    await test.step('ISTQB Testing category card is visible', async () => {
      await expect(homePage.categoryCardIstqb).toBeVisible();
    });
  });

  test('should display statistics', async ({ cleanPage: page, homePage }) => {
    await test.step('Stats are visible', async () => {
      await expect(page.getByText('Certifications').first()).toBeVisible();
      await expect(page.getByText('Test Sets')).toBeVisible();
      await expect(page.getByText('Total Questions')).toBeVisible();
    });

    await test.step('Stats contain positive numbers', async () => {
      await homePage.expectStatsPositive();
    });
  });

  test('should toggle theme', async ({ cleanPage: page, homePage, themeSteps }) => {
    await test.step('Theme toggle is visible', async () => {
      await expect(homePage.themeToggle).toBeVisible();
    });

    await test.step('Initial theme state', async () => {
      const text = await homePage.themeToggle.textContent();
      expect(text).toMatch(/Light|Dark/);
    });

    await test.step('Click toggle and verify change', async () => {
      await themeSteps.verifyThemeToggle();
    });
  });

  test('should navigate to AWS Cloud category', async ({ cleanPage: page, homePage, categoryMenuPage }) => {
    await test.step('Click AWS Cloud card', async () => {
      await homePage.selectCategory('aws');
    });

    await test.step('Category page shows AWS Cloud heading', async () => {
      await categoryMenuPage.expectHeadingVisible('AWS Cloud');
    });

    await test.step('Exam cards are displayed', async () => {
      await expect(categoryMenuPage.examCards.first()).toBeVisible();
    });
  });

  test('should navigate to ISTQB Testing category', async ({ cleanPage: page, homePage, categoryMenuPage }) => {
    await test.step('Click ISTQB Testing card', async () => {
      await homePage.selectCategory('istqb');
    });

    await test.step('Category page shows ISTQB Testing heading', async () => {
      await categoryMenuPage.expectHeadingVisible('ISTQB Testing');
    });
  });
});