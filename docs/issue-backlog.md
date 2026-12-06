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
- Status: OPEN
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
- Test plan:
  - Unit tests for printable output builder.
  - Component test for preview rendering state.

### RESTORE-002
- Title: Restore download and print actions with graceful fallback
- Priority: P0
- Status: OPEN
- Scope: Reintroduce download actions and user-facing fallback messages when integration is unavailable.
- Legacy reference: window.claude download integration and print fallback.
- Target files:
  - src/routes/exam-builder/ExamBuilderPage.tsx
  - src/routes/export/ExportPage.tsx
  - src/services/export (helpers)
- Acceptance criteria:
  - Download buttons enabled when integration available.
  - Fallback copy/notice shown when unavailable.
- Test plan:
  - Component tests with mocked availability states.

### RESTORE-003
- Title: Wire validation panel and issue summary in Import/Edit
- Priority: P0
- Status: OPEN
- Scope: Surface validateRows output in route UI with grouped issue severity counts.
- Legacy reference: Validation card and issue list.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
  - src/services/validate/index.ts
- Acceptance criteria:
  - Errors/warnings/notes visible and update with edits.
- Test plan:
  - Component tests for issue rendering across scenarios.

### RESTORE-004
- Title: Restore validation auto-fix actions
- Priority: P0
- Status: OPEN
- Scope: Add actions to remove duplicate questions, renumber printIndex, and close choice gaps.
- Legacy reference: Validation action buttons.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
  - src/services/transform/index.ts
- Acceptance criteria:
  - Actions produce deterministic corrections and notes.
- Test plan:
  - Component tests for each action result.

### RESTORE-005
- Title: Restore export delimiter/BOM/section controls
- Priority: P0
- Status: OPEN
- Scope: Add delimiter selector, BOM toggle, and section-only export path.
- Legacy reference: Export controls in main card.
- Target files:
  - src/routes/export/ExportPage.tsx
  - src/services/export/index.ts
- Acceptance criteria:
  - Export output changes correctly based on controls.
- Test plan:
  - Unit tests for delimiter/BOM output.
  - Component tests for UI controls and resulting textareas.

### RESTORE-006
- Title: Restore import file picker and parse-from-file flow
- Priority: P1
- Status: OPEN
- Scope: Add file input for JSON/CSV/TXT and parse path in Import/Edit.
- Legacy reference: Import source file input.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
- Acceptance criteria:
  - User can load file content directly and parse successfully.
- Test plan:
  - Component test with file upload simulation.

### RESTORE-007
- Title: Restore undo mutation history
- Priority: P1
- Status: OPEN
- Scope: Add mutation history and undo action support.
- Legacy reference: Undo stack and button.
- Target files:
  - src/hooks/useExamData.ts
  - src/context/ExamDataContext.tsx
  - src/routes/import-edit/ImportEditPage.tsx
- Acceptance criteria:
  - Undo restores prior state across edit/delete/replace/append operations.
- Test plan:
  - Hook tests or component workflow tests for undo chain.

### RESTORE-008
- Title: Restore printIndex numbering modes keep/start/continue
- Priority: P1
- Status: OPEN
- Scope: Add numbering mode controls and renumbering behavior on commit.
- Legacy reference: printIndex mode controls.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
- Acceptance criteria:
  - Keep/start/continue modes match expected output.
- Test plan:
  - Component tests for all three modes.

### RESTORE-009
- Title: Restore bulk shuffle choices action
- Priority: P1
- Status: OPEN
- Scope: Add dataset-level choice shuffle with lock-order safeguards.
- Legacy reference: Shuffle choices control in combined data area.
- Target files:
  - src/routes/import-edit/ImportEditPage.tsx
  - src/services/transform/index.ts
- Acceptance criteria:
  - Shuffle updates choices and derived answers correctly.
- Test plan:
  - Component test with locked and unlocked samples.

### RESTORE-010
- Title: Expand Playwright parity suite
- Priority: P2
- Status: OPEN
- Scope: Add e2e flows for practice, exam-builder generation, empty-state guards, and migration boot.
- Legacy reference: End-to-end user workflows.
- Target files:
  - e2e/*.spec.ts
- Acceptance criteria:
  - At least 4 critical workflow e2e specs pass in Chromium.
- Test plan:
  - npm run test:e2e -- --project=chromium
