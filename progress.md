# Progress Log

This file tracks migration progress from the legacy single-file HTML app to the Vite React TypeScript architecture.

## Iteration 1 - Workspace Instructions And Migration Planning
Date: 2026-12-03

### Completed
- Bootstrapped workspace guidance in [.github/copilot-instructions.md](.github/copilot-instructions.md).
- Added scoped instruction files:
  - [.github/instructions/parser-parity.instructions.md](.github/instructions/parser-parity.instructions.md)
  - [.github/instructions/print-contract.instructions.md](.github/instructions/print-contract.instructions.md)
  - [.github/instructions/test-gates.instructions.md](.github/instructions/test-gates.instructions.md)
  - [.github/instructions/routing-boundaries.instructions.md](.github/instructions/routing-boundaries.instructions.md)
- Captured migration plan in [prompt.md](prompt.md).

### Outcome
- Project now has enforced migration guardrails for parser parity, print contract, route boundaries, and test quality gates.

## Iteration 2 - Step 1 And Step 2 Foundations
Date: 2026-12-03

### Completed
- Scaffolded Vite + React + TypeScript project in-place with scripts and dependencies in [package.json](package.json).
- Added routing and app shell:
  - [src/App.tsx](src/App.tsx)
  - [src/components/layout/AppLayout.tsx](src/components/layout/AppLayout.tsx)
  - [src/routes/import-edit/ImportEditPage.tsx](src/routes/import-edit/ImportEditPage.tsx)
  - [src/routes/practice/PracticePage.tsx](src/routes/practice/PracticePage.tsx)
  - [src/routes/exam-builder/ExamBuilderPage.tsx](src/routes/exam-builder/ExamBuilderPage.tsx)
  - [src/routes/export/ExportPage.tsx](src/routes/export/ExportPage.tsx)
- Added shared app state scaffolding:
  - [src/context/ExamDataContext.tsx](src/context/ExamDataContext.tsx)
  - [src/context/exam-data-context.ts](src/context/exam-data-context.ts)
  - [src/hooks/useExamData.ts](src/hooks/useExamData.ts)
  - [src/hooks/useExamDataContext.ts](src/hooks/useExamDataContext.ts)
- Added project structure foundations:
  - [src/types/exam.ts](src/types/exam.ts)
  - [src/constants/exam.ts](src/constants/exam.ts)
  - [src/styles/variables.css](src/styles/variables.css)
  - [src/styles/print.css](src/styles/print.css)
- Added testing scaffold:
  - [vitest.config.ts](vitest.config.ts)
  - [src/tests/setup.ts](src/tests/setup.ts)
- Added alias/config support:
  - [vite.config.ts](vite.config.ts)
  - [tsconfig.app.json](tsconfig.app.json)

### Outcome
- Step 1 and Step 2 from [prompt.md](prompt.md) are in place and validated.

## Iteration 3 - Step 3 Domain Logic Extraction
Date: 2026-12-03

### Completed
- Migrated parser logic from legacy app into [src/services/parsers/index.ts](src/services/parsers/index.ts):
  - Excel-style parser
  - Plain text parser
  - Notebook parser
  - JSON/CSV import parser
  - Source dispatcher
- Migrated transform logic into [src/services/transform/index.ts](src/services/transform/index.ts):
  - answer derivation
  - remap
  - shuffle
  - answer-letter balancing
- Migrated validation logic into [src/services/validate/index.ts](src/services/validate/index.ts).
- Migrated export logic into [src/services/export/index.ts](src/services/export/index.ts).
- Upgraded staging hook in [src/hooks/useImportStage.ts](src/hooks/useImportStage.ts).
- Added fixture-backed parser tests:
  - [src/tests/fixtures/excel-sample.tsv](src/tests/fixtures/excel-sample.tsv)
  - [src/tests/fixtures/plain-sample.txt](src/tests/fixtures/plain-sample.txt)
  - [src/tests/fixtures/notebook-sample.txt](src/tests/fixtures/notebook-sample.txt)
  - [src/tests/fixtures/import-sample.json](src/tests/fixtures/import-sample.json)
  - [src/services/parsers/parsers.spec.ts](src/services/parsers/parsers.spec.ts)
- Added validation/export tests:
  - [src/services/validate/validate.spec.ts](src/services/validate/validate.spec.ts)
  - [src/services/export/export.spec.ts](src/services/export/export.spec.ts)

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test
- Build passes: npm run build

### Outcome
- Step 3 has working extracted services with initial fixture-backed coverage and passing checks.

## Next
- Wire Import/Edit page to the extracted parser and staging hook.
- Connect shared data mutations and table-edit workflow.
- Continue parity tests with larger fixtures and warning assertions.

## Iteration 4 - Progress Log + Review Checkpoint
Date: 2026-12-03

### Completed
- Added [progress.md](progress.md) to track migration status and verification history.
- Logged all prior completed work across planning, scaffolding, extraction, and tests.
- Performed review checkpoint after Step 3 extraction with lint/test/build confirmations.

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test
- Build passes: npm run build

### Outcome
- A persistent project progress record now exists and is ready to be updated at each iteration.
- Current extracted services remain green with fixture-backed coverage baseline.

## Iteration 5 - Step 3 Continuation (Route Wiring)
Date: 2026-12-03

### Completed
- Implemented real Import/Edit workflow in [src/routes/import-edit/ImportEditPage.tsx](src/routes/import-edit/ImportEditPage.tsx):
  - source mode selection
  - section/base/keep options
  - parse and stage actions through [src/hooks/useImportStage.ts](src/hooks/useImportStage.ts)
  - staged preview table with warnings
  - add/replace commit actions
  - dataset table with inline question edit, answer-letter edit, and row delete
