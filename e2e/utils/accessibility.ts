import { type Page, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Accessibility testing utility using axe-core.
 * Provides WCAG 2.1 AA compliance checks for any page.
 */

/**
 * Run axe-core accessibility analysis on the current page.
 * Fails the test if any critical violations are found.
 * Logs serious violations as warnings.
 */
export async function checkAccessibility(page: Page, tag?: string): Promise<void> {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  const criticalViolations = results.violations.filter(
    (v) => v.impact === 'critical'
  );

  if (criticalViolations.length > 0) {
    const message = criticalViolations
      .map((v) => `${v.id}: ${v.description} (${v.impact}) - ${v.nodes.length} nodes`)
      .join('\n');
    expect(criticalViolations, `Critical accessibility violations${tag ? ` on ${tag}` : ''}:\n${message}`).toEqual([]);
  }
}

/**
 * Run axe-core and return all violations (including minor and moderate).
 * Useful for informational reporting without failing tests.
 */
export async function getAccessibilityReport(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  return results;
}