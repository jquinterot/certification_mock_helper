# E2E Framework Architectural Evaluation

**Evaluator:** QA Architect Role  
**Date:** 2026-06-30  
**Framework:** Playwright Test v1.61.0 + TypeScript  
**Codebase:** 1,771 lines across 28 files  
**Test Count:** 37 tests (33 functional + 4 data-driven)  
**Browsers:** Chromium, Firefox, WebKit (3 projects)  

---

## Executive Summary

| Pillar | Score | Grade |
|--------|-------|-------|
| 1. Design Patterns | 8.5/10 | A |
| 2. Reliability & Flakiness | 7.5/10 | B+ |
| 3. Performance Efficiency | 7/10 | B |
| 4. Maintainability | 8/10 | A- |
| 5. Scalability | 8/10 | A- |
| 6. Observability & Reporting | 7.5/10 | B+ |
| 7. CI/CD Integration | 9/10 | A |
| 8. Test Coverage & Depth | 6/10 | C+ |
| 9. Security & Compliance | 3/10 | D |
| 10. Test Pyramid Health | 6.5/10 | C+ |
| **Overall** | **7.1/10** | **B+** |

The framework has **excellent architectural foundations** — proper POM with BasePage inheritance, Factory pattern for test data, Command pattern via steps, and strong CI/CD. The main gaps are in **test coverage depth**, **security testing**, and **test execution speed** (sequential question answering is slow for 65-question exams).

---

## Pillar 1: Design Patterns (8.5/10)

### Page Object Model — 9/10

```
BasePage (abstract)
├── HomePage
├── CategoryMenuPage
├── StartScreenPage
├── ExamScreenPage
├── ResultsScreenPage
├── ExamHistoryPage
├── ExitDialogPage
└── SubmitDialogPage
```

**Strengths:**
- `BasePage` abstract class with shared `themeToggle`, `goto()`, `waitForLoad()`, `getThemeMode()`, `expectThemeToggleWorks()` — eliminates duplication across 8 page objects
- Parameterized locators via methods: `questionCard(index)`, `answerOption(index, option)`, `domainBadge(index)` — clean dynamic element resolution
- Assertion methods co-located with locators: `expectQuestionVisible()`, `expectAnsweredCount()`, `expectResultsVisible()`, `expectReady()`, `expectHistoryVisible()`, `expectVisible()`
- Convenience methods: `answerAllQuestions()`, `getStats()`, `getQuestionCount()`
- TypeScript `readonly` locators prevent accidental mutation
- Index file (`pages/index.ts`) for clean barrel exports

**Issues Found:**

1. **Theme toggle text inconsistency** (MEDIUM): `BasePage.getThemeMode()` checks for `'Light'` but `ThemeSteps.toggleTheme()` checks for `'Light Mode'`. The actual DOM text is `'Dark'` on results/history pages (no ` Mode` suffix). This caused 2 test failures before the assertion regex was relaxed to `/Light|Dark/`.

2. **`getCurrentQuestionIndex()` regex is escaped wrong** (LOW): `e2e/pages/ExamScreenPage.ts:89` — `text?.match(/Question (\\d+) of (\\d+)/)` uses double-escaped `\\d` inside a regex literal, which matches the literal character `\d` not digits. The method is currently unused but would fail silently (returns `0` for all inputs).

3. **`submitExamButton` ambiguous locator** (MEDIUM): Two elements share `data-test-id="submit-exam-button"` in the DOM (header + mobile nav). `submitExam()` uses `.first()` as a workaround, but this is fragile — if the DOM order changes, the wrong button gets clicked. Should use scoped locators or distinct test IDs.

4. **No `backButton` on `BasePage`** (LOW): 5 of 8 page objects have a `backButton` locator. Could be promoted to `BasePage` with a `goBack()` method.

### Factory Pattern — 8/10