- Wired Export page to extracted services in [src/routes/export/ExportPage.tsx](src/routes/export/ExportPage.tsx):
  - CSV generation via toCsv
  - JSON generation via toJson
  - clipboard copy actions
- Extended shared dataset mutation API in [src/hooks/useExamData.ts](src/hooks/useExamData.ts):
  - appendRows
  - clearRows
  - updateRow (with derived-answer recomputation)
  - removeRow
- Added route workflow styles in [src/index.css](src/index.css) for form/table/action layout.

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test
- Build passes: npm run build

### Outcome
- Step 3 is now connected to real route-level workflows for import/edit and export.
- Core business logic is no longer isolated from UI shell in these two key routes.

## Iteration 6 - Step 3 And Step 4 Continuation
Date: 2026-12-03

### Completed
- Implemented real Practice flow in [src/routes/practice/PracticePage.tsx](src/routes/practice/PracticePage.tsx):
  - valid-question filtering
  - randomized question pool
  - answer checking with immediate feedback
  - score tracking
  - retry missed questions
- Implemented functional Exam Builder workflow in [src/routes/exam-builder/ExamBuilderPage.tsx](src/routes/exam-builder/ExamBuilderPage.tsx):
  - section-wise question selection
  - versions generation
  - random pick toggle
  - question and choice shuffling
  - auto-balance of answer letters via transform service
  - version distribution summary
  - answer key CSV generation and copy action
- Expanded parser parity fixtures for warning-path regression coverage:
  - [src/tests/fixtures/excel-missing-answer.tsv](src/tests/fixtures/excel-missing-answer.tsv)
  - [src/tests/fixtures/plain-missing-answer.txt](src/tests/fixtures/plain-missing-answer.txt)
  - [src/tests/fixtures/import-missing-question.csv](src/tests/fixtures/import-missing-question.csv)
  - [src/tests/fixtures/notebook-missing-answer.txt](src/tests/fixtures/notebook-missing-answer.txt)
- Expanded parser parity test suite in [src/services/parsers/parsers.spec.ts](src/services/parsers/parsers.spec.ts) with warning assertions.
- Updated UI styles in [src/index.css](src/index.css) for practice option feedback states.

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test (14 tests)
- Build passes: npm run build

### Outcome
- Step 3 route integration now includes Import/Edit, Export, Practice, and Exam Builder flows.
- Step 4 parity work progressed with deterministic warning-focused parser fixtures and tests.
- Parser suite now covers both success-path and warning-path behavior.

## Iteration 7 - Step 4 Coverage Expansion
Date: 2026-12-03

### Completed
- Added multilingual parser fixture:
  - [src/tests/fixtures/plain-arabic-answer.txt](src/tests/fixtures/plain-arabic-answer.txt)
- Expanded parser regression suite in [src/services/parsers/parsers.spec.ts](src/services/parsers/parsers.spec.ts):
  - Arabic answer-marker mapping scenario
  - Existing warning-path fixtures retained and validated
- Added component workflow tests:
  - [src/routes/import-edit/ImportEditPage.test.tsx](src/routes/import-edit/ImportEditPage.test.tsx)
    - Parse plain text -> stage -> append into dataset flow
  - [src/routes/exam-builder/ExamBuilderPage.test.tsx](src/routes/exam-builder/ExamBuilderPage.test.tsx)
    - Generate version -> key CSV render flow
- Updated TypeScript test compatibility in [tsconfig.app.json](tsconfig.app.json) by including vitest globals.

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test (17 tests)
- Build passes: npm run build

### Outcome
- Step 4 now includes parser regression growth plus first route-level workflow tests.
- Build and test pipelines are aligned for colocated test files under src.

## Iteration 8 - Step 4 Workflow Test Expansion
Date: 2026-12-03

### Completed
- Added Practice route workflow test in [src/routes/practice/PracticePage.test.tsx](src/routes/practice/PracticePage.test.tsx):
  - start session
  - submit incorrect answer
  - finish flow
  - retry missed enabled verification
- Expanded Exam Builder workflow test in [src/routes/exam-builder/ExamBuilderPage.test.tsx](src/routes/exam-builder/ExamBuilderPage.test.tsx):
  - deterministic version-count input update
  - multi-version key CSV assertion (`2,1,` row present)
- Stabilized test assertions for textarea CSV output to avoid matcher mismatch.

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test (19 tests)
- Build passes: npm run build

### Outcome
- Step 4 now covers workflow tests across Import/Edit, Exam Builder, and Practice routes.
- Regression confidence increased for user-critical route interactions.

## Iteration 9 - Step 4 And Step 5 Continuation
Date: 2026-12-03

### Completed
- Added reusable route guard component [src/components/common/EmptyState.tsx](src/components/common/EmptyState.tsx).
- Applied route-boundary empty-state guards with direct navigation back to Import/Edit:
  - [src/routes/practice/PracticePage.tsx](src/routes/practice/PracticePage.tsx)
  - [src/routes/exam-builder/ExamBuilderPage.tsx](src/routes/exam-builder/ExamBuilderPage.tsx)
  - [src/routes/export/ExportPage.tsx](src/routes/export/ExportPage.tsx)
- Added cross-route continuity metadata in top shell:
  - [src/components/layout/AppLayout.tsx](src/components/layout/AppLayout.tsx)
  - displays dataset and section counts across all route pages
