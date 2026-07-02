import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ExamScreenPage extends BasePage {
  readonly exitButton: Locator;
  readonly saveExitButton: Locator;
  readonly submitExamButton: Locator;
  readonly submitExamButtonMobile: Locator;
  readonly progressBar: Locator;
  readonly timerDisplay: Locator;
  readonly answeredCount: Locator;
  readonly flaggedCount: Locator;
  readonly flagButton: Locator;
  readonly previousButton: Locator;
  readonly nextButton: Locator;
  readonly showExplanationButton: Locator;
  readonly nextFlaggedButton: Locator;
  readonly questionNavigator: Locator;
  readonly questionNavigatorItems: Locator;

  constructor(page: Page) {
    super(page);
    this.exitButton = page.getByTestId('exit-button');
    this.saveExitButton = page.getByTestId('save-exit-button');
    // The header submit button (always visible in the header bar)
    this.submitExamButton = page.getByTestId('submit-exam-button').first();
    // The mobile/final-question submit button (only visible on last question)
    this.submitExamButtonMobile = page.getByTestId('submit-exam-button').last();
    this.progressBar = page.getByTestId('progress-bar');
    this.timerDisplay = page.getByTestId('timer-display');
    this.answeredCount = page.getByTestId('answered-count');
    this.flaggedCount = page.getByTestId('flagged-count');
    this.flagButton = page.getByTestId('flag-button');
    this.previousButton = page.getByTestId('previous-button');
    this.nextButton = page.getByTestId('next-button');
    this.showExplanationButton = page.getByTestId('show-explanation-button');
    this.nextFlaggedButton = page.getByTestId('next-flagged-button');
    this.questionNavigator = page.getByTestId('question-navigator');
    this.questionNavigatorItems = page.locator('[data-test-id^="question-navigator-item-"]');
  }

  questionCard(questionIndex: number) {
    return this.page.getByTestId(`question-${questionIndex}`);
  }

  answerOption(questionIndex: number, option: 'a' | 'b' | 'c' | 'd') {
    return this.page.getByTestId(`answer-option-${questionIndex}-${option}`);
  }

  domainBadge(questionIndex: number) {
    return this.page.getByTestId(`question-${questionIndex}`).getByTestId('domain-badge');
  }

  explanationPanel(questionIndex: number) {
    return this.page.getByTestId(`question-${questionIndex}`).getByTestId('explanation-panel');
  }

  async selectAnswer(questionIndex: number, option: 'a' | 'b' | 'c' | 'd') {
    await this.answerOption(questionIndex, option).click();
  }

  async goToQuestion(index: number) {
    // Ensure submit dialog is closed before navigating
    const submitDialog = this.page.getByTestId('submit-dialog');
    if (await submitDialog.isVisible()) {
      await submitDialog.getByTestId('submit-dialog-cancel').click();
    }
    await this.page.getByTestId(`question-navigator-item-${index}`).click();
    await expect(this.questionCard(index)).toBeVisible();
  }

  async flagCurrentQuestion() {
    await this.flagButton.click();
  }

  async goToPrevious() {
    await this.previousButton.click();
  }

  async goToNext() {
    await this.nextButton.click();
  }

  async toggleExplanation() {
    await this.showExplanationButton.click();
  }

  async submitExam() {
    await this.submitExamButton.click();
  }

  async exit() {
    await this.exitButton.click();
  }

  async getCurrentQuestionIndex(): Promise<number> {
    const text = await this.page.locator('text=/Question \\d+ of \\d+/').textContent();
    const match = text?.match(/Question (\d+) of (\d+)/);
    return match ? parseInt(match[1], 10) - 1 : 0;
  }

  async getQuestionCount(): Promise<number> {
    return this.questionNavigatorItems.count();
  }

  async answerAllQuestions(option: 'a' | 'b' | 'c' | 'd' = 'a'): Promise<void> {
    const total = await this.getQuestionCount();
    for (let i = 0; i < total; i++) {
      if (i > 0) {
        await this.goToNext();
      }
      await expect(this.answerOption(i, option)).toBeVisible();
      await this.selectAnswer(i, option);
    }
  }

  async expectQuestionVisible(index: number): Promise<void> {
    await expect(this.questionCard(index)).toBeVisible();
  }

  async expectAnsweredCount(count: number): Promise<void> {
    await expect(this.answeredCount).toContainText(String(count));
  }

  /**
   * Verify the timer is displaying a valid time format (HH:MM:SS or MM:SS).
   */
  async expectTimerFormat(): Promise<void> {
    const text = await this.timerDisplay.textContent();
    expect(text).toMatch(/\d{1,2}:\d{2}(:\d{2})?/);
  }
}