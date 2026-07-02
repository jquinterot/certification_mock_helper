# Code Quality Assessment Report

**Date:** 2026-06-29  
**Scope:** All source code in `src/` (excluding test files and exam data)  
**Total Files Audited:** 48 files, ~4,590 lines

---

## Executive Summary

The codebase is well-structured overall with good separation of concerns, but has several areas for improvement:

- **1 duplicate type definition** (ThemeMode)
- **1 non-exported type** (StudyResource)
- **3 large components** that should be decomposed (>200 lines)
- **2 instances of duplicate logic** (SavedTest construction, calculateExamDuration)
- **4 non-null assertions** that should be replaced with proper null checks
- **3 inline code blocks** that should be extracted to components

---

## 1. Type Organization Issues

### 1.1 Duplicate Type Definition
**File:** `src/hooks/useThemeMode.ts:6`  
**Issue:** `ThemeMode` is defined in both `src/lib/theme.ts:2` and `src/hooks/useThemeMode.ts:6`

```typescript
// src/lib/theme.ts:2
export type ThemeMode = 'light' | 'dark';

// src/hooks/useThemeMode.ts:6
export type ThemeMode = 'light' | 'dark';
```

**Impact:** Potential confusion, maintenance burden  
**Fix:** Remove duplicate from `useThemeMode.ts`, import from `theme.ts`

### 1.2 Non-Exported Type
**File:** `src/lib/study-resources.ts:1`  
**Issue:** `StudyResource` interface is not exported

```typescript
interface StudyResource {  // Should be: export interface StudyResource
  label: string;
  url: string;
}
```

**Impact:** Type cannot be reused outside the file  
**Fix:** Add `export` keyword

### 1.3 Scattered Hook Types
**Files:** Multiple hook files  
**Issue:** 11 hook-specific types are defined in hook files instead of being centralized

**Types scattered across hooks:**
- `src/hooks/useSubmitResults.ts:10` - `UseSubmitResultsOptions`
- `src/hooks/useDialogState.ts:5` - `DialogState`
- `src/hooks/useKeyboardShortcuts.ts:5` - `KeyboardShortcutHandler`
- `src/hooks/useExamSelection.ts:13` - `SectionDomainStat`
- `src/hooks/useExamSelection.ts:20` - `UseExamSelectionResult`
- `src/hooks/useThemeMode.ts:6` - `ThemeMode` (duplicate)
- `src/hooks/useTimerUrgency.ts:8` - `TimerUrgency`
- `src/hooks/useTimerUrgency.ts:10` - `UseTimerUrgencyResult`
- `src/hooks/useExamState.ts:6` - `ExamState`
- `src/hooks/useExamState.ts:80` - `UseExamStateReturn`
- `src/hooks/useTimerAutoSubmit.ts:5` - `UseTimerAutoSubmitOptions`

**Impact:** Harder to find and maintain types  
**Recommendation:** 
- Keep hook-specific types in hook files (this is acceptable for React)
- BUT: Move shared types to `src/types/hooks.ts` or similar
- Remove duplicate `ThemeMode`

### 1.4 Types in Lib Files
**Files:** `src/lib/theme.ts`, `src/lib/logger.ts`, `src/lib/constants.ts`  
**Issue:** Domain-specific types are defined in lib files

**Types in lib:**
- `src/lib/theme.ts:1-4` - `ThemeName`, `ThemeMode`, `Theme`
- `src/lib/logger.ts:18-30` - `LogLevel`, `LogContext`, `LogEntry`, `LogSink`, `Logger`
- `src/lib/constants.ts:6` - `ExamPassingMode`

**Impact:** Acceptable for domain-specific types  
**Recommendation:** Keep as-is (these are domain types, not shared app types)

---

## 2. Large Components (>150 lines)

### 2.1 ExamScreen.tsx (340 lines) ⚠️ **HIGH PRIORITY**
**File:** `src/components/ExamScreen.tsx`  
**Issue:** Component is too large and has multiple responsibilities

**Sections that should be extracted:**

#### A. Header Section (lines 80-184, ~104 lines)
**Current:** Inline header with exit button, theme toggle, save/submit buttons, timer, progress bar  
**Extract to:** `ExamHeader.tsx`