- Added route-state continuity integration test:
  - [src/App.navigation.test.tsx](src/App.navigation.test.tsx)
  - verifies shared dataset continuity when navigating from Practice to Export

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test (20 tests)
- Build passes: npm run build

### Outcome
- Step 5 routing integration now has explicit guardrails for empty-state entry paths.
- Cross-route shared-state continuity is now test-covered at application level.

## Iteration 10 - Step 4/5 Hardening (Persistence + Workflow Coverage)
Date: 2026-12-05

### Completed
- Added persistence adapter module [src/persistence/storage.ts](src/persistence/storage.ts):
  - current-key read path
  - legacy fallback read path
  - one-step migration write from legacy to current key
  - unified persist helper
- Refactored [src/hooks/useExamData.ts](src/hooks/useExamData.ts) to use persistence adapter functions.
- Added persistence adapter tests in [src/persistence/storage.spec.ts](src/persistence/storage.spec.ts):
  - current key load
  - legacy fallback + migration
  - persist operation
  - invalid payload behavior
- Expanded Import/Edit route workflow tests in [src/routes/import-edit/ImportEditPage.test.tsx](src/routes/import-edit/ImportEditPage.test.tsx):
  - dataset replace flow
  - delete-row flow

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test (25 tests)
- Build note:
  - `npm run build` exited with code 130 in this environment.
  - Direct build commands passed:
    - `npx tsc -b`
    - `npx vite build`

### Outcome
- Step 5 continuity work now includes storage migration behavior with test coverage.
- Step 4 route workflow coverage now includes append, replace, and delete paths.

## Update Rule
- This file will be updated on each migration iteration with:
  - What changed
  - Verification status
  - Next target

## Iteration 11 - Step 4/5 Coverage Expansion (Answer-Key Parity + Empty-State Navigation)
Date: 2026-12-05

### Completed
- Added parser parity fixture for plain-text answer-key fallback:
  - [src/tests/fixtures/plain-answer-key.txt](src/tests/fixtures/plain-answer-key.txt)
- Expanded parser regression suite in [src/services/parsers/parsers.spec.ts](src/services/parsers/parsers.spec.ts):
  - verifies answer-letter derivation from trailing `Answer Key:` map when inline answer lines are absent
  - asserts derived `answer_text` parity for both questions
- Expanded app-level route continuity test coverage in [src/App.navigation.test.tsx](src/App.navigation.test.tsx):
  - verifies empty-state guard actions on Practice, Exam Builder, and Export pages
  - confirms each guard action link navigates back to Import/Edit correctly

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test -- --run (27 tests)
- Build passes: npm run build

### Outcome
- Step 4 parser parity now explicitly covers answer-key-only plain-text inputs.
- Step 5 routing coverage now verifies empty-state recovery paths end-to-end across guarded routes.

## Iteration 12 - Step 4 Parser Parity Deepening (Answer-Key Edge Cases)
Date: 2026-12-05

### Completed
- Added additional parser fixtures for Answer Key edge cases:
  - [src/tests/fixtures/plain-answer-key-question-number.txt](src/tests/fixtures/plain-answer-key-question-number.txt)
  - [src/tests/fixtures/plain-answer-key-missing-choice.txt](src/tests/fixtures/plain-answer-key-missing-choice.txt)
- Expanded parser regression coverage in [src/services/parsers/parsers.spec.ts](src/services/parsers/parsers.spec.ts):
  - verifies key-based mapping uses explicit question numbers (for non-sequential print indices)
  - verifies warning path when key points to an answer letter that has no corresponding choice text

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test -- --run (29 tests)
- Build passes: npm run build

### Outcome
- Step 4 parity confidence increased for plain-text Answer Key fallback semantics.
- Warning-path behavior for key/choice mismatches is now fixture-backed and regression-protected.

## Iteration 13 - Step 4 Parser Parity Expansion (Noisy Key Lines + Semicolon Import)
Date: 2026-12-05

### Completed
- Added parser fixtures for additional malformed-but-common inputs:
  - [src/tests/fixtures/plain-answer-key-noisy.txt](src/tests/fixtures/plain-answer-key-noisy.txt)
  - [src/tests/fixtures/import-semicolon-answer-text.csv](src/tests/fixtures/import-semicolon-answer-text.csv)
- Expanded parser regression suite in [src/services/parsers/parsers.spec.ts](src/services/parsers/parsers.spec.ts):
  - verifies key extraction still works when `Answer Key` section includes non-key noise lines
  - verifies semicolon-delimited import parsing and answer-letter derivation from `answer_text` when `answer_letter` is omitted

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test -- --run (31 tests)
- Build passes: npm run build

### Outcome
- Step 4 fixture matrix now better reflects messy real-world plain-text and CSV imports while preserving current parser behavior.
- Import-mode delimiter and derived-answer parity confidence is increased.

## Iteration 14 - Step 5 Route Continuity Expansion (Import Commit Roundtrip)
Date: 2026-12-05

### Completed
- Expanded app-level route continuity suite in [src/App.navigation.test.tsx](src/App.navigation.test.tsx):
  - added end-to-end route test that performs real Import/Edit actions (parse plain text + replace dataset)
  - validates continuity after navigating to Practice and Export
  - validates returning to Import/Edit preserves committed dataset rows

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test -- --run (32 tests)
- Build passes: npm run build

### Outcome
- Step 5 continuity confidence now includes post-import navigation roundtrip behavior.
- Shared dataset persistence is verified through a user-realistic cross-route flow.

