import { test, expect } from '../../fixtures';
import { EXAM_IDS } from '../../utils/constants';

test.describe('Section Mode', () => {
  test.beforeEach(async ({ cleanPage: page, navigationSteps }) => {
    await navigationSteps.navigateToStartScreen('ISTQB Testing', EXAM_IDS.ISTQB_FOUNDATION);
  });

  test('should select section mode and display domain selection', async ({ startScreenPage }) => {
    await test.step('Click section mode card', async () => {
      await startScreenPage.selectMode('section');
    });

    await test.step('Domain cards are displayed', async () => {
      await expect(startScreenPage.domainCards.first()).toBeVisible();
    });

    await test.step('Start button is disabled until domain selected', async () => {
      await expect(startScreenPage.startExamButton).toBeDisabled();
    });
  });

  test('should start section exam after selecting a domain', async ({ startScreenPage, examScreenPage }) => {
    await test.step('Select section mode', async () => {
      await startScreenPage.selectMode('section');
    });

    await test.step('Select first domain', async () => {
      const firstDomain = startScreenPage.domainCards.first();
      const domainKey = await firstDomain.getAttribute('data-test-id');
      const key = domainKey?.replace('domain-card-', '');
      if (key) {
        await startScreenPage.selectDomain(key);
      }
    });

    await test.step('Start exam button is enabled after domain selection', async () => {
      await expect(startScreenPage.startExamButton).toBeEnabled();
    });

    await test.step('Start the section exam', async () => {
      await startScreenPage.startExam();
      await examScreenPage.expectQuestionVisible(0);
    });

    await test.step('Question count matches section (fewer than full)', async () => {
      const count = await examScreenPage.getQuestionCount();
      expect(count).toBeGreaterThan(0);
      expect(count).toBeLessThan(40); // Section has fewer questions
    });
  });
});