**Strengths:**
- `e2e/data/exams.json` externalizes all exam metadata (4 exams, 2 categories)
- `factories.ts` provides typed factory functions: `createExamConfig()`, `createAnswerOptions()`, `getExam()`, `getFastExam()`, `getAllExams()`, `getExamsByCategory()`
- TypeScript interfaces (`ExamTestData`, `CategoryTestData`, `ExamConfig`) ensure type safety
- `getFastExam()` selects the exam with fewest questions for quick test setup

**Issues Found:**

5. **Data file doesn't include `istqb-ai`** (MEDIUM): `src/lib/exams/istqb-ai/config.ts` exists in the app but is not registered in `allExams` (index.ts) AND is missing from `exams.json`. The `EXAM_IDS.ISTQB_AI` constant references it, creating a phantom reference that would fail at runtime if any data-driven test iterated over it.

6. **Data file can drift from source of truth** (MEDIUM): `exams.json` duplicates data from `src/lib/exams/*/config.ts`. If a developer changes `questionCount` or `passingScore` in the app config, the test data file won't auto-update. No validation exists to detect drift.

7. **Factories not used in test setup** (LOW): `createExamConfig()` and `createAnswerOptions()` are defined but never called by any test. Only `getAllCategories()` and `getExamsByCategory()` are used in data-driven tests.

### Data-Driven Testing — 7/10

**Strengths:**
- 4 parameterized tests generated from `exams.json` data:
  - 2 category navigation tests (iterate `getAllCategories()`)
  - 2 exam selection tests (iterate `getExamsByCategory()`)
- Test names are dynamic: `should navigate to ${category.name} category page`

**Issues Found:**

8. **Data-driven tests only cover navigation** (MEDIUM): No data-driven tests for exam completion (answering questions), results validation, or history. The `completeExamAndExpectResults()` step exists but is only used with a hardcoded ISTQB Foundation exam.

9. **No data-driven test for all 4 exams' start screen** (LOW): Only AWS Cloud exams are iterated in the "Exam Selection" data-driven block. ISTQB exams (foundation, genai) are not covered by data-driven start screen tests.

### Command Pattern (Steps) — 8/10

**Strengths:**
- 3 step libraries: `NavigationSteps`, `ExamSteps`, `ThemeSteps`
- Lazy-cached page object instances via getters (`get examScreen()` — only instantiated on first use)
- High-level workflow methods: `navigateToStartScreen()`, `completeExamSilently()`, `completeExamAndExpectResults()`, `startExam()` — each with built-in assertions
- `ThemeSteps.verifyThemeToggle()` encapsulates the full toggle-and-assert workflow
- `NavigationSteps.navigateToStartScreen()` includes visibility assertions at each step (heading visible, start button visible)

**Issues Found:**

10. **`ExamSteps.submitExam()` and `ExamSteps.completeExamSilently()` diverge** (LOW): `submitExam()` calls `this.examScreen.submitExam()` (which uses `.first()`), but `completeExamSilently()` calls `this.page.getByTestId('submit-exam-button').first()` directly. Both do the same thing but via different paths — inconsistent.

11. **Step libraries don't extend a base** (LOW): Unlike page objects (which extend `BasePage`), step libraries have no shared base class. A `BaseSteps` class could provide `this.page` and common utilities.

### Singleton Pattern — N/A

Playwright manages browser instances via its own fixture system. No custom singleton is needed — the framework correctly delegates this to Playwright's built-in browser pool.

---

## Pillar 2: Reliability & Flakiness (7.5/10)

### Test Isolation — 9/10

**Strengths:**
- `cleanPage` fixture clears `localStorage` + `sessionStorage` before AND after each test
- `cleanStorage()` wraps in try/catch for `SecurityError` on restricted origins
- `completedExamPage` and `historyPage` context fixtures clean up in teardown
- Tests are fully independent — no shared state between tests
- `fullyParallel: true` with 3 workers locally, 2 in CI

### Retry Strategy — 6/10

**Issues Found:**