## Iteration 15 - Step 5/6 Expansion (Edit Persistence + First Playwright Flow)
Date: 2026-12-06

### Completed
- Expanded app-level continuity coverage in [src/App.navigation.test.tsx](src/App.navigation.test.tsx):
  - added edit-mutation persistence test that updates question text in Import/Edit
  - verifies updated text remains after navigating to Export and back to Import/Edit
- Introduced Playwright e2e baseline for Step 6:
  - [playwright.config.ts](playwright.config.ts)
  - [e2e/parse-commit-export.spec.ts](e2e/parse-commit-export.spec.ts)
  - covers parse -> commit (replace dataset) -> export parity assertions (CSV + JSON output presence)
- Isolated unit and e2e runners to avoid cross-runner conflicts:
  - updated [vitest.config.ts](vitest.config.ts) include/exclude patterns so Vitest only runs `src` tests
  - added Chromium Playwright project in config

### Verification
- Unit/component tests pass: npm run test -- --run (33 tests)
- E2E test passes: npm run test:e2e -- --project=chromium --reporter=line (1 test)
- Lint passes: npm run lint
- Build passes: npm run build

### Outcome
- Step 5 now validates edit-mutation persistence across route navigation.
- Step 6 has its first executable parity flow with Playwright, establishing end-to-end migration hardening.

## Iteration 16 - Restoration Planning And Backlog Setup
Date: 2026-12-06

### Completed
- Produced impact-ordered restoration plan in [docs/restore-plan.md](docs/restore-plan.md) covering P0/P1/P2 phases.
- Created implementation-ready ticket backlog in [docs/issue-backlog.md](docs/issue-backlog.md) with IDs, scope, acceptance criteria, and test plans.
- Aligned ticket ordering to current parity risks: printable contract, validation wiring, export controls, import ergonomics, undo/history, numbering modes, and e2e expansion.

### Verification
- Documentation-only iteration; no runtime behavior changes.

### Outcome
- The project now has a durable, accessible work queue I can execute directly in future turns.

## Iteration 17 - RESTORE-001 Complete (Printable Pipeline + Preview)
Date: 2026-12-06

### Completed
- Added printable export service module [src/services/export/printable.ts](src/services/export/printable.ts):
  - printable exam HTML builder
  - key CSV builder for generated versions
  - configurable metadata/layout options (title/header fields, key mode, answer grid, two-column, compact choices, marks, section headings)
- Wired Exam Builder route to printable service in [src/routes/exam-builder/ExamBuilderPage.tsx](src/routes/exam-builder/ExamBuilderPage.tsx):
  - restored exam header/layout controls
  - restored answer-key mode controls
  - added printable preview iframe backed by generated HTML
  - kept route focused on orchestration while delegating rendering logic to service layer
- Added printable export regression tests in [src/services/export/printable.spec.ts](src/services/export/printable.spec.ts).
- Replaced print stylesheet placeholder with contract-oriented print rules in [src/styles/print.css](src/styles/print.css).
- Marked ticket status to DONE in [docs/issue-backlog.md](docs/issue-backlog.md) for `RESTORE-001`.

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test -- --run (36 tests)
- Build passes: npm run build

### Outcome
- First critical restoration item is complete: printable exam generation and preview contract are now in the migrated app.

## Iteration 18 - RESTORE-001 Scope Clarification (33-Point Parity Checklist)
Date: 2026-12-06

### Completed
- Updated [docs/issue-backlog.md](docs/issue-backlog.md) under `RESTORE-001` with a detailed 33-point printable parity checklist.
- Captured concrete legacy-vs-current deltas as explicit acceptance targets, including:
  - page geometry and footer counters
  - typography/header/table composition
  - answer grid algorithm and chunking behavior
  - two-column flow semantics
  - per-question mark computation
  - key-page/header parity and preview defaults

### Verification
- Documentation-only iteration; no runtime behavior changes.

### Outcome
- `RESTORE-001` now has an implementation-grade contract checklist that can be executed and verified item-by-item.

## Iteration 19 - RESTORE-001 Legacy Print Contract Parity Pass
Date: 2026-12-06

### Completed
- Reworked [src/services/export/printable.ts](src/services/export/printable.ts) to align printable output structure and CSS with legacy contract:
  - restored legacy-style `@page` sizing/margins and footer page counters
  - restored header contract (`.top`, `.inst`, `.ver`, `.tag`) and info table layout (`.info`)
  - restored instruction box/ordered-list semantics (`.box`)
  - restored answer-sheet grid chunking semantics via legacy-equivalent `grid` structure (including `.e` padding cells)
  - restored two-column question flow with CSS columns and section heading behavior gating on shuffle state
  - restored per-question mark computation from total mark and question count in header table
  - restored answer-key page subtitle/tag composition
- Updated [src/routes/exam-builder/ExamBuilderPage.tsx](src/routes/exam-builder/ExamBuilderPage.tsx):
  - passes shuffle state into printable layout options for section-heading parity
  - aligned default instructions with legacy wording
  - aligned preview iframe title to legacy naming
- Updated printable parity tests in [src/services/export/printable.spec.ts](src/services/export/printable.spec.ts).
- Marked `RESTORE-001` as DONE and checked all 33 parity checklist items in [docs/issue-backlog.md](docs/issue-backlog.md).

### Verification
- Lint passes: npm run lint
- Tests pass: npm run test -- --run (36 tests)
- Build passes: npm run build

### Outcome
- RESTORE-001 is now implemented as a legacy-contract parity restoration, not only a basic preview feature.

