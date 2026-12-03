# Project Guidelines

## Project Status
- This workspace is currently a single-file React app and is being migrated to a Vite React TypeScript project.
- Treat [prompt.md](prompt.md) as the migration source of truth for scope, sequencing, and verification.

## Architecture
- Current implementation source of truth: [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html).
- Preserve behavior while migrating, especially parser logic, exam generation, validation, and export behavior.
- During migration, keep boundaries clear:
1. Parsing and transformation logic in services.
2. State orchestration in hooks.
3. Route pages for Import/Edit, Practice, Exam Builder, and Export.

## Build and Test
- No package scripts exist yet in this workspace state.
- After Vite scaffolding is added, use project scripts for install, dev, test, and build.
- For any parser or export change, prioritize regression checks against legacy behavior before UI refactors.

## Conventions
- Preserve compatibility with existing saved data keys: examconv:v2 and examconv:eb.
- Keep answer-letter and choice semantics stable (A-F mapping and derived answer fields).
- Do not silently change parsing heuristics for plain text, NotebookLM, or delimited imports without parity tests.
- Treat printable exam HTML output as contract behavior; avoid layout regressions.
- The download integration may not be available in all environments; keep graceful fallback behavior.

## References
- Migration plan: [prompt.md](prompt.md)
- Legacy implementation: [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html)
