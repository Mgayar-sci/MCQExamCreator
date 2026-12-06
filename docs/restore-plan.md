# Feature Restoration Plan (Ordered by Impact)

This plan restores legacy behavior lost during migration, ordered by learner/teacher impact and workflow risk.

## Priority 0 (Critical Workflow Recovery)

### 1) Printable Exam Builder Contract Recovery
- Restore printable HTML generation and preview.
- Restore print action and graceful fallback when in-app print is blocked.
- Restore downloadable printable HTML and key CSV behavior.
- Restore exam header and layout options (title/course/code/department/duration/total mark/instructions, key mode, two-column, compact choices, marks-per-question, section headings).
- Extract and align print contract styles into print stylesheet.

Acceptance criteria:
- User can generate multi-version exam printable HTML from current dataset.
- User can preview printable output before download.
- User can print or receives fallback guidance.
- Printable output structure and key placement match legacy contract.

### 2) Validation Panel + Auto-Fix Actions
- Wire validation service to route UI.
- Restore issue list categories (errors/warnings/notes).
- Restore auto-fix actions (remove duplicate questions, renumber printIndex, close choice gaps).

Acceptance criteria:
- Validation panel visible on dataset page.
- Actions mutate dataset exactly as legacy semantics describe.
- All actions are covered by component tests.

### 3) Export Controls and Download Path
- Restore CSV delimiter selector.
- Restore UTF-8 BOM toggle for CSV export compatibility.
- Restore section-only export behavior.
- Restore direct download integration with graceful fallback to copy.

Acceptance criteria:
- Export page can produce comma/semicolon/tab outputs.
- BOM prepends correctly for CSV when enabled.
- Section-filtered output matches visible scope.
- Download fallback messaging is user-friendly and deterministic.

## Priority 1 (High-Value Authoring Productivity)

### 4) Import Mode Enhancements
- Restore JSON/CSV file input picker.
- Restore stale-parse warning when raw input changed after parse.
- Restore sample-load helper.

Acceptance criteria:
- Import file picker supports JSON/CSV/TXT payloads.
- User sees stale parse warning when relevant.
- Sample load enables quick sanity checks.

### 5) Dataset Mutation Safety and Efficiency
- Restore undo history for dataset mutations.
- Restore row move controls and section-filter-aware behavior.
- Restore bulk shuffle choices action.

Acceptance criteria:
- Undo restores previous dataset state up to history limit.
- Row moves preserve data integrity and ordering expectations.
- Shuffle action keeps locked choice-order questions stable.

### 6) Numbering Modes
- Restore printIndex modes: keep/start/continue.

Acceptance criteria:
- Parsed commit supports all three numbering modes.
- Numbering behavior is parity-tested with fixtures/component tests.

## Priority 2 (Usability and Polish)

### 7) Theme and Presentation Parity
- Restore explicit theme handling behavior expected by legacy app.
- Harmonize palette/typography to avoid regression in readability.

### 8) End-to-End Parity Expansion
- Add Playwright flows for:
  - practice lifecycle
  - exam-builder version generation and key export
  - empty-state guards
  - legacy key migration boot
  - printable workflow smoke path

## Delivery Strategy
1. Implement Priority 0 in order: Printable contract -> Validation panel -> Export controls/download.
2. Ship each item behind tests before moving on.
3. Run regression checks (lint, unit, component, e2e, build) every iteration.
4. Keep behavior parity notes and deltas in progress log.
