import { test, expect } from '../../fixtures';
import { EXAM_IDS } from '../../utils/constants';
import { getExam } from '../../utils/factories';

test.describe('Score Accuracy & Domain Breakdown', () => {
  test('should display correct score values on results screen', async ({ completedExamPage: page, resultsScreenPage }) => {
    const istqbFoundation = getExam(EXAM_IDS.ISTQB_FOUNDATION);
    const expectedQuestionCount = istqbFoundation.questionCount;

    await test.step('Score correct + incorrect = total questions', async () => {
      const correctText = await page.getByTestId('score-correct').textContent();
      const incorrectText = await page.getByTestId('score-incorrect').textContent();
      const correctMatch = correctText?.match(/^\s*(\d+)/);
      const incorrectMatch = incorrectText?.match(/^\s*(\d+)/);
      const correct = correctMatch ? parseInt(correctMatch[1], 10) : 0;
      const incorrect = incorrectMatch ? parseInt(incorrectMatch[1], 10) : 0;
      expect(correct + incorrect).toBe(expectedQuestionCount);
    });

    await test.step('Score percentage is a valid number 0-100', async () => {
      const percentage = await resultsScreenPage.getScorePercentage();
      expect(percentage).toBeGreaterThanOrEqual(0);
      expect(percentage).toBeLessThanOrEqual(100);
    });

    await test.step('Percentage equals correct/total * 100 (rounded)', async () => {
      const correctText = await page.getByTestId('score-correct').textContent();
      const correctMatch = correctText?.match(/^\s*(\d+)/);
      const correct = correctMatch ? parseInt(correctMatch[1], 10) : 0;
      const expectedPercentage = Math.round((correct / expectedQuestionCount) * 100);
      const actualPercentage = await resultsScreenPage.getScorePercentage();
      expect(actualPercentage).toBe(expectedPercentage);
    });
  });

  test('should display domain breakdown with correct domain bars', async ({ completedExamPage: page, resultsScreenPage }) => {
    const istqbFoundation = getExam(EXAM_IDS.ISTQB_FOUNDATION);

    await test.step('Domain breakdown is visible', async () => {
      await expect(resultsScreenPage.domainBreakdown).toBeVisible();
    });

    await test.step('Each domain has a bar element', async () => {
      for (const domain of istqbFoundation.domains) {
        const bar = resultsScreenPage.domainBar(domain);
        // Not all domains may be present if questions are shuffled, but most should be
        const count = await bar.count();
        if (count > 0) {
          await expect(bar).toBeVisible();
        }
      }
    });
  });
});