---
applyTo: "src/services/parsers/**"
description: "Use when editing parser logic; enforce behavior parity with legacy parser outputs and fixture-backed changes."
---

# Parser Parity Guardrails

## Scope
Apply these rules to all parser-related changes under src/services/parsers.

## Required Behavior
- Preserve legacy parsing behavior defined by [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html) unless an explicit requirement says otherwise.
- Keep compatibility for the existing import sources: Excel-style delimited input, plain text, NotebookLM, and JSON/CSV imports.
- Preserve answer-letter semantics (A-F), derived answer fields, and section handling.

## Change Rules
- Do not silently change parsing heuristics, regex behavior, whitespace normalization, or fallback precedence.
- Keep Unicode and mixed-language handling stable, including Arabic text paths currently supported by the legacy implementation.
- If a behavior must change, document the reason in the PR/task and update fixtures in the same change.

## Test Requirements
- Every parser logic change must include or update regression fixtures.
- Add at least one positive and one edge-case fixture for the modified path.
- Validate that outputs still match legacy expectations for:
1. Parsed rows
2. Warnings
3. Derived answer_letter, answer_index, and answer_text

## Verification Checklist
1. Run parser unit tests and confirm they pass.
2. Compare modified-path outputs against legacy expectations from [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html).
3. Confirm no unintended differences in warning messages or row counts.

## References
- Migration source of truth: [prompt.md](prompt.md)
- Legacy implementation contract: [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html)
