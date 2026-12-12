# Restoration Issue Backlog

Use this file as the single source of truth for implementation tickets. I can pick any item from here directly.

Status legend:
- OPEN
- IN_PROGRESS
- BLOCKED
- DONE

Priority legend:
- P0 (critical)
- P1 (high)
- P2 (medium)

## Ticket Template

- ID: RESTORE-XXX
- Title:
- Priority: P0 | P1 | P2
- Status: OPEN | IN_PROGRESS | BLOCKED | DONE
- Scope:
- Legacy reference:
- Target files:
- Acceptance criteria:
- Test plan:
- Notes:

---

## Open Tickets

### RESTORE-001
- Title: Restore printable exam HTML pipeline and preview
- Priority: P0
- Status: DONE
- Scope: Reintroduce printable HTML generation, preview iframe/surface, and print contract parity hooks.
- Legacy reference: Printable exam and key generation in legacy exam builder.
- Target files:
  - src/routes/exam-builder/ExamBuilderPage.tsx
  - src/services/export (or new printable service module)
  - src/styles/print.css
- Acceptance criteria:
  - User can generate printable output for 1+ versions.
  - Preview is available before export.
  - Output contains exam and answer key sections according to selected mode.
- Parity checklist (33 points):
  - [x] 1. Restore @page contract with A4 sizing and legacy margins.
  - [x] 2. Restore footer page counter format and style.
  - [x] 3. Restore legacy body font stack (serif + Arabic fallback), not generic sans.
  - [x] 4. Restore legacy body print padding behavior.
  - [x] 5. Restore `.pg` page-break behavior and last-page override.
  - [x] 6. Restore top header block structure (`.top`) and double-bottom border style.
  - [x] 7. Restore institution line casing, letter spacing, and placement (`.inst`).
  - [x] 8. Restore title sizing/placement (`h1`) in header contract.
  - [x] 9. Restore version badge style/position (`.ver`).
  - [x] 10. Restore optional header tag/subtitle badge (`.tag`) behavior.
  - [x] 11. Restore fixed info table structure (`.info`) with four-column row contract.
  - [x] 12. Restore info table header styles (uppercase, spacing, background).
  - [x] 13. Restore score cell row and total-mark row composition.
  - [x] 14. Restore student name/id row dimensions (`.w` row behavior).
  - [x] 15. Restore instructions box (`.box`) rendering and heading style.
  - [x] 16. Restore ordered-list instructions output (not plain text block).
  - [x] 17. Restore answer-sheet section caption text semantics.
  - [x] 18. Restore grid chunking by `per` questions (`gridHTML` batching behavior).
  - [x] 19. Restore question-number header row in each answer grid chunk.
  - [x] 20. Restore answer row fill behavior (blank for exam pages, letters for key pages).
  - [x] 21. Restore empty-cell padding strategy with `.e` cells for incomplete rows.
  - [x] 22. Restore answer-grid table class structure and cell sizing.
  - [x] 23. Restore two-column question flow using CSS columns (not grid cards).
  - [x] 24. Restore column-gap and column-rule contract for two-column mode.
  - [x] 25. Restore section heading gating: show only when headings enabled and question shuffle is off.
  - [x] 26. Restore section heading element/styling contract (`h2` with column-span behavior).
  - [x] 27. Restore question block visual style (no card-border redesign).
  - [x] 28. Restore question/choice whitespace behavior (`white-space: pre-wrap`).
  - [x] 29. Restore compact-choice rendering threshold and inline span layout.
  - [x] 30. Restore non-compact choice indentation and spacing contract.
  - [x] 31. Restore per-question mark computation from total mark / question count.
  - [x] 32. Restore key-page header composition with `Answer key` subtitle/tag semantics.
  - [x] 33. Restore preview iframe defaults (title, height, border/radius/background) to legacy-equivalent behavior.
- Test plan:
  - Unit tests for printable output builder.
  - Component test for preview rendering state.
  - Component test: toggling `Section headings` updates preview HTML heading output.
  - Component test: toggling `Show mark per question` updates question-level mark badge visibility.
  - Component test: two-column mode keeps row-wise pair ordering (`1` beside `2`).
  - E2E test: exam-builder preview includes answer-sheet caption and key-page behavior by selected key mode.
  - E2E test: exam-builder preview reflects section-heading and mark toggles before and after generation.
