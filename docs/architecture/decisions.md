# Architecture Decision Records

## ADR-001 — Local-first runtime

- Status: accepted.
- Decision: run the core locally; remote providers are optional.
- Rationale: direct access to developer projects, privacy and local model support.

## ADR-002 — pnpm monorepo with modular architecture

- Status: accepted.
- Decision: keep API, web UI and domain packages in one repository/workspace. Do not split into microservices before independent deployment or scaling is justified.
- Rationale: shared TypeScript contracts, coordinated changes and simpler early development.

## ADR-003 — Separate personal and project configuration

- Status: accepted.
- Decision: personal preferences and private learning live in the local application database/data directory. `.developer/` contains only repository-scoped instructions, standards and shareable project knowledge.
- Rationale: prevent accidental leakage and mixing of user preferences across projects or collaborators.

## ADR-004 — Optional methodology templates

- Status: accepted.
- Decision: preserve Adapticode as an optional template under `templates/methodologies/adapticode/`. Users can choose, customize or create another methodology.
- Rationale: the product must be neutral and useful to developers with different workflows.

## ADR-005 — Evidence-backed learning

- Status: accepted.
- Decision: store experiences with evidence and approval; do not silently turn model output into permanent rules or modify model weights.
- Rationale: traceability, reversibility and avoiding reinforcement of incorrect solutions.

## ADR-006 — Human-approved writes

- Status: accepted.
- Decision: writes require explicit user intent, a validated plan, human approval and executor-side checks.
- Rationale: prevent prompt instructions from bypassing local security controls.
