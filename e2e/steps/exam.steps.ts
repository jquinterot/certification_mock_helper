import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { ExamScreenPage, SubmitDialogPage } from '../pages';

/**
 * Encapsulates exam-taking actions as reusable commands (Command Pattern).
 * Page objects are cached per Page instance for efficiency.
 */
export class ExamSteps {
  private _examScreen: ExamScreenPage | null = null;
  private _submitDialog: SubmitDialogPage | null = null;

  constructor(private page: Page) {}

  get examScreen(): ExamScreenPage {
    if (!this._examScreen) this._examScreen = new ExamScreenPage(this.page);
    return this._examScreen;
  }

  get submitDialog(): SubmitDialogPage {
    if (!this._submitDialog) this._submitDialog = new SubmitDialogPage(this.page);
    return this._submitDialog;
  }

  async startExam(): Promise<void> {
    await this.page.getByTestId('start-exam-button').click();
    await expect(this.page.getByTestId('question-0')).toBeVisible();
  }

  async answerQuestion(questionIndex: number, option: 'a' | 'b' | 'c' | 'd'): Promise<void> {
    await this.examScreen.selectAnswer(questionIndex, option);
  }

  async flagQuestion(): Promise<void> {
    await this.examScreen.flagCurrentQuestion();
  }

  async goToNextQuestion(): Promise<void> {
    await this.examScreen.goToNext();
  }

  async goToPreviousQuestion(): Promise<void> {
    await this.examScreen.goToPrevious();
  }

  async goToQuestion(index: number): Promise<void> {
    await this.examScreen.goToQuestion(index);
  }

  async toggleExplanation(): Promise<void> {
    await this.examScreen.toggleExplanation();
  }

  async answerAndNavigate(questionIndex: number, option: 'a' | 'b' | 'c' | 'd'): Promise<void> {
    await this.answerQuestion(questionIndex, option);
    await this.goToNextQuestion();
  }

  /**
   * Answer all questions with the given option, navigating sequentially.
   */
  async answerAllQuestions(option: 'a' | 'b' | 'c' | 'd' = 'a'): Promise<void> {
    await this.examScreen.answerAllQuestions(option);
  }

  /**
   * Complete the full exam: answer all questions, submit, and confirm.
   * Does NOT wait for results — use `completeExamAndExpectResults()` for that.
   */
  async completeExamSilently(): Promise<void> {
    await this.answerAllQuestions('a');
    await this.examScreen.submitExam();
    await this.submitDialog.confirmSubmit();
  }

  /**
   * Complete the full exam and wait for the results screen to appear.
   */
  async completeExamAndExpectResults(timeout: number = 15000): Promise<void> {
    await this.completeExamSilently();
    await expect(this.page.getByTestId('results-pass-fail-badge')).toBeVisible({ timeout });
  }

  async submitExam(): Promise<void> {
    await this.examScreen.submitExam();
    if (await this.submitDialog.isVisible()) {
      await this.submitDialog.confirmSubmit();
    }
  }
}