12. **Only 1 retry in CI, 0 locally** (MEDIUM): `retries: process.env.CI ? 1 : 0`. The "complete exam" test (65 questions) is inherently slower and more flaky. No per-test or per-suite retry configuration. The webkit project has `timeout: 60000` but no additional retries for its known slowness.

13. **No `test.skip` for known flaky conditions** (LOW): No conditional skips for browser-specific issues. The `webkit` project needs longer timeouts, but there's no mechanism to skip tests that are known to be problematic on specific browsers.

14. **No `test.slow()` annotations** (LOW): The "complete exam" test uses `test.setTimeout(120_000)` — a static override. `test.slow()` would be more appropriate as it multiplies the default timeout by 3x and is understood by reporters.

### Wait Strategies — 7/10

**Strengths:**
- `waitForLoadState('networkidle')` in fixture setup
- `expect(...).toBeVisible({ timeout: 10000 })` for slow transitions
- `expect(question-0).toBeVisible()` after starting exam — waits for DOM render

**Issues Found:**

15. **`networkidle` is unreliable for Next.js dev mode** (MEDIUM): Next.js dev server keeps HMR websocket connections open, which prevents `networkidle` from ever firing on some pages. The fixture uses it in `cleanHomePage()` — this can hang for 30s if HMR is active. Consider `domcontentloaded` + explicit element waits instead.

16. **No auto-wait for state transitions** (MEDIUM): After answering a question and clicking "Next", there's no wait for the next question to render. Tests rely on Playwright's auto-waiting for the next click, but if the render is slow (e.g., webkit), the test could click before the DOM updates.

17. **`answerAllQuestions()` loop has no wait between questions** (MEDIUM): The loop `goToQuestion(i); selectAnswer(i, option)` clicks the navigator item then immediately clicks the answer option. If the question card render is slow, `selectAnswer` clicks before the option is interactive. Should add `await this.questionCard(i).waitForVisible()` or use `await expect(this.answerOption(i, option)).toBeVisible()`.

---

## Pillar 3: Performance Efficiency (7/10)

### Parallelization — 8/10

**Strengths:**
- `fullyParallel: true` — tests run in parallel within a project
- 3 workers locally, 2 in CI (per browser project)
- CI uses a 3-browser matrix = 3 parallel jobs × 2 workers = 6 concurrent test threads
- Total CI execution: 37 tests × 3 browsers = 111 test runs across 6 threads

**Issues Found:**

18. **`completedExamPage` fixture is a serial bottleneck** (HIGH): Every test using `completedExamPage` must wait for a full exam to complete (40 questions × ISTQB Foundation) before the test starts. 6 tests use this fixture. Since Playwright runs tests in parallel, 2 workers will each independently complete a full exam = 2 × ~4s = 8s wasted on setup. A shared worker fixture or `test.describe.configure({ mode: 'serial' })` with a shared `beforeAll` would reduce this to 1 exam completion.

19. **AWS ML exam (65 questions) for exam flow tests** (HIGH): `exam.spec.ts` `beforeEach` navigates to the AWS ML start screen (65 questions). The "complete exam" test takes 7.5s for 65 questions. Using `getFastExam()` (ISTQB Foundation, 40 questions) would cut ~40% off execution time for the completion test.

### Execution Speed — 6/10

**Current timing breakdown (chromium, 1 project):**
- 37 tests in 38s = ~1.0s per test (average)
- "complete exam" test: 7.5s (65 questions)
- `completedExamPage` fixture setup: ~4s per test (40 questions)
- `historyPage` fixture setup: ~6s per test (exam + navigate back + history)

**Issues Found:**

20. **Sequential question answering is O(n) clicks** (HIGH): `answerAllQuestions()` clicks each navigator item + answer option = 2n clicks for n questions. For 65 questions = 130 clicks. Could use `page.keyboard.press()` in a loop or evaluate to set state directly if the app supports it.

