import { test, expect } from '../../fixtures';
import { CATEGORIES } from '../../utils/constants';
import { getAllCategories, getExamsByCategory } from '../../utils/factories';

test.describe('Category Menu', () => {
  test('should display AWS Cloud category with exam cards', async ({ cleanPage: page, homePage, categoryMenuPage }) => {
    await test.step('Navigate to AWS Cloud category', async () => {
      await homePage.selectCategory('aws');
    });

    await test.step('Category heading is visible', async () => {
      await categoryMenuPage.expectHeadingVisible('AWS Cloud');
    });

    await test.step('Exam cards are displayed', async () => {
      await expect(categoryMenuPage.examCards.first()).toBeVisible();
    });
  });

  test('should navigate back to home when clicking back button', async ({ cleanPage: page, homePage, categoryMenuPage }) => {
    await test.step('Navigate to category page', async () => {
      await homePage.selectCategory('aws');
    });

    await test.step('Click back button', async () => {
      await categoryMenuPage.goBack();
    });

    await test.step('Home page is displayed', async () => {
      await expect(homePage.categoryCardAws).toBeVisible();
    });
  });

  test('should navigate to start screen when selecting an exam', async ({ cleanPage: page, homePage, categoryMenuPage, startScreenPage }) => {
    await test.step('Navigate to category page', async () => {
      await homePage.selectCategory('aws');
    });

    await test.step('Click on first exam card', async () => {
      await categoryMenuPage.examCards.first().click();
    });

    await test.step('Start screen is displayed', async () => {
      await expect(startScreenPage.startExamButton).toBeVisible();
    });
  });

  test('should display exam details correctly', async ({ cleanPage: page, homePage, categoryMenuPage }) => {
    await test.step('Navigate to category page', async () => {
      await homePage.selectCategory('aws');
    });

    await test.step('Exam card shows details', async () => {
      await expect(categoryMenuPage.examCards.first()).toBeVisible();
    });
  });

  test('should toggle theme on category page', async ({ cleanPage: page, homePage, themeSteps }) => {
    await test.step('Navigate to category page', async () => {
      await homePage.selectCategory('aws');
    });

    await test.step('Toggle theme', async () => {
      await themeSteps.verifyThemeToggle();
    });
  });
});

// ─── Data-Driven: Category Navigation ─────────────────────────────────────────

test.describe('Data-Driven: Category Navigation', () => {
  const categories = getAllCategories();

  for (const category of categories) {
    test(`should navigate to ${category.name} category page`, async ({ cleanPage: page, homePage, categoryMenuPage }) => {
      await test.step(`Click ${category.name} card`, async () => {
        await homePage.selectCategory(category.name === CATEGORIES.AWS ? 'aws' : 'istqb');
      });

      await test.step(`${category.name} heading is visible`, async () => {
        await categoryMenuPage.expectHeadingVisible(category.name);
      });

      await test.step('Exam cards are displayed', async () => {
        await expect(categoryMenuPage.examCards.first()).toBeVisible();
      });
    });
  }
});

// ─── Data-Driven: Exam Selection ──────────────────────────────────────────────

test.describe('Data-Driven: Exam Selection', () => {
  const exams = getExamsByCategory(CATEGORIES.AWS);

  for (const exam of exams) {
    test(`should navigate to start screen for ${exam.name}`, async ({ cleanPage: page, homePage, categoryMenuPage, startScreenPage }) => {
      await test.step('Navigate to AWS Cloud category', async () => {
        await homePage.selectCategory('aws');
      });

      await test.step(`Click ${exam.name} exam card`, async () => {
        await categoryMenuPage.selectExam(exam.id);
      });

      await test.step('Start screen is displayed', async () => {
        await startScreenPage.expectReady();
      });
    });
  }
});