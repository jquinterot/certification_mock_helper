'use client';

import { Flag, CheckCircle2, Sun, Moon, Clock } from 'lucide-react';
import { formatTime, formatRemainingTime } from '@/lib/utils';
import type { Theme } from '@/lib/theme';
import type { ExamRuntimeConfig } from '@/types';

interface ExamHeaderProps {
  theme: Theme;
  themeMode: 'light' | 'dark';
  toggleThemeMode: () => void;
  currentQuestion: number;
  totalQuestions: number;
  config: ExamRuntimeConfig;
  timer: number;
  examDuration: number;
  answeredCount: number;
  flaggedCount: number;
  showResults: boolean;
  remainingTime: number | null;
  isLowTime: boolean;
  isCriticalTime: boolean;
  onExit: () => void;
  onSave: () => void;
  onSubmit: () => void;
}

export function ExamHeader({
  theme,
  themeMode,
  toggleThemeMode,
  currentQuestion,
  totalQuestions,
  config,
  timer,
  answeredCount,
  flaggedCount,
  showResults,
  remainingTime,
  isLowTime,
  isCriticalTime,
  onExit,
  onSave,
  onSubmit,
}: ExamHeaderProps) {
  const timerColor = isCriticalTime ? 'text-red-500' : isLowTime ? 'text-yellow-400' : theme.primaryLightText;
  const timerBg = isCriticalTime ? 'bg-red-500/10' : isLowTime ? 'bg-yellow-500/10' : '';

  return (
    <div className={`${theme.bgCard} backdrop-blur-lg border-b ${theme.borderColor} sticky top-0 z-50`}>
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onExit}
            className={`flex items-center gap-2 px-3 py-2 ${theme.bgButtonHover} rounded-lg transition-colors text-sm font-medium`}
            aria-label="Exit exam"
            data-test-id="exit-button"
          >
            Exit
          </button>
          <div className="text-sm font-semibold hidden sm:block">
            Question {currentQuestion + 1} of {totalQuestions}
            <span className={`${theme.primaryLightText} ml-2`}>Set {config.testSet}</span>
            {config.mode === 'section' && config.selectedDomain && (
              <span className={`${theme.primaryLightText} ml-2`}>{config.selectedDomain}</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-4">
          <button
            onClick={toggleThemeMode}
            className={`p-2 rounded-lg ${theme.bgButton} transition-all hover:scale-105`}
            aria-label="Toggle theme"
            data-test-id="theme-toggle"
          >
            {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {!showResults && (
            <button
              onClick={onSave}
              className="flex items-center gap-1 px-2 sm:px-3 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 text-sm rounded-lg transition-colors"
              aria-label="Save test and exit"
              data-test-id="save-exit-button"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span className="hidden sm:inline">Save &amp; Exit</span>
            </button>
          )}

          {!showResults && (
            <button
              onClick={onSubmit}
              className="flex items-center gap-1 px-2 sm:px-3 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 text-sm rounded-lg transition-colors"
              aria-label="Submit exam and view results"
              data-test-id="submit-exam-button"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span className="hidden sm:inline">Submit</span>
            </button>
          )}

          {showResults ? (
            <div className={`flex items-center gap-2 text-sm ${theme.bgTextSecondary}`}>
              <Clock className="w-4 h-4" aria-hidden="true" />
              <span className="font-mono">{formatTime(timer)}</span>
              <span className="hidden sm:inline">elapsed</span>
            </div>
          ) : (
            <div
              className={`flex items-center gap-2 text-sm px-2 py-1 rounded-lg ${timerBg} ${isCriticalTime ? 'animate-pulse' : ''}`}
              data-test-id="timer-display"
            >
              <Clock className={`w-4 h-4 ${timerColor}`} aria-hidden="true" />
              <span className={`font-mono font-semibold ${timerColor}`}>
                {remainingTime !== null ? formatRemainingTime(remainingTime) : formatTime(timer)}
              </span>
              {remainingTime !== null && (
                <span className={`hidden sm:inline ${timerColor}`}>
                  {isCriticalTime ? 'left!' : 'left'}
                </span>
              )}
            </div>
          )}

          {!showResults && (
            <>
              <div className="text-sm hidden sm:block" data-test-id="answered-count">
                <span className={`${theme.primaryLightText} font-semibold`}>{answeredCount}</span>
                <span className={theme.bgTextSecondary}>/{totalQuestions}</span>
              </div>
              {flaggedCount > 0 && (
                <div className="flex items-center gap-1 text-sm text-yellow-400" data-test-id="flagged-count">
                  <Flag className="w-4 h-4" fill="currentColor" aria-hidden="true" />
                  <span>{flaggedCount}</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className={`w-full ${theme.bgButton} h-1`} data-test-id="progress-bar">
        <div
          className={`${theme.primaryProgress} h-1 transition-all`}
          style={{ width: `${totalQuestions > 0 ? ((currentQuestion + 1) / totalQuestions) * 100 : 0}%` }}
        />
      </div>
    </div>
  );
}