21. **No API-level setup for exam completion** (MEDIUM): The fixture completes the exam through the UI (40 clicks + submit). If the app stores exam state in localStorage, a fixture could inject pre-completed exam state directly via `page.evaluate(() => localStorage.setItem(...))`, skipping the entire 40-question flow.

22. **`cleanPage` fixture does 2 page loads** (LOW): `goto('/') + waitForLoadState + cleanStorage + reload + waitForLoadState` = 2 navigations. Could be reduced to 1: `goto('/') + cleanStorage + reload()` — the first `waitForLoadState` is redundant before `cleanStorage`.

---

## Pillar 4: Maintainability (8/10)

### Code Quality — 9/10

**Strengths:**
- TypeScript strict mode throughout (`e2e/tsconfig.json`: `"strict": true`)
- `readonly` locators on all page objects
- Zero `any` types — all interfaces explicitly typed
- ESLint passes with 0 errors on e2e directory
- JSDoc comments on all factory functions, step methods, and helpers
- `import type { ... }` for type-only imports (verifier clean)
- Barrel exports (`pages/index.ts`, `steps/index.ts`, `utils/index.ts`) for clean imports

### DRYness — 8/10

**Strengths:**
- `BasePage` eliminates duplicated `page` and `themeToggle` across 8 classes
- `helpers.ts` centralizes fixture support functions (`cleanStorage`, `completeFullExam`, etc.)
- Step libraries cache page object instances via lazy getters
- `factories.ts` centralizes all test data creation

**Issues Found:**

23. **Fixture functions in `helpers.ts` duplicate step library methods** (MEDIUM): `helpers.ts::navigateToStartScreen()` and `NavigationSteps.navigateToStartScreen()` do the same thing. `helpers.ts::completeExam()` and `ExamSteps.completeExamSilently()` do the same thing. The helpers exist for fixture setup (before page objects are instantiated), but the duplication means logic changes must be made in two places.

24. **Test files still use raw `page.getByTestId()` in places** (MEDIUM): Despite having POM fixtures, several tests still use `page.getByTestId('back-button')`, `page.getByTestId('category-card-istqb-testing')`, etc. These should use page object locators:
    - `results.spec.ts:38` — `page.getByTestId('back-button')` → `resultsScreenPage.backButton`
    - `history.spec.ts:7` — `page.getByTestId('back-button')` → should use a page object
    - `exam.spec.ts:162` — `examScreenPage.saveExitButton.click()` ✅ (already uses POM)

### Coupling — 7/10

**Issues Found:**

25. **Test data file coupled to app internals** (MEDIUM): `exams.json` must manually match `src/lib/exams/*/config.ts`. No build-time validation. If a developer adds a new exam or changes `questionCount`, tests break silently or use stale data.

26. **Steps import page objects directly** (LOW): `ExamSteps` imports `ExamScreenPage` and `SubmitDialogPage` directly. If page object constructors change, all step libraries must be updated. Could use a page object registry/factory instead.

27. **Fixture helper functions bypass step libraries** (LOW): `completeFullExam()` in `helpers.ts` reimplements the exam completion flow using raw `page` calls, while `ExamSteps.completeExamSilently()` does the same via page objects. Both are correct, but changes to the exam flow require updating both paths.

---

## Pillar 5: Scalability (8/10)

### Adding New Tests — 9/10

**Strengths:**
- New test for a new screen: create page object (extend `BasePage`), add to `pages/index.ts`, add fixture, write test
- New data-driven test: add exam to `exams.json`, iterate with `for...of` — zero test logic changes
- New step: add method to existing step class, fixture auto-provides it
- New browser: add project to `playwright.config.ts` + CI matrix — no test changes needed

### Adding New Exams — 8/10

**Strengths:**
- Add exam to `exams.json` → data-driven tests automatically pick it up
- Page objects use parameterized locators (`exam-card-${examId}`) — no hardcoding

**Issues Found:**

28. **No test for section mode** (MEDIUM): `StartScreenPage.selectMode('section')` and `selectDomain()` exist but no test uses them. The section mode flow (domain selection) is untested.

