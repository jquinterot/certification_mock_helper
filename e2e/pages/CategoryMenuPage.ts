import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CategoryMenuPage extends BasePage {
  readonly examCards: Locator;

  constructor(page: Page) {
    super(page);
    this.examCards = page.locator('[data-test-id^="exam-card-"]');
  }

  getExamCard(examId: string): Locator {
    return this.page.getByTestId(`exam-card-${examId}`);
  }

  async selectExam(examId: string) {
    await this.getExamCard(examId).click();
  }

  // goBack() is inherited from BasePage

  async expectHeadingVisible(name: string): Promise<void> {
    await expect(this.page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
}