**Props needed:**
```typescript
interface ExamHeaderProps {
  theme: Theme;
  themeMode: ThemeMode;
  toggleThemeMode: () => void;
  currentQuestion: number;
  totalQuestions: number;
  config: ExamRuntimeConfig;
  timer: number;
  examDuration: number;
  answeredCount: number;
  flaggedCount: number;
  showResults: boolean;
  onExit: () => void;
  onSave: () => void;
  onSubmit: () => void;
}
```

#### B. Mobile Navigator (lines 300-338, ~38 lines)
**Current:** Inline mobile question navigator with answered/correct/flagged coloring  
**Extract to:** `MobileQuestionNavigator.tsx`

**Props needed:**
```typescript
interface MobileQuestionNavigatorProps {
  questions: ShuffledQuestion[];
  currentQuestion: number;
  answers: Record<number, number | number[]>;
  flaggedQuestions: Set<number>;
  theme: Theme;
  onGoToQuestion: (index: number) => void;
}
```

**Note:** This duplicates logic from `QuestionNavigator.tsx` - should share a base component

**Impact:** Component is hard to test, maintain, and understand  
**Effort:** M (2-3 hours)

### 2.2 useAppState.ts (297 lines) ⚠️ **MEDIUM PRIORITY**
**File:** `src/hooks/useAppState.ts`  
**Issue:** God hook with too many responsibilities

**Duplicate Logic:**

#### A. SavedTest Construction (lines 45-60 and 157-172)
**Current:** Nearly identical code in `autoSubmit` and `saveAndExit`

```typescript
// Lines 45-60 (autoSubmit)
const savedTest: SavedTest = {
  id: generateLocalId(),
  examId: selection.selectedExamId,
  timestamp: Date.now(),
  mode: exam.config.mode,
  selectedDomain: exam.config.selectedDomain,
  testSet: exam.config.testSet,
  currentQuestion: exam.currentQuestion,
  answers: exam.answers,
  flaggedQuestions: Array.from(exam.flaggedQuestions),
  timer: timer.timer,
  questionCount: exam.activeQuestions.length,
  answeredCount: exam.answeredCount,
  questionSeed: selection.questionSeed,
  status: 'submitted',
};

// Lines 157-172 (saveAndExit) - nearly identical
const savedTest: SavedTest = {
  id: generateLocalId(),
  examId: selection.selectedExamId,
  timestamp: Date.now(),
  mode: exam.config.mode,
  selectedDomain: exam.config.selectedDomain,
  testSet: exam.config.testSet,
  currentQuestion: exam.currentQuestion,
  answers: exam.answers,
  flaggedQuestions: Array.from(exam.flaggedQuestions),
  timer: timer.timer,
  questionCount: exam.activeQuestions.length,
  answeredCount: exam.answeredCount,
  questionSeed: selection.questionSeed,
  status: 'in-progress',  // Only difference
};
```

**Fix:** Extract helper function
```typescript
function buildSavedTest(
  selection: UseExamSelectionResult,
  exam: ExamState,
  timer: { timer: number },
  status: 'submitted' | 'in-progress'
): SavedTest {
  return {
    id: generateLocalId(),
    examId: selection.selectedExamId,
    timestamp: Date.now(),
    mode: exam.config.mode,
    selectedDomain: exam.config.selectedDomain,
    testSet: exam.config.testSet,
    currentQuestion: exam.currentQuestion,
    answers: exam.answers,
    flaggedQuestions: Array.from(exam.flaggedQuestions),
    timer: timer.timer,
    questionCount: exam.activeQuestions.length,
    answeredCount: exam.answeredCount,
    questionSeed: selection.questionSeed,
    status,
  };
}
```

#### B. calculateExamDuration Calls (lines 105 and 141)
**Current:** Duplicate calls with similar parameters

```typescript
// Line 105 (startExam)
setExamDuration(
  calculateExamDuration(
    selection.examMode,
    selection.selectedExamConfig?.durationMinutes ?? 60,
    selection.selectedExamConfig?.questionCount ?? 0,
    questions.length
  )
);

// Line 141 (resumeTest)
setExamDuration(
  calculateExamDuration(
    savedTest.mode,
    selection.selectedExamConfig?.durationMinutes ?? 60,
    selection.selectedExamConfig?.questionCount ?? 0,
    savedTest.questionCount
  )
);
```