29. **No test for test set selection** (MEDIUM): `StartScreenPage.selectTestSet(2)` exists but no test uses it. All tests use test set 1 implicitly.

30. **No test for review modes** (MEDIUM): `ResultsScreenPage.reviewAllButton` and `reviewFlaggedButton` exist but no test clicks them. The review flow is untested.

31. **No test for delete attempt** (MEDIUM): `ExamHistoryPage.deleteAttempt()` exists but no test calls it.

32. **No test for saved test resume** (MEDIUM): The "save and exit" test verifies the start screen appears, but doesn't verify that the saved test appears in the saved tests list or that it can be resumed.

### Adding New Browsers — 9/10

**Strengths:**
- Playwright project-based: add a new project in config
- CI matrix automatically expands: add to `matrix.project` array
- No test code changes needed — all locators use `data-test-id`

---

## Pillar 6: Observability & Reporting (7.5/10)

### Debugging Support — 9/10

**Strengths:**
- `trace: 'on'` — all tests get traces (can be viewed with `playwright show-trace`)
- `screenshot: 'only-on-failure'` — automatic failure screenshots
- `video: 'retain-on-failure'` — video recordings for failed tests
- `test.step()` used in ALL tests — trace viewer shows step-level breakdown
- Error context saved to `test-results/` directory
- CI uploads all 3 artifact types (blob reports, screenshots, traces) separately

### Reporting — 6/10

