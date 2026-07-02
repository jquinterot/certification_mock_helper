import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly categoryCardAws: Locator;
  readonly categoryCardIstqb: Locator;
  readonly statCertifications: Locator;
  readonly statTestSets: Locator;
  readonly statTotalQuestions: Locator;

  constructor(page: Page) {
    super(page);
    this.categoryCardAws = page.getByTestId('category-card-aws-cloud');
    this.categoryCardIstqb = page.getByTestId('category-card-istqb-testing');
    this.statCertifications = page.getByTestId('stat-certifications');
    this.statTestSets = page.getByTestId('stat-test-sets');
    this.statTotalQuestions = page.getByTestId('stat-total-questions');
  }

  async selectCategory(category: 'aws' | 'istqb') {
    if (category === 'aws') {
      await this.categoryCardAws.click();
    } else {
      await this.categoryCardIstqb.click();
    }
  }

  async getStats(): Promise<{ certifications: number; testSets: number; totalQuestions: number }> {
    const certs = await this.statCertifications.textContent();
    const testSets = await this.statTestSets.textContent();
    const questions = await this.statTotalQuestions.textContent();
    return {
      certifications: parseInt(certs ?? '0', 10),
      testSets: parseInt(testSets ?? '0', 10),
      totalQuestions: parseInt(questions ?? '0', 10),
    };
  }

  async expectStatsPositive(): Promise<void> {
    const stats = await this.getStats();
    expect(stats.certifications).toBeGreaterThan(0);
    expect(stats.testSets).toBeGreaterThan(0);
    expect(stats.totalQuestions).toBeGreaterThan(0);
  }
}