## Plan: Migrate HTML Tool To Vite React

Migrate the single-file React+Babel HTML app into a professional TypeScript Vite React project with modular components, explicit routing, and full feature parity. The strategy is to extract and lock business logic first (especially parsers/export), then rebuild UI by feature with strong automated tests, while preserving compatibility with existing localStorage data (`examconv:v2`, `examconv:eb`).

**Steps**
1. Phase 1 - Bootstrap and foundation (*blocks all later phases*):
   Create a new Vite React TypeScript app structure, set up React Router, establish shared types/constants, and define route shell pages for Import/Edit, Practice, Exam Builder, and Export.
2. Add tooling baseline (*parallel within phase*):
   Configure ESLint + Prettier, Vitest + Testing Library, Playwright, and a consistent `src` alias strategy for imports.
3. Phase 2 - Extract domain logic from monolith (*depends on 1*):
   Move all pure business logic into service modules: parsers (`parseTSV`, `convert`, `importData`, `parsePlain`, `parseNotebook`), transforms (`derive`, `mkRow`, `remap`, `balanceQs`), validation (`validate`), export (`toCSV`, `toJSON`, printable HTML builder).
4. Add deterministic regression fixtures for parser parity (*depends on 3; parallel test authoring possible*):
   Build fixtures from representative input formats (Excel-style TSV, plain text, NotebookLM, JSON/CSV imports), and assert output equivalence against expected normalized rows and warnings.
5. Phase 3 - State architecture and persistence (*depends on 3*):
   Implement composable hooks: dataset/history mutation, staged parse workflow, validation/statistics derivation, export state, and exam-builder state. Add a compatibility adapter that reads legacy keys and migrates to the new persisted shape.
6. Phase 4 - UI decomposition and page implementation (*depends on 1,3,5*):
   Split monolithic UI into feature components:
   Import/Edit page (source modes, parse preview, data table editing), Practice page, Exam Builder page (generation + preview), Export page (CSV/JSON outputs). Keep user-visible behavior equivalent.
7. Introduce shared reusable UI primitives (*parallel with late 6*):
   Build reusable table/input/button/chip/message primitives and centralize theme variables. Preserve current light/dark behavior while moving styles into modular CSS.
8. Phase 5 - Router integration and navigation UX (*depends on 6*):
   Wire top-level layout, route guards for empty-state flows (e.g., Practice with no valid questions), and cross-page state continuity.
9. Phase 6 - End-to-end parity hardening (*depends on 6,8*):
   Validate all critical workflows: parse -> commit -> edit -> validate -> export; practice flow; exam generation (multi-version, balancing, key export, print preview); fallback behavior when `window.claude` download API is unavailable.
10. Final cutover and packaging (*depends on 9*):
   Remove old monolithic runtime assumptions, document scripts and architecture, and produce migration notes for legacy users.

**Relevant files**
- `d:/My Documents/Projects/MCQExamCreator/Exam → CSV _ JSON Converter (5).html` - source of all existing behavior to preserve during extraction.
- `d:/My Documents/Projects/MCQExamCreator/src/main.tsx` - Vite entry and router bootstrap.
- `d:/My Documents/Projects/MCQExamCreator/src/App.tsx` - app shell and top-level layout.
- `d:/My Documents/Projects/MCQExamCreator/src/routes/import-edit/ImportEditPage.tsx` - parse, stage, combine, edit flow.
- `d:/My Documents/Projects/MCQExamCreator/src/routes/practice/PracticePage.tsx` - practice mode flow.
- `d:/My Documents/Projects/MCQExamCreator/src/routes/exam-builder/ExamBuilderPage.tsx` - printable exam generation UI.
- `d:/My Documents/Projects/MCQExamCreator/src/routes/export/ExportPage.tsx` - CSV/JSON export surface.
- `d:/My Documents/Projects/MCQExamCreator/src/services/parsers.ts` - all import/parse logic.
- `d:/My Documents/Projects/MCQExamCreator/src/services/transform.ts` - derive/remap/balance helpers.
- `d:/My Documents/Projects/MCQExamCreator/src/services/validate.ts` - validation and issue model.
- `d:/My Documents/Projects/MCQExamCreator/src/services/export.ts` - CSV/JSON/print HTML generators.
- `d:/My Documents/Projects/MCQExamCreator/src/hooks/useExamData.ts` - data + history + mutation orchestration.
- `d:/My Documents/Projects/MCQExamCreator/src/hooks/useImportStage.ts` - raw input + parse staging orchestration.
- `d:/My Documents/Projects/MCQExamCreator/src/hooks/useExamBuilder.ts` - exam generation and config persistence.
- `d:/My Documents/Projects/MCQExamCreator/src/persistence/storage.ts` - legacy key compatibility + migration.
- `d:/My Documents/Projects/MCQExamCreator/src/styles/variables.css` - theme tokens.
- `d:/My Documents/Projects/MCQExamCreator/src/styles/print.css` - print-specific styles extracted from current template.
- `d:/My Documents/Projects/MCQExamCreator/src/tests/fixtures/*` - parser and workflow fixture inputs/outputs.

**Verification**
1. Run unit tests for parser, transform, validation, and export services with representative fixtures for each input mode.
2. Run component tests for parse staging, editable table behavior, practice transitions, and exam-builder controls.
3. Run Playwright end-to-end flows:
   Parse sample input and commit rows; edit and undo; export CSV/JSON.
4. Run Playwright exam flow:
   Generate versioned exams, verify answer-letter distribution behavior, preview printable HTML, and key CSV generation.
5. Verify localStorage migration by seeding legacy keys and confirming app boots with equivalent data/config.
6. Manually compare output parity from legacy file vs Vite app for at least 3 mixed-language datasets and 1 NotebookLM-format dataset.

**Decisions**
- Stack: TypeScript + Vite + React Router.
- Styling: Plain CSS modules with shared global CSS tokens.
- Routes now: separate pages for Import/Edit, Practice, Exam Builder, Export.
- Scope: feature parity first; no net-new product features in this migration.
- Compatibility: preserve and migrate data from `examconv:v2` and `examconv:eb`.
- Testing: include broad setup (unit, component, and e2e scaffolding) in initial migration.

**Further Considerations**
1. Migration format choice:
   Recommendation: migrate in-place to `examconv:v3` while keeping one-time read support for old keys to reduce user disruption.
2. Parser confidence gate:
   Recommendation: require green parser regression suite before replacing the UI workflows that depend on those parsers.
3. Print fidelity standard:
   Recommendation: treat generated printable HTML as contract output and keep print CSS snapshots to catch layout regressions.
