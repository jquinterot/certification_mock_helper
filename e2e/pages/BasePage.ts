import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Base page class providing common methods and locators shared across all page objects.
 * Implements the Page Object Model pattern with a shared base for consistency.
 */
export abstract class BasePage {
  readonly page: Page;
  readonly themeToggle: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.themeToggle = page.getByTestId('theme-toggle');
    this.backButton = page.getByTestId('back-button');
  }

  /**
   * Navigate to a relative URL using the configured baseURL.
   */
  async goto(path: string = '/'): Promise<void> {
    await this.page.goto(path);
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Wait for the page to reach domcontentloaded state.
   * Uses domcontentloaded instead of networkidle because Next.js dev mode
   * keeps HMR websocket connections open, preventing networkidle from firing.
   */
  async waitForLoad(): Promise<void> {
    await this.page.waitForLoadState('domcontentloaded');
  }

  /**
   * Toggle the theme and return the new theme mode.
   */
  async toggleTheme(): Promise<'dark' | 'light'> {
    await this.themeToggle.click();
    return this.getThemeMode();
  }

  /**
   * Get the current theme mode from the toggle button text.
   */
  async getThemeMode(): Promise<'dark' | 'light'> {
    const text = await this.themeToggle.textContent();
    return text?.includes('Light') ? 'dark' : 'light';
  }

  /**
   * Assert that the theme toggle is visible and functional.
   */
  async expectThemeToggleWorks(): Promise<void> {
    await expect(this.themeToggle).toBeVisible();
    const initialTheme = await this.getThemeMode();
    const newTheme = await this.toggleTheme();
    expect(newTheme).not.toBe(initialTheme);
  }

  /**
   * Click the back button (common across all screens except home).
   */
  async goBack(): Promise<void> {
    await this.backButton.click();
  }
}