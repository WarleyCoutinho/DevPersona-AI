# DevPersona AI — repository guidance

This file contains repository-level guidance for AI coding assistants. The product is generic and must not assume every developer uses Adapticode.

## Before a task

1. Read `.developer/README.md` and the relevant project instructions/standards.
2. Inspect the current code and tests before proposing a change.
3. Check `docs/architecture/decisions.md` and `docs/roadmap.md` when architecture or scope is involved.
4. If the user selected a methodology template, follow it only within that user's/project's scope.

## Project-specific instructions

- `.developer/instructions/`: instructions for this repository.
- `.developer/standards/`: coding, testing and review standards.
- `.developer/architecture/`: architecture notes.
- `.developer/knowledge/`: validated, shareable project knowledge.

## Optional Adapticode template

The original author's Adapticode materials are preserved under `templates/methodologies/adapticode/`. They are an optional template, not a global requirement and not the default for new users. When working on this repository, follow the root `.developer/` project instructions first.

## Engineering rules

- Use TypeScript strict; do not introduce `any`, `@ts-ignore` or unsafe casts to bypass errors.
- Make small, reviewable changes.
- Add or update tests for behavior changes.
- Run typecheck, lint, tests and build when the supported runtime is available.
- Do not invent tool output, API behavior, versions or successful test results.
- Do not commit or publish unless the maintainer explicitly requests it.
- Preserve privacy: never commit personal profiles, credentials, private project data or machine-specific paths.
- All file writes and potentially destructive commands require explicit user authorization in the product's runtime design.

## Product identity

- Product: DevPersona AI
- Tagline: Your identity. Your coding style.
- Original author: Warley Coutinho
- License: Apache-2.0