**Fix:** Extract helper or inline the calculation

**Recommendation:** Split into smaller hooks:
- `useExamFlow` (startExam, resumeTest, submitExam, saveAndExit, exit, leave)
- `useExamHistory` (examHistory, weaknessAnalysis, deleteExamAttempt)
- `useExamNavigation` (goToCategory, goToExamStart, goToHome, etc.)

**Impact:** Hard to test, maintain, and understand  
**Effort:** M (2-3 hours)

### 2.3 ExamHistory.tsx (249 lines) ⚠️ **MEDIUM PRIORITY**
**File:** `src/components/ExamHistory.tsx`  
**Issue:** Component has multiple inline sections

**Sections that should be extracted:**

#### A. Score Trend Chart (lines 70-110, ~40 lines)
**Current:** Inline bar chart showing score trends  
**Extract to:** `ScoreTrendChart.tsx`

**Props needed:**
```typescript
interface ScoreTrendChartProps {
  attempts: ExamAttempt[];
  passingScore: number;
  theme: Theme;
}
```

#### B. Weakness Analysis (lines 112-169, ~57 lines)
**Current:** Inline weakness analysis with study resources  
**Extract to:** `WeaknessAnalysis.tsx`

**Props needed:**
```typescript
interface WeaknessAnalysisProps {
  weaknessAnalysis: WeaknessAnalysis | null;
  examId: string;
  theme: Theme;
  onStudyDomain: (domain: string) => void;
}
```

#### C. Recent Attempts List (lines 171-241, ~70 lines)
**Current:** Inline list of recent attempts with domain scores  
**Extract to:** `AttemptList.tsx`

**Props needed:**
```typescript
interface AttemptListProps {
  attempts: ExamAttempt[];
  theme: Theme;
  onDeleteAttempt: (attemptId: string) => void;
}
```

**Impact:** Component is hard to test and maintain  
**Effort:** M (2-3 hours)

### 2.4 Other Large Components (Acceptable)
- **QuestionCard.tsx (191 lines)** - Acceptable, could extract option rendering but not critical
- **StartScreen.tsx (189 lines)** - Acceptable, progress section could be extracted
- **useExamActions.ts (173 lines)** - Acceptable for a hook
- **theme.ts (172 lines)** - Acceptable
- **ResultsScreen.tsx (163 lines)** - Acceptable
- **study-history.ts (162 lines)** - Acceptable

---

## 3. Duplicate Logic

### 3.1 SavedTest Construction ⚠️ **HIGH PRIORITY**
**File:** `src/hooks/useAppState.ts:45-60` and `src/hooks/useAppState.ts:157-172`  
**Issue:** Nearly identical SavedTest object construction in two places

**See Section 2.2 for details and fix**

### 3.2 calculateExamDuration Calls
**File:** `src/hooks/useAppState.ts:105` and `src/hooks/useAppState.ts:141`  
**Issue:** Duplicate calls with similar parameters

**See Section 2.2 for details and fix**

### 3.3 checkAnswer Calls in Components
**Files:** 
- `src/components/ExamScreen.tsx:218`
- `src/components/ExamScreen.tsx:305`
- `src/components/QuestionNavigator.tsx:54`

**Issue:** `checkAnswer` called inline in render, could be memoized

**Current:**
```typescript
// ExamScreen.tsx:218
isCorrect={checkAnswer(question, answers[currentQuestion])}

// ExamScreen.tsx:305
const isCorrect = checkAnswer(activeQuestions[idx], answers[idx]);
```

**Impact:** Performance (checkAnswer called on every render)  
**Fix:** Memoize or move to hook

### 3.4 ThemeToggle Redundant Prop
**Files:** 
- `src/components/HomePage.tsx:40`
- `src/components/CategoryMenu.tsx:36`
- `src/components/ResultsScreen.tsx:62`
- `src/components/StartScreen.tsx:78`
- `src/components/ExamHistory.tsx:43`

