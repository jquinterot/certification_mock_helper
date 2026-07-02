'use client';

import { ChevronLeft, ChevronRight, Flag, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { QuestionCard } from '@/components/exam/QuestionCard';
import { QuestionNavigator } from '@/components/exam/QuestionNavigator';
import { ExamHeader } from '@/components/exam/ExamHeader';
import { MobileQuestionStrip } from './components/MobileQuestionStrip';
import { checkAnswer } from '@/lib/questions/shuffle';
import { useApp } from '@/contexts/AppContext';
import { useGlobalKeydown, isTypingInForm } from '@/hooks/useKeyboardShortcuts';
import { useTimerUrgency } from '@/hooks/useTimerUrgency';

export function ExamScreen() {
  const {
    exam,
    timer,
    theme,
    themeMode,
    toggleThemeMode,
    examDuration,
    selectedExamId,
    handleSubmit,
    handleExit,
    handleSave,
  } = useApp();

  const {
    activeQuestions,
    currentQuestion,
    answers,
    showExplanation,
    flaggedQuestions,
    showResults,
    config,
    flaggedCount,
    selectAnswer,
    toggleFlag,
    toggleExplanation,
    goToPrevious,
    goToNext,
    goToQuestion,
    goToNextFlagged,
  } = exam;

  const question = activeQuestions[currentQuestion];
  const isFirst = currentQuestion === 0;
  const isLast = currentQuestion === activeQuestions.length - 1;

  const { remainingTime, isLowTime, isCriticalTime } = useTimerUrgency(examDuration, timer.timer);

  useGlobalKeydown((e) => {
    if (showResults) return;
    if (isTypingInForm(e.target)) return;

    switch (e.key.toLowerCase()) {
      case 'n':
        if (!isLast) goToNext();
        break;
      case 'p':
        if (!isFirst) goToPrevious();
        break;
      case 'f':
        toggleFlag(currentQuestion);
        break;
      case 'e':
        toggleExplanation(currentQuestion);
        break;
      default:
        if (e.key >= '1' && e.key <= '9') {
          const idx = parseInt(e.key) - 1;
          if (idx < activeQuestions.length) goToQuestion(idx);
        }
    }
  });

  return (
    <div className={`min-h-screen bg-gradient-to-br ${theme.bgGradientFrom} ${theme.bgGradientVia} ${theme.bgGradientTo} ${theme.bgText} pb-20 lg:pb-0`}>
      <ExamHeader
        theme={theme}
        themeMode={themeMode}
        toggleThemeMode={toggleThemeMode}
        currentQuestion={currentQuestion}
        totalQuestions={activeQuestions.length}
        config={config}
        timer={timer.timer}
        examDuration={examDuration}
        answeredCount={Object.keys(answers).length}
        flaggedCount={flaggedCount}
        showResults={showResults}
        remainingTime={remainingTime}
        isLowTime={isLowTime}
        isCriticalTime={isCriticalTime}
        onExit={handleExit}
        onSave={handleSave}
        onSubmit={handleSubmit}
      />

      <div className="max-w-4xl mx-auto p-4">
        <div className="flex gap-4">
          <div className="flex-1">
            {question && (
              <>
                {!showResults && (
                  <div className="flex items-center justify-end mb-2">
                    <button
                      onClick={() => toggleFlag(currentQuestion)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-sm ${
                        flaggedQuestions.has(currentQuestion)
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'hover:bg-white/10 text-slate-400'
                      }`}
                      aria-label={flaggedQuestions.has(currentQuestion) ? 'Unflag question' : 'Flag for review'}
                      data-test-id="flag-button"
                    >
                      <Flag className="w-4 h-4" fill={flaggedQuestions.has(currentQuestion) ? 'currentColor' : 'none'} />
                      <span className="hidden sm:inline">{flaggedQuestions.has(currentQuestion) ? 'Flagged' : 'Flag'}</span>
                    </button>
                  </div>
                )}

                <QuestionCard
                  question={question}
                  questionIndex={currentQuestion}
                  examId={selectedExamId}
                  selectedAnswer={answers[currentQuestion]}
                  showCorrectness={showResults || showExplanation[currentQuestion]}
                  showResults={showResults}
                  isCorrect={checkAnswer(question, answers[currentQuestion])}
                  showExplanation={showExplanation[currentQuestion]}
                  theme={theme}
                  onSelectAnswer={selectAnswer}
                  onToggleExplanation={toggleExplanation}
                />

                <div className="flex items-center justify-between mb-6">
                  <button
                    onClick={goToPrevious}
                    disabled={isFirst}
                    className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    data-test-id="previous-button"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    <span className="hidden sm:inline">Previous</span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleExplanation(currentQuestion)}
                      className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors"
                      data-test-id="show-explanation-button"
                    >
                      {showExplanation[currentQuestion] ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      <span className="hidden sm:inline">{showExplanation[currentQuestion] ? 'Hide' : 'Show'}</span>
                    </button>

                    {flaggedCount > 0 && !showResults && (
                      <button
                        onClick={goToNextFlagged}
                        className="flex items-center gap-2 px-4 py-2 bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-400 rounded-xl transition-colors"
                        title="Jump to next flagged question"
                        data-test-id="next-flagged-button"
                      >
                        <Flag className="w-4 h-4" fill="currentColor" />
                        <span className="hidden sm:inline">Next Flagged</span>
                      </button>
                    )}
                  </div>

                  {isLast && !showResults ? (
                    <button
                      onClick={handleSubmit}
                      className="flex items-center gap-2 px-6 py-2 bg-green-500 hover:bg-green-600 rounded-xl transition-colors font-semibold"
                      data-test-id="submit-exam-button"
                    >
                      <span className="hidden sm:inline">Submit Exam</span>
                      <span className="sm:hidden">Submit</span>
                      <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                    </button>
                  ) : isLast && showResults ? null : (
                    <button
                      onClick={goToNext}
                      className={`flex items-center gap-2 px-4 py-2 ${theme.primaryBg} ${theme.primaryBgHover} rounded-xl transition-colors`}
                      data-test-id="next-button"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          <div className="hidden lg:block w-64">
            <QuestionNavigator
              questions={activeQuestions}
              currentQuestion={currentQuestion}
              answers={answers}
              flaggedQuestions={flaggedQuestions}
              showResults={showResults}
              theme={theme}
              onGoToQuestion={goToQuestion}
            />
          </div>
        </div>
      </div>

      <MobileQuestionStrip
        questions={activeQuestions}
        currentQuestion={currentQuestion}
        answers={answers}
        flaggedQuestions={flaggedQuestions}
        showResults={showResults}
        theme={theme}
        onGoToQuestion={goToQuestion}
      />
    </div>
  );
}
