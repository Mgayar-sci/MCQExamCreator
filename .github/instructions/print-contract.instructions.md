---
applyTo: "src/services/export/**,src/styles/print.css"
description: "Use when editing printable exam/export output; preserve print layout contract and key export behavior."
---

# Print And Export Contract

## Scope
Apply these rules to printable HTML generation and print styling.

## Required Behavior
- Treat printable exam HTML output as contract behavior.
- Preserve exam header structure, question rendering, answer grid behavior, and answer-key generation semantics.
- Keep graceful fallback behavior when direct download integration is unavailable.

## Layout Rules
- Avoid regressions in page breaks, table alignment, margins, and two-column question flow.
- Preserve answer-table readability for common print/PDF paths.
- Keep print CSS changes minimal and targeted; avoid unrelated style rewrites.

## Export Rules
- Keep CSV/JSON key export semantics stable for generated exams.
- Preserve version numbering and answer-letter mapping in key exports.
- Maintain compatibility with downstream workflows expecting current field names and order.

## Test Requirements
- For export logic changes, add or update unit tests for output shape and critical fields.
- For print changes, verify printable HTML with at least one realistic multi-page dataset.
- Confirm no regression for:
1. Answer grid rendering
2. Key page generation mode behavior
3. Print preview pagination

## Verification Checklist
1. Run export-related unit tests.
2. Validate print preview output for a representative dataset.
3. Confirm generated key outputs remain backward compatible.

## References
- Migration plan and checkpoints: [prompt.md](prompt.md)
- Legacy printable/export behavior: [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html)