## Iteration 20 - Printable Two-Column Ordering Adjustment
Date: 2026-12-06

### Completed
- Updated printable two-column question flow in [src/services/export/printable.ts](src/services/export/printable.ts) to row-wise pairing behavior:
  - question order now renders as `1 beside 2`, then `3 beside 4`, etc.
  - replaced CSS columns-based flow with explicit 2-column grid flow for `.qs.two`
  - ensured section headings span both columns in two-column mode

### Verification
- Tests pass: npm run test -- --run (36 tests)
- Build passes: npm run build

### Outcome
- Two-column printable previews now follow the requested side-by-side numbering order.

## Iteration 21 - Section Heading Toggle Fix In Printable Preview
Date: 2026-12-06

### Completed
- Fixed section heading rendering logic in [src/services/export/printable.ts](src/services/export/printable.ts):
  - headings now render whenever `showSectionHeadings` is enabled (no longer suppressed by shuffle state)
- Added regression test in [src/services/export/printable.spec.ts](src/services/export/printable.spec.ts):
  - verifies headings appear when enabled even if `questionOrderShuffled` is true

### Verification
- Tests pass: npm run test -- --run (38 tests)
- Build passes: npm run build

### Outcome
- Section headings toggle is now visibly functional in printable preview output.

## Iteration 22 - Backlog Test Coverage Expansion For Print Preview
Date: 2026-12-06

### Completed
- Expanded `RESTORE-001` test plan in [docs/issue-backlog.md](docs/issue-backlog.md) with concrete follow-up validation tasks:
  - component test for section-heading toggle effect in preview HTML
  - component test for question mark-toggle badge visibility
  - component test for row-wise two-column ordering
  - e2e preview assertions for answer-sheet caption and key-mode behavior
  - e2e preview assertions for heading/mark toggles
- Expanded `RESTORE-010` acceptance criteria in [docs/issue-backlog.md](docs/issue-backlog.md) to require at least one exam-builder preview parity e2e spec.

### Verification
- Documentation-only iteration; no runtime behavior changes.

### Outcome
- The issue tracker now explicitly captures the missing component/e2e coverage for print-preview parity validation.

## Iteration 23 - RESTORE-001 Test Hardening (Component + E2E Preview Parity)
Date: 2026-12-06

### Completed
- Expanded [src/routes/exam-builder/ExamBuilderPage.test.tsx](src/routes/exam-builder/ExamBuilderPage.test.tsx):
  - added preview regression test for section-heading and question-mark toggle effects
  - added preview regression test for answer key mode `none` behavior
- Added Playwright parity flow [e2e/exam-builder-preview.spec.ts](e2e/exam-builder-preview.spec.ts):
  - validates answer-sheet caption rendering
  - validates key page inclusion/exclusion by key mode
  - validates section heading and per-question mark toggle behavior in iframe preview
- Updated RESTORE-001 ticket notes in [docs/issue-backlog.md](docs/issue-backlog.md) with implemented test coverage details.

### Verification
- Lint passes: npm run lint
- Unit/component tests pass: npm run test -- --run (40 tests)
- E2E tests pass: npm run test:e2e -- --project=chromium --reporter=line (2 tests)
- Build passes: npm run build

### Outcome
- RESTORE-001 now has stronger confidence from service, component, and e2e validation layers for print-preview parity behavior.

## Iteration 24 - RESTORE-002 Download And Print Restoration
Date: 2026-12-07

### Completed
- Added shared browser download helper in [src/services/export/download.ts](src/services/export/download.ts):
  - standard Blob/browser download behavior
  - safe filename helper
- Added download utility tests in [src/services/export/download.spec.ts](src/services/export/download.spec.ts).
- Restored Exam Builder actions in [src/routes/exam-builder/ExamBuilderPage.tsx](src/routes/exam-builder/ExamBuilderPage.tsx):
  - download printable HTML
  - download key CSV
  - print preview with fallback notice
- Restored CSV/JSON browser download actions in [src/routes/export/ExportPage.tsx](src/routes/export/ExportPage.tsx).
- Added Export download component test in [src/routes/export/ExportPage.test.tsx](src/routes/export/ExportPage.test.tsx).
- Added Exam Builder action availability test coverage in [src/routes/exam-builder/ExamBuilderPage.test.tsx](src/routes/exam-builder/ExamBuilderPage.test.tsx).
- Marked RESTORE-002 as DONE in [docs/issue-backlog.md](docs/issue-backlog.md).

### Verification
- Lint passes: npm run lint
- Unit/component tests pass: npm run test -- --run (45 tests)
- E2E tests pass: npm run test:e2e -- --project=chromium --reporter=line (2 tests)
- Build passes: npm run build

### Outcome
- RESTORE-002 is complete: print and export download paths now use browser Blob downloads.

## Iteration 25 - Removed Claude Hosting Download Dependency
Date: 2026-12-07

### Completed
- Removed `window.claude` types and Claude download integration from [src/services/export/download.ts](src/services/export/download.ts).
- Replaced Claude-specific test coverage with browser Blob download tests in [src/services/export/download.spec.ts](src/services/export/download.spec.ts).
- Updated restore plan/backlog wording to browser-only download behavior.

### Verification
- Final lint/test/build run completed successfully.

### Outcome
- Download support now depends only on standard browser APIs and is suitable for regular Vite hosting.

## Iteration 26 - Full Exam CSV Download
Date: 2026-12-08

