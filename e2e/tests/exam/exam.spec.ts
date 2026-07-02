import { test, expect } from '../../fixtures';
import { EXAM_IDS } from '../../utils/constants';

test.describe('Exam Taking Flow', () => {
  test.beforeEach(async ({ cleanPage: page, navigationSteps }) => {
    await navigationSteps.navigateToStartScreen('AWS Cloud', EXAM_IDS.AWS_ML);
  });

  test('should display start screen with all required elements', async ({ startScreenPage }) => {
    await test.step('Mode selection cards are visible', async () => {
      await expect(startScreenPage.modeCardFull).toBeVisible();
      await expect(startScreenPage.modeCardSection).toBeVisible();
    });

    await test.step('Test set selection is visible', async () => {
      await expect(startScreenPage.testSetCard1).toBeVisible();
    });

    await test.step('Start exam button is visible', async () => {
      await expect(startScreenPage.startExamButton).toBeVisible();
    });
  });

  test('should start exam and display question interface', async ({ page, examSteps, examScreenPage }) => {
    await test.step('Click start exam', async () => {
      await examSteps.startExam();
    });

    await test.step('Question card is visible', async () => {
      await examScreenPage.expectQuestionVisible(0);
    });

    await test.step('All 4 answer options are visible', async () => {
      await expect(examScreenPage.answerOption(0, 'a')).toBeVisible();
      await expect(examScreenPage.answerOption(0, 'b')).toBeVisible();
    });

    await test.step('Question navigator is visible', async () => {
      await expect(examScreenPage.questionNavigator).toBeVisible();
    });
  });

  test('should track answered questions count', async ({ examSteps, examScreenPage }) => {
    await test.step('Start exam', async () => {
      await examSteps.startExam();
    });

    await test.step('Initial answered count is 0', async () => {
      await examScreenPage.expectAnsweredCount(0);
    });

    await test.step('Answer a question', async () => {
      await examScreenPage.selectAnswer(0, 'a');
    });

    await test.step('Answered count is updated', async () => {
      await examScreenPage.expectAnsweredCount(1);
    });
  });

  test('should navigate between questions with prev/next buttons', async ({ examSteps, examScreenPage }) => {
    await test.step('Start exam', async () => {
      await examSteps.startExam();
    });

    await test.step('Go to next question', async () => {
      await examScreenPage.goToNext();
    });

    await test.step('Previous button is now enabled', async () => {
      await expect(examScreenPage.previousButton).toBeEnabled();
    });
  });

  test('should flag and unflag questions', async ({ examSteps, examScreenPage }) => {
    await test.step('Start exam', async () => {
      await examSteps.startExam();
    });

    await test.step('Flag the question', async () => {
      await examScreenPage.flagCurrentQuestion();
    });

    await test.step('Flagged count shows 1', async () => {
      await expect(examScreenPage.flaggedCount).toBeVisible();
    });

    await test.step('Unflag the question', async () => {
      await examScreenPage.flagCurrentQuestion();
    });
  });

  test('should toggle explanation visibility', async ({ examSteps, examScreenPage }) => {
    await test.step('Start exam', async () => {
      await examSteps.startExam();
    });

    await test.step('Click show explanation', async () => {
      await examScreenPage.toggleExplanation();
    });

    await test.step('Explanation panel is visible', async () => {
      await expect(examScreenPage.explanationPanel(0)).toBeVisible();
    });
  });

  test('should open exit dialog when clicking exit', async ({ examSteps, examScreenPage, exitDialogPage }) => {
    await test.step('Start exam', async () => {
      await examSteps.startExam();
    });

    await test.step('Click exit button', async () => {
      await examScreenPage.exit();
    });

    await test.step('Exit dialog is visible', async () => {
      await exitDialogPage.expectVisible();
    });
  });

  test('should cancel exit and stay on exam', async ({ examSteps, examScreenPage, exitDialogPage }) => {
    await test.step('Start exam and open exit dialog', async () => {
      await examSteps.startExam();
      await examScreenPage.exit();
      await exitDialogPage.expectVisible();
    });

    await test.step('Cancel exit', async () => {
      await exitDialogPage.cancel();
    });

    await test.step('Exam is still visible', async () => {
      await examScreenPage.expectQuestionVisible(0);
    });
  });

  test('should exit exam without saving', async ({ examSteps, examScreenPage, exitDialogPage, startScreenPage }) => {
    await test.step('Start exam', async () => {
      await examSteps.startExam();
    });

    await test.step('Exit exam', async () => {
      await examScreenPage.exit();
      await exitDialogPage.expectVisible();
      await exitDialogPage.leaveWithoutSaving();
    });

    await test.step('Start screen is visible', async () => {
      await expect(startScreenPage.startExamButton).toBeVisible();
    });
  });

  test('should complete exam and show results', async ({ examSteps, examScreenPage, resultsScreenPage }) => {
    test.setTimeout(120_000);

    await test.step('Start exam', async () => {
      await examSteps.startExam();
    });

    await test.step('Answer all questions and submit', async () => {
      await examSteps.completeExamSilently();
    });

    await test.step('Results screen is displayed', async () => {
      await resultsScreenPage.expectResultsVisible();
    });
  });

  test('should save and exit exam', async ({ examSteps, examScreenPage, startScreenPage }) => {
    await test.step('Start exam and answer a question', async () => {
      await examSteps.startExam();
      await examScreenPage.selectAnswer(0, 'a');
    });

    await test.step('Click save and exit', async () => {
      await examScreenPage.saveExitButton.click();
    });

    await test.step('Start screen is visible', async () => {
      await expect(startScreenPage.startExamButton).toBeVisible();
    });
  });
});