**Issue:** `theme` passed as prop to `ThemeToggle`, but component also calls `useApp()` to get `themeMode`/`toggleThemeMode`

**Current:**
```typescript
// HomePage.tsx:40
<ThemeToggle theme={theme} size="md" label="long" />

// ThemeToggle.tsx:18
const { themeMode, toggleThemeMode } = useApp();
```

**Impact:** Redundant prop passing, inconsistent pattern  
**Fix:** Either:
1. Remove `theme` prop and get it from `useApp()` in ThemeToggle
2. Pass all theme-related values as props (no useApp in ThemeToggle)

**Recommendation:** Option 1 (get theme from useApp)

### 3.5 Button Pattern Duplication
**Files:** Multiple component files  
**Issue:** Duplicate `bg-white/10 hover:bg-white/20` patterns

**Occurrences:**
- `src/components/ExamScreen.tsx:230, 240`
- Other components

**Impact:** Inconsistent styling, hard to update  
**Fix:** Create shared button component or use theme properties

---

## 4. Bugs & Issues

### 4.1 Non-Null Assertions ⚠️ **MEDIUM PRIORITY**
**File:** `src/components/StartScreen.tsx`  
**Issue:** 4 non-null assertions that could cause runtime errors

**Occurrences:**
```typescript
// Line 52
? selectedExamConfig!.durationMinutes

// Line 85
<h1 className="text-3xl font-bold mb-2">{selectedExamConfig!.name}</h1>

// Line 86
<p className={`${theme.bgTextSecondary} text-lg`}>{selectedExamConfig!.shortName}</p>

// Line 173
passingScore={selectedExamConfig!.passingScore}
```

**Impact:** Potential runtime errors if `selectedExamConfig` is null  
**Fix:** Replace with proper null checks or optional chaining

```typescript
// Before
selectedExamConfig!.durationMinutes

// After
selectedExamConfig?.durationMinutes ?? 60
```

**Note:** Component is guarded by `page.tsx:24` which ensures `selectedExamConfig` is not null, but defensive coding is better.

### 4.2 Missing Error Handling
**Files:** 
- `src/lib/study-history.ts:19`
- `src/lib/study-history.ts:108`

**Issue:** `JSON.parse` without try-catch

**Current:**
```typescript
// study-history.ts:19
return JSON.parse(stored);

// study-history.ts:108
return JSON.parse(stored);
```

**Impact:** App crashes if localStorage contains invalid JSON  
**Fix:** Wrap in try-catch

```typescript
try {
  return JSON.parse(stored);
} catch (error) {
  logger.warn('Failed to parse localStorage data', { error });
  return [];
}
```

**Note:** `useLocalStorage.ts:8` already has proper error handling

### 4.3 Inline checkAnswer Performance
**Files:** 
- `src/components/ExamScreen.tsx:218, 305`
- `src/components/QuestionNavigator.tsx:54`

**Issue:** `checkAnswer` called inline in render, not memoized

**Impact:** Performance degradation on large question sets  
**Fix:** Memoize or move to hook

```typescript
// Before
isCorrect={checkAnswer(question, answers[currentQuestion])}

// After
const isCorrect = useMemo(
  () => checkAnswer(question, answers[currentQuestion]),
  [question, answers, currentQuestion]
);
```

---

## 5. Inline Code That Could Be Components

### 5.1 ExamScreen Mobile Navigator (38 lines)
**File:** `src/components/ExamScreen.tsx:300-338`  
**Current:** Inline mobile question navigator  
**Extract to:** `MobileQuestionNavigator.tsx`

**See Section 2.1.B for details**

### 5.2 ExamHistory Trend Chart (40 lines)
**File:** `src/components/ExamHistory.tsx:70-110`  
**Current:** Inline bar chart  
**Extract to:** `ScoreTrendChart.tsx`

**See Section 2.3.A for details**

### 5.3 ExamHistory Weakness Analysis (57 lines)
**File:** `src/components/ExamHistory.tsx:112-169`  
**Current:** Inline weakness analysis  
**Extract to:** `WeaknessAnalysis.tsx`

**See Section 2.3.B for details**

