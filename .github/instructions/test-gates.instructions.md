---
applyTo: "src/**/*.test.*,src/**/*.spec.*"
description: "Use when creating or editing tests; enforce migration-era quality gates for parser, export, and workflow parity."
---

# Migration Test Gates

## Scope
Apply these rules to all test files in src.

## Coverage Priorities
- Prioritize parser and export correctness before UI polish.
- Ensure tests protect behavior that is currently defined by [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html).
- Add tests for data migration and compatibility with legacy localStorage keys.

## Required Test Areas
1. Parser regression paths:
   Excel-style delimited, plain text, NotebookLM, and JSON/CSV import.
2. Derived answer correctness:
   answer_letter, answer_index, answer_text consistency.
3. Export correctness:
   CSV and JSON output shape, key export semantics for generated exams.
4. Workflow integrity:
   Parse -> stage -> commit -> edit -> validate -> export.

## Authoring Rules
- Keep tests deterministic and fixture-driven where possible.
- Prefer behavior-level assertions over implementation details.
- Include edge cases for empty values, malformed rows, mixed-language input, and optional choice columns.

## Quality Gates
- Any parser/export behavior change must update or add parity tests in the same change.
- Do not merge changes that reduce confidence in legacy parity without explicit sign-off.

## References
- Migration scope and verification expectations: [prompt.md](prompt.md)
- Legacy behavior baseline: [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html)
