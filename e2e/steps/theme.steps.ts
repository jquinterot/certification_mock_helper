import { expect, type Page } from '@playwright/test';

/**
 * Encapsulates theme-related actions and assertions.
 * Works on any page that has a `theme-toggle` test ID.
 */
export class ThemeSteps {
  constructor(private page: Page) {}

  /**
   * Toggle the theme and return the new theme mode.
   */
  async toggleTheme(): Promise<'dark' | 'light'> {
    const toggle = this.page.getByTestId('theme-toggle');
    await toggle.click();
    const text = await toggle.textContent();
    return text?.includes('Light') ? 'dark' : 'light';
  }

  /**
   * Get the current theme mode from the toggle button text.
   */
  async getCurrentTheme(): Promise<'dark' | 'light'> {
    const text = await this.page.getByTestId('theme-toggle').textContent();
    return text?.includes('Light') ? 'dark' : 'light';
  }

  /**
   * Verify the theme toggle works: toggle and confirm the mode changed.
   */
  async verifyThemeToggle(): Promise<void> {
    const toggle = this.page.getByTestId('theme-toggle');
    await expect(toggle).toBeVisible();

    const initialText = await toggle.textContent();
    await toggle.click();
    const afterText = await toggle.textContent();

    expect(afterText).not.toBe(initialText);
    expect(afterText).toMatch(/Light|Dark/);
  }
}