### Completed
- Added `buildFullExamCsv` in [src/services/export/printable.ts](src/services/export/printable.ts).
- Full exam CSV includes version, question number, print index, question text, choices A-F, answer letter/index/text, and section.
- Added `Download full exam CSV` action alongside key CSV and printable HTML actions in [src/routes/exam-builder/ExamBuilderPage.tsx](src/routes/exam-builder/ExamBuilderPage.tsx).
- Added unit coverage in [src/services/export/printable.spec.ts](src/services/export/printable.spec.ts).
- Added component action coverage in [src/routes/exam-builder/ExamBuilderPage.test.tsx](src/routes/exam-builder/ExamBuilderPage.test.tsx).

### Verification
- Unit/component tests pass: 48 tests.
- TypeScript build passes: npx tsc -b.
- Lint passes: npm run lint.

### Outcome
- Generated exam versions can now be downloaded as a complete CSV, separate from the answer-key CSV.

## Iteration 27 - Bottom CSV/JSON Export Panels
Date: 2026-12-08

### Completed
- Added answer-key JSON and full-exam JSON builders in [src/services/export/printable.ts](src/services/export/printable.ts).
- Reordered Exam Builder generated outputs so printable preview appears before export panels.
- Added two bottom export sections in [src/routes/exam-builder/ExamBuilderPage.tsx](src/routes/exam-builder/ExamBuilderPage.tsx):
  - Answer key exports: CSV + JSON, with copy/download actions
  - Full exam exports: CSV + JSON, with copy/download actions
- Expanded printable export tests for JSON and CSV output in [src/services/export/printable.spec.ts](src/services/export/printable.spec.ts).
- Expanded component coverage for all four bottom export outputs in [src/routes/exam-builder/ExamBuilderPage.test.tsx](src/routes/exam-builder/ExamBuilderPage.test.tsx).

### Verification
- Unit/component tests pass: 48 tests.
- TypeScript build passes: npx tsc -b.
- Lint passes: npm run lint.

### Outcome
- Exam Builder now presents generated outputs in far-bottom Answer Key and Full Exam panels with both CSV and JSON formats.

## Iteration 29 - Standalone Tabbed Printable Preview
Date: 2026-12-08

### Completed
- Added standalone printable document builders in [src/services/export/printable.ts](src/services/export/printable.ts):
  - one document per exam version
  - one document per answer key
- Replaced combined printable preview output with Version/Answer Key tabs in [src/routes/exam-builder/ExamBuilderPage.tsx](src/routes/exam-builder/ExamBuilderPage.tsx).
- Printable Download and Print actions now use the active standalone tab.
- Added tab styling in [src/index.css](src/index.css).
- Added standalone HTML builder and tab switching component coverage.

### Verification
- Unit/component tests pass: 50 tests.
- Lint passes: npm run lint.
- Production build passes: npm run build.

### Outcome
- Versions and answer keys are previewed and printed independently, avoiding arbitrary page resets between sections.

## Iteration 30 - Printable Header Score/Total Mark Layout
Date: 2026-12-08

### Completed
- Updated [src/services\export\printable.ts](src/services/export/printable.ts) header table so:
  - `Score` appears on the right side of row 1
  - `Total Mark` appears on the right side of row 2
  - left-side course metadata remains in the corresponding left cells
- Fixed independent left/right table cell classes for header values.
- Added a header layout regression test in [src/services\export\printable.spec.ts](src/services/export/printable.spec.ts).

### Verification
- Unit/component tests pass: 51 tests.
- TypeScript compile passes: npx tsc -b.
- Lint passes: npm run lint.

### Outcome
- Printable exam headers now place Score above Total Mark on the right side.

## Iteration 31 - RESTORE-003 Validation Panel And Issue Summary
Date: 2026-12-08

### Completed
- Wired `validateRows` into [src/routes/import-edit/ImportEditPage.tsx](src/routes/import-edit/ImportEditPage.tsx).
- Added grouped validation summary output in Import/Edit with severity counts:
  - Errors
  - Warnings
  - Notes
- Added row-level issue list sections for each severity group, with empty-state messaging when no issues exist.
- Added workflow regression test coverage in [src/routes/import-edit/ImportEditPage.test.tsx](src/routes/import-edit/ImportEditPage.test.tsx):
  - verifies initial grouped counts/messages
  - verifies counts/messages update after question and answer-letter edits
- Updated ticket states in [docs/issue-backlog.md](docs/issue-backlog.md):
  - `RESTORE-001` set to DONE
  - `RESTORE-003` set to DONE

### Verification
- Full unit/component tests pass: `npm run test -- --run` (52 tests).
- Lint status:
  - `npm run lint` exits with code 130 in this environment.
  - Direct lint on changed TypeScript files passes via `npx eslint src/routes/import-edit/ImportEditPage.tsx src/routes/import-edit/ImportEditPage.test.tsx`.

### Outcome
- Import/Edit now surfaces validation issues in the route UI with grouped severity counts and live updates on edit workflows.

## Iteration 32 - RESTORE-004 Validation Auto-Fix Actions
Date: 2026-12-12

### Completed
- Added pure transforms in [src/services/transform/index.ts](src/services/transform/index.ts):
  - remove later duplicate questions while preserving the first occurrence
  - renumber `printIndex` sequentially from 1
  - close choice gaps while remapping the correct answer and deriving its index/text
