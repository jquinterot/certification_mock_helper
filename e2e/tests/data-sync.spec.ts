import { test, expect } from '../fixtures';
import { getAllExams, getExam } from '../utils/factories';
import { EXAM_IDS } from '../utils/constants';

/**
 * Data Sync Validation Tests
 * Verifies that e2e test data (exams.json) matches the app's actual runtime behavior.
 * Instead of importing app internals (no path alias in e2e tsconfig), we validate
 * by navigating to each exam's start screen and checking question counts match.
 */
test.describe('Test Data Sync Validation', () => {
  const e2eExams = getAllExams();

  for (const exam of e2eExams) {
    test(`exam ${exam.id} should have correct question count at runtime`, async ({ cleanPage: page, examScreenPage }) => {
      await test.step(`Navigate to ${exam.name} start screen`, async () => {
        const categoryKey = exam.category === 'AWS Cloud' ? 'aws' : 'istqb';
        await page.getByTestId(`category-card-${categoryKey === 'aws' ? 'aws-cloud' : 'istqb-testing'}`).click();
        await page.getByTestId(`exam-card-${exam.id}`).click();
        await expect(page.getByTestId('start-exam-button')).toBeVisible();
      });

      await test.step('Start exam and check question count', async () => {
        await page.getByTestId('start-exam-button').click();
        await examScreenPage.expectQuestionVisible(0);
        const runtimeCount = await examScreenPage.getQuestionCount();
        expect(runtimeCount).toBe(exam.questionCount);
      });
    });
  }

  test('all exam IDs in constants should exist in data file', async () => {
    const allExamIds = getAllExams().map((e: { id: string }) => e.id);
    for (const id of Object.values(EXAM_IDS)) {
      if (id === 'istqb-ai') continue; // Not registered in allExams yet
      expect(allExamIds).toContain(id);
    }
  });
});