- Notes:
  - Implemented via `src/services/export/printable.ts` and wired preview in `src/routes/exam-builder/ExamBuilderPage.tsx`.
  - Reworked printable HTML/CSS and markup structure to align with legacy `buildHTML`/`gridHTML` contract.
  - Added shuffle-aware section-heading gating and legacy per-question mark computation semantics.
  - Added component-level preview parity tests in `src/routes/exam-builder/ExamBuilderPage.test.tsx` for:
    - section heading toggle behavior
    - per-question mark toggle behavior
    - key mode preview behavior
  - Added Playwright preview parity spec in `e2e/exam-builder-preview.spec.ts` covering:
    - answer-sheet caption
    - key-mode inclusion/exclusion
    - heading and mark toggle effects
  - Verified with lint, tests, and build.
  - Standalone tabbed preview now provides separate Version and Answer Key documents.

### RESTORE-002
- Title: Restore download and print actions with graceful fallback
- Priority: P0
- Status: DONE
- Scope: Restore browser download actions and print fallback behavior.
- Legacy reference: Printable exam and export download actions and print fallback behavior.
- Target files:
  - src/routes/exam-builder/ExamBuilderPage.tsx
  - src/routes/export/ExportPage.tsx
  - src/services/export/download.ts
- Acceptance criteria:
  - [x] Download buttons enabled and functional after exam/data generation.
  - [x] Printable HTML/key CSV/full exam CSV browser download actions available.
  - [x] CSV/JSON export browser download actions available.
  - [x] Print action invokes iframe print with blocked-print fallback notice.
- Test plan:
  - [x] Utility tests for browser download and filename sanitization.
  - [x] ExamBuilder component test for Download/Print action availability.
  - [x] Export component test for CSV/JSON download status.
  - [x] Existing Playwright suite remains passing.
- Notes:
  - Added shared `downloadTextFile` helper in `src/services/export/download.ts`.
  - Added printable HTML/key CSV download and Print actions to Exam Builder.
  - Added CSV/JSON download actions to Export page.
  - Verified with lint, 45 unit/component tests, 2 Playwright tests, and production build.

### RESTORE-003
- Title: Wire validation panel and issue summary in Import/Edit
- Priority: P0
- Status: DONE
- Scope: Surface validateRows output in route UI with grouped issue severity counts.
- Legacy reference: Validation card and issue list.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
  - src/services/validate/index.ts
- Acceptance criteria:
  - [x] Errors/warnings/notes visible and update with edits.
- Test plan:
  - [x] Component tests for issue rendering across scenarios.
- Notes:
  - Added grouped validation summary panel (Errors, Warnings, Notes) in Import/Edit.
  - Added issue list rendering by severity, including row-level messages from `validateRows`.
  - Added component coverage for live updates after question and answer-letter edits.

### RESTORE-004
- Title: Restore validation auto-fix actions
- Priority: P0
- Status: DONE
- Scope: Add validation auto-fixes and issue highlighting to Import/Edit.
- Legacy reference: Validation action buttons.
- Validation buttons should appear only when the problem is found not always.
- Fix duplicate choices issue as well.
- Colorize the question row red or yellow based on warning or error
- Show printIndex in the questions table and colorize it to blue if it needs to be renumbered.
- Show all choices in the row per question so we can see if there is a duplication in choices, colorize duplicate choices in yellow.
- Missing answer rows should be red background.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
  - src/services/transform/index.ts
- Acceptance criteria:
  - [x] Actions produce deterministic corrections and notes.
  - [x] Validation buttons appear only when their corresponding problem is found.
  - [x] Duplicate-choice issues can be fixed while preserving the answer.
  - [x] Rows with errors are highlighted red and rows with warnings are highlighted yellow.
  - [x] `printIndex` is shown and highlighted blue when it needs renumbering.
  - [x] All choices are visible; duplicate choice cells are highlighted yellow.
  - [x] Missing-answer rows receive a red background.
- Test plan:
  - [x] Component tests for each action result.
  - [x] Component tests verify actions are hidden when not applicable and disappear after fixes.
  - [x] Component tests cover row severity, duplicate choice cells, visible choices, and printIndex highlighting.
  - [x] Transform tests verify duplicate-choice removal and answer-field remapping.
- Notes:
  - Added deterministic transforms to remove later duplicate questions, remove duplicate choices, renumber `printIndex` from 1, and compact choice gaps.
  - Choice compaction preserves the correct answer by remapping `answer_letter` and deriving `answer_index`/`answer_text`.
  - Added Import/Edit actions that appear only when there is a matching issue and report a result note after each action.
  - Renumbering appears when print indexes are not sequential and starts numbering at 1.
  - Dataset rows show all six choices, row-level severity colors, duplicate-choice cell highlights, and blue print indexes that need renumbering.
  - Component and service coverage verifies all auto-fixes, persisted outcomes, answer remapping, and conditional visibility.