- Added corresponding actions to [src/routes/import-edit/ImportEditPage.tsx](src/routes/import-edit/ImportEditPage.tsx), shown only when their matching issue is present, with result notes after each action.
- Renumbering is offered when print indexes are not sequential and resets them from 1.
- Expanded [src/routes/import-edit/ImportEditPage.test.tsx](src/routes/import-edit/ImportEditPage.test.tsx) to verify each action, persisted result, conditional visibility, and disappearance after correction.
- Marked `RESTORE-004` as DONE in [docs/issue-backlog.md](docs/issue-backlog.md).

### Verification
- Full unit/component tests pass: `npm run test -- --run` (53 tests).
- TypeScript build check passes: `npx tsc -b`.
- Lint passes: `npm run lint`.

### Outcome
- Validation findings can now be corrected directly from Import/Edit, with answer semantics preserved when choices are compacted and irrelevant fix buttons kept out of view.

## Iteration 33 - RESTORE-004 Duplicate Choice Cleanup And Visual Diagnostics
Date: 2026-12-12

### Completed
- Extended [src/services/validate/index.ts](src/services/validate/index.ts) to report all choice letters participating in normalized duplicate choices.
- Added `removeDuplicateChoices` in [src/services/transform/index.ts](src/services/transform/index.ts), which keeps the first equivalent choice, compacts the remaining options, and remaps `answer_letter`, `answer_index`, and `answer_text`.
- Added a conditional duplicate-choice fix action to [src/routes/import-edit/ImportEditPage.tsx](src/routes/import-edit/ImportEditPage.tsx).
- Expanded the current dataset table to show `printIndex` and choices A-F.
- Added red error-row styling, yellow warning-row styling and duplicate-choice cell highlighting, and blue highlighting for print indexes requiring renumbering. Missing-answer errors use the red error-row treatment.
- Added validation and transform service coverage plus Import/Edit workflow tests for fix behavior, answer preservation, conditional action visibility, and table highlighting.
- Updated [docs/issue-backlog.md](docs/issue-backlog.md) to mark all current RESTORE-004 criteria complete.

### Verification
- Full unit/component tests pass: `npm run test -- --run` (57 tests across 12 files).
- TypeScript build check passes: `npx tsc -b`.
- Lint passes: `npm run lint`.

### Outcome
- RESTORE-004 now includes duplicate-choice correction and clear row/cell-level validation cues in addition to the original auto-fixes.

## Iteration 34 - RESTORE-006 Import File Picker
Date: 2026-12-12

### Completed
- Added a file picker to [src/routes/import-edit/ImportEditPage.tsx](src/routes/import-edit/ImportEditPage.tsx) for JSON, CSV, TXT, and TSV files.
- Selected file contents load into Raw input; JSON/CSV select Import mode, TXT selects Plain text, and TSV selects Excel exam mode.
- The existing Parse action stages the loaded content through the current parser workflow.
- Added upload workflow coverage in [src/routes/import-edit/ImportEditPage.test.tsx](src/routes/import-edit/ImportEditPage.test.tsx) for TXT, JSON, and CSV inputs, including source-mode selection and successful staging.
- Marked `RESTORE-006` as DONE in [docs/issue-backlog.md](docs/issue-backlog.md).

### Verification
- Full unit/component tests pass: `npm run test -- --run` (58 tests across 12 files).
- TypeScript build check passes: `npx tsc -b`.
- Lint passes: `npm run lint`.

### Outcome
- Users can load common import files directly into the Import/Edit workflow and parse them without manually pasting file contents.

## Iteration 35 - RESTORE-005 Export Controls
Date: 2026-12-12

### Completed
- Added comma, semicolon, and tab delimiter controls to [src/routes/export/ExportPage.tsx](src/routes/export/ExportPage.tsx).
- Added section filtering for both CSV and JSON output.
- Added a default-on UTF-8 BOM toggle that affects downloaded CSV content only, matching the legacy contract; preview and copy remain BOM-free.
- Added `withUtf8Bom` to [src/services/export/index.ts](src/services/export/index.ts) and unit tests for delimiter escaping and BOM behavior in [src/services/export/export.spec.ts](src/services/export/export.spec.ts).
- Expanded [src/routes/export/ExportPage.test.tsx](src/routes/export/ExportPage.test.tsx) to cover control changes, both section-filtered outputs, and downloaded BOM state.
- Marked `RESTORE-005` as DONE in [docs/issue-backlog.md](docs/issue-backlog.md).

### Verification
- Full unit/component tests pass: `npm run test -- --run` (61 tests across 12 files).
- TypeScript build check passes: `npx tsc -b`.
- Lint passes: `npm run lint`.

### Outcome
- The Export page now supports legacy-compatible delimiter, BOM, and section-only exports for CSV and JSON.

## Iteration 36 - RESTORE-007 Undo Mutation History
Date: 2026-12-12

### Completed
- Added a shared mutation history to [src/hooks/useExamData.ts](src/hooks/useExamData.ts), retaining up to 20 prior dataset snapshots.
- Routed replace, append, clear, edit, and delete operations through the same history/persistence path.
- Added `undo`, `canUndo`, and `undoCount` to the shared exam data context value.
- Added an Undo action in [src/routes/import-edit/ImportEditPage.tsx](src/routes/import-edit/ImportEditPage.tsx), disabled when history is empty.
- Added workflow coverage in [src/routes/import-edit/ImportEditPage.test.tsx](src/routes/import-edit/ImportEditPage.test.tsx) verifying undo restores edits, deletions, appends, and replacements in reverse order.
- Marked `RESTORE-007` as DONE in [docs/issue-backlog.md](docs/issue-backlog.md).

### Verification
- Full unit/component tests pass: `npm run test -- --run` (62 tests across 12 files).
- TypeScript build check passes: `npx tsc -b`.
- Lint passes: `npm run lint`.

