---
applyTo: "src/routes/**"
description: "Use when creating or editing route pages; enforce page-boundary responsibilities and cross-route state continuity during migration."
---

# Routing And Page Boundary Guardrails

## Scope
Apply these rules to all route-level page modules under src/routes.

## Required Boundaries
- Keep route pages focused on composition and workflow orchestration.
- Keep parsing, transformation, validation, and export logic in services.
- Keep reusable state orchestration in hooks.
- Keep presentational/reusable UI in components.

## Page Responsibilities
- Import/Edit page:
  Own source selection, parse staging, preview, commit/replace, and table editing workflow composition.
- Practice page:
  Own practice session flow and transitions, while using shared data/state hooks.
- Exam Builder page:
  Own exam-configuration workflow and preview wiring, while delegating generation logic to services/hooks.
- Export page:
  Own export UX and options wiring, while delegating serialization and file-generation logic.

## Routing Rules
- Preserve data continuity across routes; navigation must not silently reset dataset state.
- Keep route transitions predictable for empty-state paths, including:
1. Practice with no valid questions
2. Exam Builder with no eligible questions
3. Export with empty dataset
- Avoid route-level duplication of shared logic already available in hooks/services.

## Migration Constraints
- Preserve behavior parity with the legacy flow defined by [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html).
- Do not introduce net-new product behavior in route pages unless explicitly requested.
- Keep localStorage compatibility expectations aligned with migration decisions in [prompt.md](prompt.md).

## Verification Checklist
1. Confirm each route page only orchestrates, not reimplements business logic.
2. Confirm navigation between Import/Edit, Practice, Exam Builder, and Export keeps expected shared state.
3. Confirm empty-state guards and user messaging are present for invalid entry paths.
4. Confirm route-level changes do not break parser/export parity assumptions.

## References
- Migration source of truth: [prompt.md](prompt.md)
- Workspace conventions: [.github/copilot-instructions.md](.github/copilot-instructions.md)
- Legacy behavior baseline: [Exam to CSV _ JSON Converter.html](Exam%20to%20CSV%20_%20JSON%20Converter.html)
