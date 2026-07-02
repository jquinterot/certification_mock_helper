import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ExamHistoryPage extends BasePage {
  readonly bestScore: Locator;
  readonly averageScore: Locator;
  readonly totalAttempts: Locator;
  readonly attemptItems: Locator;
  readonly weaknessAreas: Locator;
  readonly studyButtons: Locator;

  constructor(page: Page) {
    super(page);
    this.bestScore = page.getByTestId('best-score');
    this.averageScore = page.getByTestId('average-score');
    this.totalAttempts = page.getByTestId('total-attempts');
    this.attemptItems = page.locator('[data-test-id^="attempt-"]');
    this.weaknessAreas = page.locator('[data-test-id^="weakness-area-"]');
    this.studyButtons = page.locator('[data-test-id^="study-button-"]');
  }

  async getAttemptCount(): Promise<number> {
    return this.attemptItems.count();
  }

  async deleteAttempt(attemptId: string) {
    await this.page.getByTestId(`delete-attempt-${attemptId}`).click();
  }

  async expectHistoryVisible(): Promise<void> {
    await expect(this.bestScore).toBeVisible();
  }
}