### Outcome
- Dataset mutations can be undone consistently from Import/Edit, with restored rows persisted across route changes and reloads.

## Iteration 37 - RESTORE-008 printIndex Numbering Modes
Date: 2026-12-12

### Completed
- Added `PrintIndexMode` and `applyPrintIndexMode` in [src/services/transform/index.ts](src/services/transform/index.ts):
  - Keep preserves imported values.
  - Start numbers from the configured value, defaulting to 1.
  - Continue starts after the highest existing index, or at 1 for an empty dataset.
- Added mode selection and conditional start-value input in [src/routes/import-edit/ImportEditPage.tsx](src/routes/import-edit/ImportEditPage.tsx).
- Applied numbered staged rows to preview and both append/replace commit paths.
- Added transform tests for all mode rules and a route workflow test validating preview and persisted indices.
- Marked `RESTORE-008` as DONE in [docs/issue-backlog.md](docs/issue-backlog.md).

### Verification
- Full unit/component tests pass: `npm run test -- --run` (67 tests across 12 files).
- TypeScript build check passes: `npx tsc -b`.
- Lint passes: `npm run lint`.

### Outcome
- Imported rows can retain their numbering, start from a chosen value, or continue after the current dataset when staged changes are committed.

## Iteration 38 - RESTORE-009 Bulk Choice Shuffle
Date: 2026-12-12

### Completed
- Added `shuffleChoiceRows` in [src/services/transform/index.ts](src/services/transform/index.ts), reusing the legacy lock-order rule and answer-aware choice remapping.
- Added a dataset-level Shuffle choices action in [src/routes/import-edit/ImportEditPage.tsx](src/routes/import-edit/ImportEditPage.tsx).
- Locked rows containing answer-sensitive “all/none/both/neither … above” choice text remain unchanged, and the action reports how many rows were skipped.
- Added deterministic transform tests for unlocked answer remapping and locked-row preservation.
- Added an Import/Edit workflow test for unlocked and locked rows.
- Marked `RESTORE-009` as DONE in [docs/issue-backlog.md](docs/issue-backlog.md).

### Verification
- Full unit/component tests pass: `npm run test -- --run` (70 tests across 12 files).
- TypeScript build check passes: `npx tsc -b`.
- Lint passes: `npm run lint`.

### Outcome
- Choice shuffling now works across the dataset without changing locked option order or detaching correct answers from their choices.

## Iteration 39 - RESTORE-010 Playwright Workflow Parity
Date: 2026-12-13

### Completed
- Added [e2e/critical-workflows.spec.ts](e2e/critical-workflows.spec.ts) with Chromium e2e coverage for:
  - completing a practice question and scoring a session
  - empty-state recovery from Practice, Exam Builder, and Export
  - migrating legacy `examconv:v2` data on boot and verifying Export continuity
- Updated [e2e/exam-builder-preview.spec.ts](e2e/exam-builder-preview.spec.ts) to test separate exam/key preview tabs and verify section-heading and per-question mark toggles.
- The suite now contains five critical Chromium e2e tests, meeting RESTORE-010's minimum of four.
- Marked `RESTORE-010` as DONE in [docs/issue-backlog.md](docs/issue-backlog.md).

### Verification
- Chromium e2e tests pass: `npm run test:e2e -- --project=chromium` (5 tests).
- Lint passes: `npm run lint`.

### Outcome
- The browser suite now exercises core study workflows, empty-state recovery, migration boot, and printable preview parity.

## Iteration 40 - Import/Edit Legacy-Parity UI Updates
Date: 2026-12-13

### Completed
- Split Import/Edit into standalone Import, Staged rows, Current dataset, and Validation panels.
- Added source-specific raw-input placeholders, file-picker visibility only in JSON/CSV mode, and hid Keep line breaks in that mode.
- Added the requested Excel exam sample as the Excel-mode placeholder.
- Added a colored stale-parse notice that tracks raw text, source, section, answer-index base, and staged printIndex settings.
- Kept all staged rows available in a bounded scroll area.
- Added a section filter, section/count chips, right-aligned dataset tools, and a table scrollable in both directions.
- Added answer-letter count/percentage chips beside the filtered-versus-total question count.
- Removed the migration-shell sentence from the application header.
- Capped parse-warning, validation-error, warning, and note panels with internal scrolling.
- Tightened top, navigation, and Import/Edit panel spacing.
- Constrained Import/Edit grid items and table wrappers so the wide dataset no longer expands the page beyond the viewport.
- Made `printIndex`, question, choice A-F, answer letter, and section editable; `answer_index` and `answer_text` remain derived and read-only.
- Reduced the Import/Edit table's initial form-control count by rendering editable values as lightweight cell controls and mounting inputs/selects only for the active cell.
- Added focused route coverage for placeholders, conditional controls, stale notices, staged rows, filtering, chips, and field edits.
- Added Chromium regressions asserting no document-level horizontal overflow and no initially mounted cell editors while the dataset table scrolls internally.
- Updated the migration e2e selector for the new accessible question input.

### Verification
- Unit/component tests pass: `npm run test -- --run` (74 tests across 12 files).
- TypeScript build check passes: `npx tsc -b`.
- Lint passes: `npm run lint`.
- Chromium e2e tests pass: `npm run test:e2e -- --project=chromium` (6 tests).

### Outcome
- Import/Edit now follows the requested legacy workflow structure while preserving existing parse, validation, mutation, and export behavior, with less initial editor overhead on large datasets.
