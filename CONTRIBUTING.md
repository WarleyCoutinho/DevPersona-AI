# Contributing to DevPersona AI

Thank you for your interest in contributing to DevPersona AI!

DevPersona AI is an open-source project, and contributions from developers around the world are welcome.

This document explains how to prepare your environment, understand the development workflow, submit changes, and collaborate with the community.

## 1. Before contributing

Before starting, please:

1. Read the project [README.md](./README.md).
2. Understand the project's principles and architecture.
3. Check existing Issues and Pull Requests.
4. Make sure your proposed contribution fits the project's goals.

If you are unsure about an implementation, open an Issue before starting significant work.

## 2. Development environment

Required tools:

- Node.js 26+
- pnpm 12+
- Git
- Docker and Docker Compose

Verify your environment:

```bash
node -v
pnpm -v
git --version
docker --version
```

## 3. Fork and clone

### Step 1: Fork the repository

Create your own fork using GitHub's Fork button.

### Step 2: Clone your fork

```bash
git clone <YOUR_FORK_URL>
cd devpersona
```

### Step 3: Add the original repository

```bash
git remote add upstream <ORIGINAL_REPOSITORY_URL>
```

Verify your remotes:

```bash
git remote -v
```

## 4. Install and configure

Install dependencies:

```bash
pnpm install
```

If pnpm requests approval for dependency build scripts, inspect the list and approve only the required trusted dependencies.

Create your local environment file:

```bash
cp .env.example .env
```

Configure the required environment variables.

Start PostgreSQL:

```bash
docker compose up -d postgres
```

Generate Prisma Client:

```bash
pnpm db:generate
```

## 5. Create a development branch

Always create a branch for your contribution.

Examples:

```bash
git switch -c feat/developer-profile
```

```bash
git switch -c fix/project-profile-validation
```

```bash
git switch -c docs/improve-installation-guide
```

Suggested branch prefixes:

| Prefix      | Purpose           |
| ----------- | ----------------- |
| `feat/`     | New features      |
| `fix/`      | Bug fixes         |
| `docs/`     | Documentation     |
| `test/`     | Automated tests   |
| `refactor/` | Code improvements |
| `chore/`    | Maintenance       |

Avoid developing directly on the main branch.

## 6. Development standards

All contributions should respect the project's architecture and coding standards.

### TypeScript

- Keep TypeScript strict mode enabled.
- Prefer explicit and accurate types.
- Avoid `any`.
- Avoid `@ts-ignore`.
- Validate external data using Zod.
- Keep responsibilities separated between packages.

### Architecture

- Respect the existing monorepo structure.
- Avoid unnecessary dependencies between packages.
- Keep domain logic independent from infrastructure whenever possible.
- Use shared types and contracts when appropriate.
- Avoid introducing unnecessary complexity.

### AI and provider integrations

- Keep provider-specific code inside `packages/ai-providers`.
- Do not couple the agent core to a single AI provider.
- Preserve local-first principles.
- Keep provider credentials out of source code.

### Developer profiles and project data

- Keep personal profiles separate from project profiles.
- Do not commit personal preferences or private learning data.
- Keep project instructions inside the appropriate project scope.
- Do not turn unverified experiences into approved rules.

### Security and execution

- Do not bypass approval requirements.
- Do not execute consequential operations without authorization.
- Protect files and directories against unintended modifications.
- Never expose secrets or private user data.

## 7. Validate your changes

Before submitting a Pull Request, run the following commands from the repository root:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

All applicable checks should pass.

If a test or check fails, investigate the cause and explain any known limitation in your Pull Request.

If you introduce new functionality, add or update automated tests whenever applicable.

## 8. Commit your changes

Use clear commit messages.

Suggested prefixes:

```text
feat: add developer profile management
fix: correct project profile defaults
docs: improve installation instructions
test: add agent core tests
refactor: separate provider contracts
chore: update development configuration
```

Keep commits focused. Avoid combining unrelated changes in one commit.

## 9. Push your branch

```bash
git add .
git commit -m "feat: describe your contribution"
git push -u origin HEAD
```

## 10. Open a Pull Request

Open a Pull Request against the original repository's main development branch.

Include:

- A clear title.
- What you changed.
- Why the change is necessary.
- How the change was implemented.
- Tests and validation performed.
- Screenshots when UI changes are involved.
- Known limitations or follow-up work.

Do not claim that checks passed unless you actually ran them.

## 11. Reporting bugs

When reporting a bug, include:

- A clear description.
- Steps to reproduce.
- Expected behavior.
- Actual behavior.
- Relevant error messages.
- Environment details, such as operating system and Node.js version.

Never include passwords, API keys, private source code, or personal data in an Issue.

For security vulnerabilities, follow [SECURITY.md](./SECURITY.md) instead of publishing sensitive details in a public Issue.

## 12. Suggesting features

Feature suggestions are welcome.

Explain:

1. The problem you want to solve.
2. Why it matters to developers.
3. How you imagine the feature working.
4. Whether it affects privacy, security, architecture, or existing workflows.

Large changes should be discussed before implementation.

## 13. Contribution principles

Every contribution should help preserve the project's central principles:

- Developer identity and personalization.
- Project-aware development.
- Local-first privacy.
- Provider independence.
- Evidence-based learning.
- Human-controlled execution.
- Modular and maintainable architecture.

We value clear code, thoughtful discussions, useful documentation, and respectful collaboration.

## 14. License and contributions

By submitting a contribution, you agree that your contribution will be distributed under the project's Apache License 2.0.

Please ensure that you have the right to submit the code, documentation, or other materials included in your contribution.

## Thank you!

Every contribution matters.

Whether you report a bug, improve documentation, write tests, implement a feature, or help another developer, you are helping build DevPersona AI.

**Your identity. Your coding style.**

Let's build it together!
