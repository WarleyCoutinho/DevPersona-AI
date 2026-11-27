# DevPersona AI

**Your identity. Your coding style.**

DevPersona AI is an open-source, local-first AI development assistant designed to understand how each developer builds software.

Instead of treating every developer the same way, DevPersona AI aims to learn individual coding preferences, understand project architecture, respect development standards, and assist with planning, implementation, debugging, and continuous improvement.

It is being developed to work with local AI models and optional remote providers, giving developers control over their tools, data, and workflows.

> **Project status: Early development.** DevPersona AI is an evolving project. Its current repository contains the initial architecture and development foundation. Not all planned features are implemented or production-ready.

## Why DevPersona AI?

Every developer has their own way of building software.

They have preferred languages, frameworks, architectures, naming conventions, coding standards, tools, and workflows.

Most AI coding assistants work primarily with the context provided in each interaction. DevPersona AI aims to go further: build a structured understanding of the developer and the project, preserve validated knowledge, and use that context to make future development more consistent.

The goal is simple:

**An AI assistant that adapts to the developer, instead of forcing the developer to adapt to the AI.**

## Core vision

- **Developer identity:** Maintain an individual profile with preferred languages, frameworks, tools, architecture, and coding conventions.
- **Project intelligence:** Understand project structure, technologies, standards, and architecture.
- **Personalized development:** Generate and modify code according to the developer's approved preferences.
- **Evidence-based learning:** Record development experiences with context, evidence, outcomes, and validation.
- **Controlled execution:** Require authorization for file modifications and consequential operations.
- **Local-first privacy:** Keep personal profiles and learning data under the developer's control.
- **Provider independence:** Support different AI providers through a common integration architecture.
- **Extensibility:** Allow developers and teams to define their own methodologies, rules, and workflows.

## Product principles

### 1. Developer-specific

Each developer has an individual profile. Personal preferences and learning must remain private and isolated from other users.

### 2. Project-aware

Each repository can have its own `.developer/` directory containing project-specific instructions, architecture notes, and development standards.

### 3. Shareable by choice

Only project configuration intentionally committed to Git is shared with collaborators.

### 4. Local-first

The application is designed to prioritize local execution and local data storage. Remote AI providers are optional.

### 5. Evidence-based learning

An attempted solution does not automatically become a permanent rule. Experiences must retain their evidence, outcome, scope, and approval status.

### 6. Human-controlled execution

AI-generated plans and suggestions do not automatically authorize file changes or consequential commands.

### 7. Provider-independent

The architecture is designed to support local and remote AI providers without coupling the core agent to a single provider.

## Technology stack

| Area       | Technologies                                |
| ---------- | ------------------------------------------- |
| Backend    | Node.js, TypeScript, Fastify                |
| Validation | Zod                                         |
| Database   | PostgreSQL, Prisma                          |
| Frontend   | Next.js, React                              |
| UI         | Tailwind CSS, shadcn/ui                     |
| Workspace  | pnpm monorepo                               |
| Local AI   | Ollama                                      |
| Remote AI  | Claude and other providers through adapters |

The technology stack may evolve as the project develops.

## Repository structure

```text
devpersona/
├── apps/
│   ├── api/                         Fastify API
│   └── web/                         Next.js application
│
├── packages/
│   ├── agent-core/                  Agent planning and permissions
│   ├── ai-providers/                AI provider contracts and adapters
│   ├── developer-profile/           Developer identity and preferences
│   ├── knowledge-engine/            Evidence-based experiences
│   ├── project-profile/              Project configuration and standards
│   └── shared/                       Shared domain definitions
│
├── .developer/                     Example project instructions
│
├── templates/
│   └── methodologies/
│       └── adapticode/              Optional Adapticode methodology
│
├── docs/                            Architecture and documentation
├── .github/                         GitHub workflows and templates
├── CONTRIBUTING.md                  Contribution guidelines
├── SECURITY.md                      Security policy
├── LICENSE                          Apache License 2.0
└── README.md
```

## Personal profile and project profile

DevPersona AI distinguishes between two different types of information.

### Personal profile

The personal profile belongs to an individual developer.

It may contain:

- Preferred programming languages.
- Frameworks and tools.
- Coding conventions.
- Architecture preferences.
- Workflow preferences.
- Approved rules.
- Validated development experiences.

Personal data must be stored separately from project repositories and must never be committed automatically.

### Project profile

The `.developer/` directory contains project-specific configuration.

It may contain:

- Project instructions.
- Coding standards.
- Architecture decisions.
- Project-specific rules.
- Development workflows.

Project configuration can be committed to Git when the repository owner chooses to share it.

### Methodologies

DevPersona AI supports optional development methodologies.