**Strengths:**
- CI: `blob` reporter for mergeable cross-browser reports + `list` for console
- Local: `html` reporter with `open: 'never'` (doesn't auto-open browser)
- `merge-reports` job combines all 3 browser reports into a single HTML report
- Artifacts retained for 7 days

**Issues Found:**

33. **No test metadata/tags** (MEDIUM): No `test.info()` annotations or `@smoke`, `@regression` tags. Can't selectively run smoke tests or filter by severity. Playwright supports tags via `test('name', ..., { tag: '@smoke' })`.

34. **No custom reporter for metrics** (LOW): No test duration tracking, flakiness metrics, or trend analysis. Allure reporter was recommended in the previous assessment but not implemented.

35. **No Slack/email notifications** (LOW): CI failures don't notify the team. Developers must check the pipeline manually.

36. **No test status badges** (LOW): No README badge showing CI status.

---

## Pillar 7: CI/CD Integration (9/10)

**Strengths:**
- 5-stage pipeline: lint → build → unit-tests → e2e-tests → merge-reports
- E2E depends on lint + build + unit-tests passing (proper gating)
- 3-browser matrix with `fail-fast: false` (one browser failure doesn't block others)
- Playwright container (`mcr.microsoft.com/playwright:v1.61.0-jammy`) — no browser install needed
- `HOME=/root` workaround for Firefox in container (documented)
- `PLAYWRIGHT_FORCE_ASYNC_LOADER=1` set for Node v24 compatibility (documented)
- Blob reports merged into single HTML report in separate job
- All artifacts (screenshots, traces, reports) uploaded with `retention-days: 7`
- `forbidOnly: !!process.env.CI` prevents accidental `test.only` in CI

**Issues Found:**

37. **E2E tests build separately from the `build` job** (LOW): The `build` job runs `npm run build`, then the `e2e-tests` job runs `npm run build` again. Could use artifact passing or caching to skip the second build.

38. **No test result gating** (MEDIUM): The `merge-reports` job runs `if: always()` — it merges reports even if all e2e tests failed. There's no mechanism to block deployment based on e2e results (no downstream deploy job).

39. **No scheduled/nightly runs** (LOW): Tests only run on push/PR. No nightly run to catch flakiness or environment drift.

40. **No parallel test sharding** (LOW): With 37 tests × 3 browsers = 111 runs, sharding across multiple runners (e.g., `--shard=1/4`) would reduce wall-clock time. Currently 2 workers per browser = 6 threads, but a single container.

---

## Pillar 8: Test Coverage & Depth (6/10)

### What's Tested

| Area | Tests | Coverage |
|------|-------|----------|
| Home page | 6 | Heading, cards, stats, theme, navigation |
| Category menu | 5 + 4 data-driven | Category display, back nav, exam selection, theme |
| Exam flow | 11 | Start, answer, navigate, flag, explanation, exit, submit, save |
| Results screen | 6 | Pass/fail badge, scores, domain breakdown, review/retake buttons, theme, back nav |
| Exam history | 5 | Progress stats, history display, attempt list, back nav, theme |

### What's NOT Tested (Gaps)

41. **Section mode flow** (HIGH): No test for selecting section mode, choosing domains, and starting a section exam. `StartScreenPage.selectMode('section')` and `selectDomain()` are untested.

42. **Test set selection** (MEDIUM): No test for selecting test set 2, 3, or 4. All tests implicitly use test set 1.

43. **Review mode** (HIGH): No test clicks "Review All" or "Review Flagged" on the results screen. The review experience is completely untested.

44. **Retake exam flow** (MEDIUM): No test clicks "Retake" and verifies a new exam starts.

45. **Delete attempt** (MEDIUM): No test deletes a historical attempt and verifies it's removed.

46. **Saved test resume** (HIGH): No test verifies that a saved test (via "Save & Exit") appears in the saved tests list and can be resumed.

47. **Keyboard navigation** (MEDIUM): No test for keyboard-only navigation (Tab, Enter, Arrow keys). Important for accessibility.

48. **Mobile/responsive layout** (MEDIUM): All tests run on `Desktop Chrome/Firefox/Safari`. No mobile viewport tests (`devices['iPhone 15']`, `devices['iPad Pro']`).

49. **Timer behavior** (LOW): No test verifies the countdown timer actually counts down or that auto-submit fires when time expires.

50. **Score calculation accuracy** (HIGH): No test verifies the pass/fail threshold or score percentage is calculated correctly. Tests only check that the elements are visible, not that the values are correct.

51. **Domain breakdown accuracy** (MEDIUM): No test verifies that domain scores in the breakdown match the actual answers given.

52. **Error states** (MEDIUM): No test for what happens when localStorage is corrupted, when the browser tab loses focus during an exam, or when the server returns an error.

53. **Multiple exam completion** (LOW): No test completes 2+ exams and verifies the history shows multiple attempts with correct aggregate stats (best score, average, total attempts).

---

## Pillar 9: Security & Compliance (3/10)

54. **No accessibility testing** (HIGH): Zero WCAG compliance tests. No axe-core integration. No keyboard navigation tests. No color contrast checks. No screen reader compatibility tests.

55. **No security header validation** (MEDIUM): No test checks CSP, X-Frame-Options, X-Content-Type-Options, or other security headers.

56. **No CSP violation detection** (MEDIUM): No test detects Content Security Policy violations during navigation or exam flow.

57. **No input validation tests** (LOW): No test for XSS prevention, SQL injection (N/A for localStorage app), or malformed input handling.

58. **No authentication/authorization tests** (N/A): App has no auth — not applicable, but document this as intentional.

---

## Pillar 10: Test Pyramid Health (6.5/10)

### Current Pyramid

```
         /\
        /E2E\          37 tests (3 browsers = 111 runs)
       /------\
      /        \       
     /  E2E     \      ~1,771 lines
    /------------\     
   /              \   
  /  Unit + Integration  254 tests, 97% coverage
 /------------------\   
/                    \ 
\____________________/__/
```

**Unit Tests:** 254 tests, 97% coverage, ~1ms each  
**E2E Tests:** 37 tests × 3 browsers, ~1-7s each  
**Ratio:** 254:37 = 6.9:1 — healthy ratio (recommended: 10:1 to 20:1)

**Issues Found:**

59. **E2E tests duplicate unit test coverage** (MEDIUM): Several e2e tests only check element visibility (`toBeVisible()`) — these verify the same thing as unit tests with `@testing-library/react`. E2E tests should focus on cross-component flows, state persistence, and browser-specific behavior, not static visibility checks.

60. **No integration tests** (MEDIUM): No tests at the API or server-action level. The app uses localStorage, so there's no backend, but there's no test for the Next.js server-side rendering or middleware behavior.

61. **No contract tests** (LOW): No tests verify the shape of data stored in localStorage matches what the app expects to read.

---

## Priority Recommendations

### Critical (Must Fix)

| # | Issue | Impact | Effort |
|---|-------|--------|--------|
| 43 | Add review mode tests (Review All, Review Flagged) | Untested core feature | 4h |
| 41 | Add section mode tests | Untested core feature | 3h |
| 46 | Add saved test resume test | Untested core feature | 3h |
| 50 | Verify score calculation accuracy | Tests check visibility not correctness | 4h |
| 54 | Add axe-core accessibility tests | Compliance gap | 4h |
| 18 | Optimize `completedExamPage` fixture | 6 tests each wait for full exam | 2h |
| 19 | Use `getFastExam()` for exam flow tests | 65q vs 40q = 40% faster | 1h |

### High (Should Fix)

| # | Issue | Impact | Effort |
|---|-------|--------|--------|
| 2 | Fix `getCurrentQuestionIndex()` double-escaped regex | Silent bug | 5min |
| 3 | Disambiguate `submit-exam-button` test IDs | Flaky selector | 30min |
| 20 | Optimize `answerAllQuestions()` loop | 130 clicks for 65q | 2h |
| 44 | Add retake exam test | Untested flow | 1h |
| 48 | Add mobile viewport tests | No responsive testing | 3h |
| 55 | Add security header validation | Security gap | 1h |
| 33 | Add test tags (@smoke, @regression) | Can't filter tests | 1h |

### Medium (Nice to Have)

| # | Issue | Impact | Effort |
|---|-------|--------|--------|
| 23 | DRY up helpers.ts vs step libraries | Maintenance burden | 2h |
| 24 | Remove raw `page.getByTestId()` from tests | POM consistency | 1h |
| 6 | Add test data sync validation | Prevents drift | 2h |
| 17 | Add waits in `answerAllQuestions()` loop | Reliability | 30min |
| 53 | Add multiple exam completion test | History accuracy | 2h |
| 34 | Add Allure reporter | Better reporting | 2h |

### Low (Backlog)

| # | Issue | Impact | Effort |
|---|-------|--------|--------|
| 4 | Promote `backButton` to `BasePage` | DRYness | 15min |
| 7 | Use `createExamConfig()` in tests | Dead code | 30min |
| 10 | Unify `submitExam()` paths | Consistency | 15min |
| 39 | Add nightly scheduled runs | Catch drift | 30min |

---

## Architectural Verdict

The framework is **well-designed and production-quality** for its current scope (37 tests, 1,771 lines). The refactoring successfully applied all 5 design patterns from the Alireza Edalat article:

| Pattern | Before | After | Status |
|---------|--------|-------|--------|
| **POM** | 8 isolated classes, no base | `BasePage` + 8 subclasses with assertions | ✅ Complete |
| **Factory** | Constants only | `exams.json` + `factories.ts` with typed factories | ✅ Complete |
| **Data-Driven** | 0 parameterized tests | 4 data-driven tests from JSON | ✅ Complete |
| **Command** | Steps instantiated POMs on every call | Lazy-cached steps with high-level workflows | ✅ Complete |
| **Singleton** | N/A (Playwright managed) | N/A | ✅ N/A |

The framework scores **7.1/10** overall — strong on architecture (8.5/10) and CI/CD (9/10), weak on security (3/10) and test depth (6/10). The next phase should focus on **closing coverage gaps** (review mode, section mode, saved tests, score accuracy) and **adding accessibility testing** (axe-core) rather than further architectural refactoring.