### RESTORE-005
- Title: Restore export delimiter/BOM/section controls
- Priority: P0
- Status: DONE
- Scope: Add delimiter selector, BOM toggle, and section-only export path.
- Legacy reference: Export controls in main card.
- Target files:
  - src/routes/export/ExportPage.tsx
  - src/services/export/index.ts
- Acceptance criteria:
  - [x] CSV output updates for comma, semicolon, and tab delimiters.
  - [x] Section filtering applies to both CSV and JSON output.
  - [x] UTF-8 BOM can be toggled for downloaded CSV files.
- Test plan:
  - [x] Unit tests for delimiter/BOM output.
  - [x] Component tests for UI controls, section-filtered textareas, and downloaded content.
- Notes:
  - Default delimiter is comma and BOM is enabled by default to match the legacy export behavior.
  - BOM is added to CSV downloads only; CSV preview and copy remain BOM-free.

### RESTORE-006
- Title: Restore import file picker and parse-from-file flow
- Priority: P1
- Status: DONE
- Scope: Add file input for JSON/CSV/TXT and parse path in Import/Edit.
- Legacy reference: Import source file input.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
- Acceptance criteria:
  - [x] User can load JSON, CSV, TXT, and TSV file content directly and parse successfully.
- Test plan:
  - [x] Component test with file upload simulation for TXT, JSON, and CSV inputs.
- Notes:
  - File selection loads the contents into Raw input and selects a matching source mode based on the extension.
  - Existing Parse action stages the loaded contents; parsing remains delegated to the parser service.

### RESTORE-007
- Title: Restore undo mutation history
- Priority: P1
- Status: DONE
- Scope: Add mutation history and undo action support.
- Legacy reference: Undo stack and button.
- Target files:
  - src/hooks/useExamData.ts
  - src/context/ExamDataContext.tsx
  - src/routes/import-edit/ImportEditPage.tsx
- Acceptance criteria:
  - [x] Undo restores prior state across edit/delete/replace/append operations.
- Test plan:
  - [x] Component workflow test covers the undo chain for edit/delete/append/replace.
- Notes:
  - Added a shared history stack in `useExamData`, capped at 20 prior dataset snapshots.
  - Undo restores and persists the previous dataset state; availability and history count are exposed through shared context.
  - Added an Undo button to Import/Edit that is disabled when no mutations are available to undo.

### RESTORE-008
- Title: Restore printIndex numbering modes keep/start/continue
- Priority: P1
- Status: DONE
- Scope: Add numbering mode controls and renumbering behavior on commit.
- Legacy reference: printIndex mode controls.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
- Acceptance criteria:
  - [x] Keep/start/continue modes match expected output in staged preview and committed rows.
- Test plan:
  - [x] Component tests for all three modes.
- Notes:
  - Keep preserves imported values; Start applies the configured first value (default 1); Continue starts after the highest existing `printIndex` (or 1 when empty).
  - The selected numbering is applied to staged rows before preview, append, or replace.

### RESTORE-009
- Title: Restore bulk shuffle choices action
- Priority: P1
- Status: DONE
- Scope: Add dataset-level choice shuffle with lock-order safeguards.
- Legacy reference: Shuffle choices control in combined data area.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
  - src/services/transform/index.ts
- Acceptance criteria:
  - [x] Dataset-level shuffle updates choices and derived answers correctly.
  - [x] Locked answer-sensitive choice orders are left unchanged and reported.
- Test plan:
  - [x] Service and component tests cover deterministic unlocked shuffling and locked-row preservation.
- Notes:
  - Uses the legacy lock rule for “all/none/both/neither … above” choice text.
  - Unlocked rows shuffle non-empty choices and remap `answer_letter`, `answer_index`, and `answer_text`.
  - Import/Edit reports how many locked rows were left unchanged.

### RESTORE-010
- Title: Expand Playwright parity suite
- Priority: P2
- Status: DONE
- Scope: Add e2e flows for practice, exam-builder generation, empty-state guards, and migration boot.
- Legacy reference: End-to-end user workflows.
- Target files:
  - e2e/*.spec.ts
- Acceptance criteria:
  - [x] At least 4 critical workflow e2e specs pass in Chromium.
  - [x] Includes an exam-builder preview parity spec covering heading and mark toggles.
- Test plan:
  - [x] `npm run test:e2e -- --project=chromium` (5 tests pass).
- Notes:
  - Added Playwright coverage for a complete practice session, empty-state recovery across guarded routes, and legacy storage migration to current storage with export continuity.
  - Updated the exam-builder preview parity test for separate Version/Answer Key tabs and assertions for per-question mark badges.
