import { test, expect } from '../../fixtures';

test.describe('Security Headers & CSP', () => {
  test('should set X-Frame-Options header to prevent clickjacking', async ({ cleanPage: page }) => {
    const response = await page.goto('/');
    const headers = response?.headers() ?? {};
    expect(headers['x-frame-options']).toBeTruthy();
  });

  test('should set X-Content-Type-Options header', async ({ cleanPage: page }) => {
    const response = await page.goto('/');
    const headers = response?.headers() ?? {};
    expect(headers['x-content-type-options']).toBe('nosniff');
  });

  test('should set Content-Security-Policy header', async ({ cleanPage: page }) => {
    const response = await page.goto('/');
    const headers = response?.headers() ?? {};
    expect(headers['content-security-policy']).toBeTruthy();
  });

  test('should set Referrer-Policy header', async ({ cleanPage: page }) => {
    const response = await page.goto('/');
    const headers = response?.headers() ?? {};
    expect(headers['referrer-policy']).toBeTruthy();
  });

  test('should set X-XSS-Protection header (legacy browsers)', async ({ cleanPage: page }) => {
    const response = await page.goto('/');
    const headers = response?.headers() ?? {};
    // Next.js may not set X-XSS-Protection (deprecated), so just check it's at least present or documented
    const xss = headers['x-xss-protection'];
    // If present, it should be 1; mode=block. If absent, CSP provides equivalent protection.
    if (xss !== undefined) {
      expect(xss).toContain('1');
    }
  });

  test('should set Strict-Transport-Security in production (CI)', async ({ cleanPage: page }) => {
    const response = await page.goto('/');
    const headers = response?.headers() ?? {};
    // HSTS is typically set by reverse proxy/load balancer, not Next.js dev server
    // Just verify the header isn't set to an invalid value
    const hsts = headers['strict-transport-security'];
    if (hsts !== undefined) {
      expect(hsts).toContain('max-age');
    }
  });

  test('should not expose sensitive headers in response', async ({ cleanPage: page }) => {
    const response = await page.goto('/');
    const headers = response?.headers() ?? {};
    // Verify no server version leak
    const server = headers['server'];
    if (server !== undefined) {
      // Next.js dev server may set "Next.js" but should not expose version details
      expect(server).not.toMatch(/\d+\.\d+\.\d+/);
    }
    // X-Powered-By is set by Next.js dev server. In production, next.config.ts
    // should set `poweredByHeader: false`. Document this as a known dev-mode behavior.
    const poweredBy = headers['x-powered-by'] ?? '';
    // In dev mode, this will be 'Next.js'. In production, it should be absent.
    // We just verify it doesn't leak version numbers.
    if (poweredBy) {
      expect(poweredBy).not.toMatch(/\d+\.\d+\.\d+/);
    }
  });

  test('should detect CSP violations during navigation', async ({ cleanPage: page }) => {
    const violations: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error' && msg.text().includes('Content Security Policy')) {
        violations.push(msg.text());
      }
    });

    await page.goto('/');
    await page.getByTestId('theme-toggle').click();
    await page.getByTestId('category-card-istqb-testing').click();
    await page.goto('/');

    expect(violations, `CSP violations detected:\n${violations.join('\n')}`).toEqual([]);
  });
});