### 5.4 ExamHistory Attempts List (70 lines)
**File:** `src/components/ExamHistory.tsx:171-241`  
**Current:** Inline attempts list  
**Extract to:** `AttemptList.tsx`

**See Section 2.3.C for details**

### 5.5 ExamScreen Header (104 lines)
**File:** `src/components/ExamScreen.tsx:80-184`  
**Current:** Inline header with timer, buttons, progress bar  
**Extract to:** `ExamHeader.tsx`

**See Section 2.1.A for details**

---

## 6. Recommendations (Priority Order)

### 🔴 **HIGH PRIORITY** (Fix immediately)

1. **Extract ExamScreen components**
   - Extract `ExamHeader` (104 lines)
   - Extract `MobileQuestionNavigator` (38 lines)
   - **Effort:** M (2-3 hours)
   - **Impact:** Reduces ExamScreen from 340 to ~200 lines

2. **Fix duplicate SavedTest construction**
   - Extract `buildSavedTest` helper in `useAppState.ts`
   - **Effort:** S (30 minutes)
   - **Impact:** Eliminates 30 lines of duplicate code

3. **Fix non-null assertions in StartScreen**
   - Replace 4 `!` with `?.` and `??`
   - **Effort:** S (15 minutes)
   - **Impact:** Prevents potential runtime errors

### 🟡 **MEDIUM PRIORITY** (Fix in next sprint)

4. **Extract ExamHistory components**
   - Extract `ScoreTrendChart` (40 lines)
   - Extract `WeaknessAnalysis` (57 lines)
   - Extract `AttemptList` (70 lines)
   - **Effort:** M (2-3 hours)
   - **Impact:** Reduces ExamHistory from 249 to ~80 lines

5. **Fix duplicate ThemeMode type**
   - Remove duplicate from `useThemeMode.ts`
   - Import from `theme.ts`
   - **Effort:** S (15 minutes)
   - **Impact:** Eliminates confusion

6. **Add error handling to JSON.parse**
   - Wrap `JSON.parse` in try-catch in `study-history.ts`
   - **Effort:** S (30 minutes)
   - **Impact:** Prevents app crashes

7. **Fix ThemeToggle redundant prop**
   - Remove `theme` prop, get from `useApp()`
   - **Effort:** S (30 minutes)
   - **Impact:** Consistent pattern

### 🟢 **LOW PRIORITY** (Fix when convenient)

8. **Split useAppState into smaller hooks**
   - Extract `useExamFlow`, `useExamHistory`, `useExamNavigation`
   - **Effort:** L (4-6 hours)
   - **Impact:** Better separation of concerns

9. **Memoize checkAnswer calls**
   - Add `useMemo` to inline `checkAnswer` calls
   - **Effort:** S (30 minutes)
   - **Impact:** Performance improvement

10. **Export StudyResource type**
    - Add `export` keyword in `study-resources.ts:1`
    - **Effort:** S (5 minutes)
    - **Impact:** Type reusability

---

## 7. Summary Statistics

| Category | Count | Severity |
|----------|-------|----------|
| Duplicate types | 1 | Medium |
| Non-exported types | 1 | Low |
| Large components (>200 lines) | 3 | High |
| Duplicate logic instances | 2 | High |
| Non-null assertions | 4 | Medium |
| Missing error handling | 2 | Medium |
| Inline code to extract | 5 | Medium |
| Performance issues | 1 | Low |

**Total issues:** 19  
**High priority:** 3  
**Medium priority:** 10  
**Low priority:** 6

**Estimated total effort:** 12-16 hours  
**High priority effort:** 3-4 hours

---

## 8. Conclusion

The codebase is well-structured with good use of hooks, types, and component composition. The main issues are:

1. **Three large components** that should be decomposed (ExamScreen, useAppState, ExamHistory)
2. **Duplicate logic** in SavedTest construction
3. **Scattered type definitions** (acceptable for hooks, but one duplicate)
4. **Minor bugs** (non-null assertions, missing error handling)

**Overall grade:** B+ (Good, but needs refactoring for maintainability)

**Recommended next steps:**
1. Fix high-priority issues (3-4 hours)
2. Run tests to verify no regressions
3. Commit and push
4. Plan medium-priority fixes for next sprint
