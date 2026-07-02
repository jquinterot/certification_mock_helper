import { expect, type Page } from '@playwright/test';
import { HomePage, CategoryMenuPage, StartScreenPage } from '../pages';
import { CATEGORIES } from '../utils/constants';

/**
 * Encapsulates navigation actions across screens (Command Pattern).
 * Page objects are cached per Page instance for efficiency.
 */
export class NavigationSteps {
  private _homePage: HomePage | null = null;
  private _categoryMenuPage: CategoryMenuPage | null = null;
  private _startScreenPage: StartScreenPage | null = null;

  constructor(private page: Page) {}

  get homePage(): HomePage {
    if (!this._homePage) this._homePage = new HomePage(this.page);
    return this._homePage;
  }

  get categoryMenuPage(): CategoryMenuPage {
    if (!this._categoryMenuPage) this._categoryMenuPage = new CategoryMenuPage(this.page);
    return this._categoryMenuPage;
  }

  get startScreenPage(): StartScreenPage {
    if (!this._startScreenPage) this._startScreenPage = new StartScreenPage(this.page);
    return this._startScreenPage;
  }

  async gotoHome(): Promise<void> {
    await this.page.goto('/');
  }

  /**
   * Navigate from home to a category menu page.
   */
  async selectCategory(category: 'AWS Cloud' | 'ISTQB Testing'): Promise<void> {
    const categoryKey = category === CATEGORIES.AWS ? 'aws' : 'istqb';
    await this.homePage.selectCategory(categoryKey as 'aws' | 'istqb');
  }

  /**
   * Navigate from category menu to a specific exam's start screen.
   */
  async selectExam(examId: string): Promise<void> {
    await this.categoryMenuPage.selectExam(examId);
  }

  /**
   * Full navigation: home → category → exam → start screen.
   */
  async navigateToStartScreen(category: 'AWS Cloud' | 'ISTQB Testing', examId: string): Promise<void> {
    await this.selectCategory(category);
    await expect(this.page.getByRole('heading', { name: category, exact: true })).toBeVisible();
    await this.selectExam(examId);
    await this.startScreenPage.expectReady();
  }

  async selectFullMode(): Promise<void> {
    await this.startScreenPage.selectMode('full');
  }

  async selectSectionMode(): Promise<void> {
    await this.startScreenPage.selectMode('section');
  }

  async selectTestSet(set: 1 | 2): Promise<void> {
    await this.startScreenPage.selectTestSet(set);
  }

  /**
   * Start the exam from the start screen and wait for question 0 to appear.
   */
  async startExam(): Promise<void> {
    await this.startScreenPage.startExam();
    await expect(this.page.getByTestId('question-0')).toBeVisible();
  }

  /**
   * Navigate from any screen back to home via back button.
   */
  async goBackToHome(): Promise<void> {
    await this.page.getByTestId('back-button').click();
    await this.homePage.waitForLoad();
  }
}