Adapticode is one example, not a mandatory dependency. Other developers and teams can create and use their own methodologies.

## Requirements

Before starting, install:

- Node.js 26 or newer.
- pnpm 12 or newer.
- Git.
- Docker and Docker Compose.

Check your environment:

```bash
node -v
pnpm -v
git --version
docker --version
```

## Getting started

### 1. Clone the repository

```bash
git clone <REPOSITORY_URL>
cd devpersona
```

Replace `<REPOSITORY_URL>` with the repository's actual Git URL.

### 2. Install dependencies

```bash
pnpm install
```

If pnpm blocks dependency build scripts, inspect the requested dependencies and approve the required scripts:

```bash
pnpm approve-builds
```

Only approve dependencies you trust and need for the project.

### 3. Configure environment variables

```bash
cp .env.example .env
```

Review `.env.example` and configure the values required by your local environment.

Never commit your `.env` file or credentials.

### 4. Start PostgreSQL

```bash
docker compose up -d postgres
```

### 5. Generate the Prisma client

```bash
pnpm db:generate
```

### 6. Start the development environment

```bash
pnpm dev
```

The development scripts start the API and web applications.

Expected local addresses:

- Web application: http://localhost:3000
- API health endpoint: http://127.0.0.1:3333/health

Check the actual environment configuration if your local ports are different.

## Development commands

Run these commands from the repository root.

| Command            | Purpose                       |
| ------------------ | ----------------------------- |
| `pnpm dev`         | Start API and Web             |
| `pnpm dev:api`     | Start API only                |
| `pnpm dev:web`     | Start Web only                |
| `pnpm install`     | Install dependencies          |
| `pnpm typecheck`   | Check TypeScript types        |
| `pnpm lint`        | Run ESLint                    |
| `pnpm test`        | Run available automated tests |
| `pnpm build`       | Build workspace projects      |
| `pnpm db:generate` | Generate Prisma client        |
| `pnpm db:validate` | Validate Prisma configuration |

Some packages may not yet have automated tests. Test coverage will expand as the project develops.

## How to start using DevPersona AI

DevPersona AI is still under active development. The current repository provides the initial development foundation, not a complete AI coding assistant.

For now, developers can:

1. Clone the repository.
2. Install the dependencies.
3. Configure the local environment.
4. Start the API and Web applications.
5. Explore the current implementation.
6. Follow the project roadmap and contribute to the features being developed.

Features such as complete developer onboarding, persistent personal learning, project analysis, and full AI-assisted execution are part of the development vision and should not be considered available until implemented and documented.

## Contributing

Contributions are welcome!

You can help with:

- Backend development.
- Frontend development.
- AI provider integrations.
- Agent architecture.
- Developer profile and project intelligence.
- Knowledge and learning systems.
- Security and privacy.
- Automated tests.
- Documentation.
- Bug reports and feature suggestions.

Before submitting code, read [CONTRIBUTING.md](./CONTRIBUTING.md).

### Quick contribution workflow

1. Fork the repository.
2. Clone your fork.
3. Create a feature branch.
4. Make your changes.
5. Run type checking, linting, tests, and build.
6. Commit your changes.
7. Push your branch.
8. Open a Pull Request.

All contributions must follow the project's security, privacy, and development principles.

## Security and privacy

Security and developer privacy are fundamental principles.

- Never commit credentials, tokens, private keys, or `.env` files.
- Never expose personal developer profiles.
- Never treat AI suggestions as execution authorization.
- Keep personal and project knowledge separate.
- Preserve evidence and approval status for learned experiences.
- Protect project files against unauthorized modifications.

For security issues, read [SECURITY.md](./SECURITY.md).

## Roadmap

The project is being developed incrementally.

Planned development areas include:

- [ ] Core architecture and monorepo foundation.
- [ ] Developer identity and personal profiles.
- [ ] Project profile and project context.
- [ ] Local data persistence.
- [ ] Ollama provider integration.
- [ ] Claude provider integration.
- [ ] AI agent planning and execution.
- [ ] Project structure and reference-code analysis.
- [ ] Evidence-based knowledge and learning.
- [ ] Human approval and execution permissions.
- [ ] Automated testing and validation.
- [ ] Improved developer interface.
- [ ] Documentation and community contribution workflows.

Roadmap items do not imply that a feature is already implemented.

## Author and community

Created by **Warley Coutinho**.

DevPersona AI is an open-source project built to encourage collaboration, experimentation, and contributions from developers around the world.

Whether you are a beginner, an experienced developer, or an AI enthusiast, you are welcome to participate.

## License

DevPersona AI is distributed under the **Apache License 2.0**.

See [LICENSE](./LICENSE) for details.
