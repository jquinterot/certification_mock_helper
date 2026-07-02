import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class SubmitDialogPage extends BasePage {
  readonly dialog: Locator;
  readonly confirmButton: Locator;
  readonly cancelButton: Locator;

  constructor(page: Page) {
    super(page);
    this.dialog = page.getByTestId('submit-dialog');
    this.confirmButton = page.getByTestId('submit-dialog-confirm');
    this.cancelButton = page.getByTestId('submit-dialog-cancel');
  }

  async isVisible(): Promise<boolean> {
    return this.dialog.isVisible();
  }

  async confirmSubmit() {
    await this.confirmButton.click();
  }

  async cancel() {
    await this.cancelButton.click();
  }

  async expectVisible(): Promise<void> {
    await expect(this.dialog).toBeVisible();
  }
}