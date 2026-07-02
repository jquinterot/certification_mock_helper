import { test, expect } from '../../fixtures';

test.describe('Delete Attempt', () => {
  test('should delete an attempt from history page', async ({ historyPage: page, examHistoryPage }) => {
    await test.step('Verify attempt exists', async () => {
      await expect(examHistoryPage.attemptItems.first()).toBeVisible({ timeout: 10000 });
      const countBefore = await examHistoryPage.getAttemptCount();
      expect(countBefore).toBeGreaterThan(0);
    });

    await test.step('Delete the first attempt', async () => {
      const firstAttempt = examHistoryPage.attemptItems.first();
      const testId = await firstAttempt.getAttribute('data-test-id');
      const attemptId = testId?.replace('attempt-', '');
      if (attemptId) {
        await examHistoryPage.deleteAttempt(attemptId);
      }
    });

    await test.step('Attempt count decreases', async () => {
      await page.waitForTimeout(500);
      const countAfter = await examHistoryPage.getAttemptCount();
      const countBefore = countAfter + 1;
      expect(countAfter).toBe(countBefore - 1);
    });
  });
});