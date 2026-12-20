# Agent Runway

[npm](https://www.npmjs.com/package/@adonai-labs/agent-runway) ·
[license](https://github.com/adonai-labs/agent-runway/blob/HEAD/LICENSE) ·
[repository](https://github.com/adonai-labs/agent-runway) ·
[roadmap](https://github.com/adonai-labs/agent-runway/blob/HEAD/ROADMAP.md)

**AI agents are good at writing code. They are not good at remembering what they decided last week.**

Agent Runway keeps delivery knowledge in the repository: specs, memory, checkpoints, run logs, rules, and quality gates. Agents and humans can keep building without starting from scratch every session.

It does not replace your stack, architecture, or process. It wraps around them.

As of v1.7, Agent Runway supports Cursor, Claude Code, and VS Code Copilot from one set of sources, and ships implementation skills for .NET, TypeScript, Node.js, React, Python, Go, Rust, and Electron.

## Requirements

- Node.js 22.12 or newer (the CLI relies on `require()` of ES modules, unflagged since 22.12)

## Quick Start

Choose the amount of structure you want.

### Vibe/Lite

Fast, skill-first setup for prototypes, solo work, and low-ceremony coding.

```bash
npx @adonai-labs/agent-runway init --preset vibe-lite --target all
```

Lite installs the `start`, `express`, `code-review`, `checkpoint`, `learning`, `safety-check`, and `council` (preview) skills, plus a small rule set for engineering principles, security, and testing. It does not install command aliases, agents, or heavy structured delivery workflows. In Claude Code every installed skill is also a slash command (`/start`, `/express`, ...); in Cursor and VS Code they are installed in `.cursor/skills/` and `.github/skills/`, where you can reference them from a prompt (for example `@start` or `.github/skills/start/SKILL.md`).

When the work outgrows Lite, upgrade in place:

```bash
npx agent-runway upgrade --to structured
```

This preserves memory, logs, checkpoints, and docs while adding the full Structured workflow set.

### Structured

Full delivery workflow for long-lived products, teams, and work that needs traceability.

```bash
npx @adonai-labs/agent-runway init --preset node-typescript --target all
```

Structured installs every workflow skill (specs, tickets, lead/autonomous, architecture/contrarian gates, `council` preview), commands, agents, full rules, and optional governance checks.

Or install first:

```bash
npm install -D @adonai-labs/agent-runway
npx agent-runway init
```

## Why

Generating code with AI is no longer the hard part. Maintaining continuity across a real codebase is.

Most teams hit the same wall:

- context lost between sessions
- architectural decisions made and forgotten
- the same mistakes showing up in different features
- autonomous execution with no traceability
- implementations that drift from requirements

The repository is the only context that survives. Agent Runway makes it an active engineering environment, not just a file store.

## Before vs After

| Without Agent Runway         | With Agent Runway                       |
| ---------------------------- | --------------------------------------- |
| Repeated prompting           | Persistent engineering memory           |
| Inconsistent implementations | Repeatable execution patterns           |
| Lost architectural context   | Reusable delivery context               |
| Chaotic autonomous runs      | Governed autonomous workflows           |
| Weak traceability            | Traceable decisions and run logs        |
| Documentation entropy        | Lightweight, useful operational context |

## How It Works

Agent Runway is artifact-driven. Work moves through four layers:

```text
Spec       -> define intent and behavior
Workflow   -> orchestrate execution with quality gates
Rules      -> enforce standards at every step
Memory     -> capture decisions and lessons for future sessions
```

Artifacts are active engineering context, not passive docs. Specs, tickets, memory files, checkpoints, and run logs shape how agents reason, plan, and execute across sessions.

## Narrative Delivery

Agent Runway encourages delivery artifacts to tell a short technical story: why the work exists, what changed, what evidence proves it is safe, and what remains open.

This shows up in tickets, implementation summaries, commits, PR descriptions, checkpoints, run logs, and memory entries. The goal is not longer documentation; it is traceable intent that humans and future agents can recover without reconstructing the story from the diff.

## Test-Driven Delivery

Agent Runway treats tests and validation evidence as part of the delivery loop, not as an afterthought. For behavior changes, workflows start by understanding the problem, defining expected behavior, and choosing the evidence that will prove the change before implementation begins.

When behavior is clear, use a test-first loop: failing evidence, smallest implementation, refactor, and recorded validation. When strict test-first is not practical, the workflow records why and uses the smallest credible alternative evidence.

## Work Modes

### Vibe/Lite

Use Lite when you want speed without losing basic safety.

| Skill | Purpose |
| ----- | ------- |
| `@start` | Route vague work to the right skill |
| `@express` | Make a small, well-scoped change with minimal ceremony |
| `@code-review` | Review code without requiring slash commands or agents |
| `@checkpoint` | Save current state for pause, resume, or handoff |
| `@learning` | Save durable lessons to project memory |
| `@safety-check` | Quick Go / Go with caution / Stop risk check |
| `@council` | Preview council review for idea, hypothesis, or implementation validation |

### Structured Delivery

Use Structured when the work needs traceability, multiple steps, or team alignment.

| Command | Purpose |
| ------- | ------- |
| `/start` | Route work to the right workflow |
| `/spec-creator` | Define intent and behavior before implementation |
| `/ticket-creator` | Create ready-to-dev tickets from descriptions or backlogs |
| `/lead` | Full implementation workflow with quality gates |
| `/review` | Structured code review with engineering, security, and performance lenses |

Structured also includes skill-only workflows such as `@checkpoint`, `@learning`, `@safety-check`, and `@council` preview.

### Governed Autonomous Execution

Use this for unattended or low-supervision runs where you still need control.

| Command | Purpose |
| ------- | ------- |
| `/autonomous-lead` | Same quality bar as `/lead`, plus mandatory run logs, ADR gates, and human approval before destructive actions |

## Commands and Skills

Most slash commands point to a full skill workflow. Lightweight workflows can be invoked directly as skills.

| Entry point | Skill folder | Notes |
| ----------- | ------------ | ----- |
| `/start` | `start` | Router |
| `/spec-creator` | `spec-creator` | Structured planning |
| `/ticket-creator` | `ticket-creator` | Ticket generation |
| `/validate` | `ticket-eval` | Command name kept for readability |
| `/po-eval` | `po-eval` | Product readiness review |
| `/architect` | `architect` | Design decisions, trade-offs, ADRs |
| `/contrarian` | `contrarian` | Adversarial review of a chosen approach |
| `/lead` | `lead` | Full implementation workflow |
| `/autonomous-lead` | `autonomous-lead` | Governed autonomous workflow |
| `/express` | `express` | Minimal-friction implementation |
| `/refactor` | `refactor` | Guided behavior-preserving refactor |
| `/review` | `code-review` | Command-backed review workflow |
| `/iac` | `iac` | Infrastructure as Code guidance |
| `@checkpoint` | `checkpoint` | Skill-only checkpoint |
| `@learning` | `learning` | Skill-only memory capture |
| `@safety-check` | `safety-check` | Skill-only risk check |
| `@council` | `council` | Skill-only preview council review |

In Claude Code, workflows are native skills in `.claude/skills/`, so each one is also invocable as `/<skill>` (for example `/lead`, `/code-review`); `/review` and `/validate` remain as aliases. `/contrarian` runs in an isolated `contrarian` subagent.

Stack-specific guidance has no commands. Use installed rules and stack skills such as `dotnet-core`, `typescript-core`, `node-core`, or `react-core` after `agent-runway add <stack>`.

## PR Code Review

`@code-review` and `/review` produce a consolidated PR-style report: verdict, deduplicated severity counts, source labels, findings with impact, paste-ready English PR comments, positives, technical debt notes, and a suggested merge gate.

Review mode is explicit so developers can choose between context efficiency and isolated attention:

```text
/review
Files changed: [list of files]
Lens: all
Mode: compact
```

Compact mode is the default for ordinary PRs. It reviews the diff once and classifies findings with logical source labels: `CR` for standard code review, `SEC` for security, and `SNR` for senior architecture/operational review.

```text
/review
Files changed: [list of files]
Lens: all
Mode: isolated
```

Isolated mode is for high-risk PRs: auth, PII, audit/compliance, public contracts, data migrations, IaC, concurrency, large cross-layer changes, or PRs where compact review found serious issues. It runs focused `CR`, `SEC`, and `SNR` passes over the same diff, then consolidates and de-duplicates the findings.

Both modes review only the introduced change, report lines against the current file, and keep broad technical debt separate from line-level findings. For high-impact architecture, compliance, data consistency, or security-boundary changes, the review can also include an optional contrarian lens labelled `CTR`; it is not a default gate for ordinary PRs.

## CLI

```bash
agent-runway init          # Initialize project
agent-runway add <stack>   # Add a stack
agent-runway remove <stack> # Remove a stack
agent-runway update        # Refresh generated framework files from the current CLI version
agent-runway list          # List installed stacks
agent-runway status        # Show installation state
agent-runway metrics       # Delivery scorecard and monthly trends from gate verdicts + run logs
agent-runway ci-check      # Optional governance validation for CI (text, --json, --format markdown)
agent-runway upgrade       # Upgrade Lite projects to Structured mode
agent-runway doctor        # Check the installation (missing files, version drift, broken links)
agent-runway feedback      # Open a pre-filled GitHub issue (nothing is sent automatically)
```

### Updating Existing Projects

`agent-runway update` refreshes the Agent Runway files installed in a project. It does not upgrade the npm package by itself.

Use one of these flows:

```bash
# If Agent Runway is installed as a dev dependency
npm install -D @adonai-labs/agent-runway@latest
npx agent-runway update

# Or run the latest published CLI directly
npx @adonai-labs/agent-runway@latest update
```

The update command preserves project artifacts such as `.agent-runway/memory/`, `.agent-runway/logs/`, `.agent-runway/docs/`, `.agent-runway/config/`, checkpoints, and existing `CLAUDE.md` / `AGENTS.md` / `.github/copilot-instructions.md` content outside the Agent Runway marked blocks.

Your own skills, rules, commands, and agents are safe too: each folder Agent Runway writes to keeps a `.agent-runway-managed.json` manifest, and updates replace only the entries listed there. Projects installed before 1.7 are migrated automatically (config moves from `.cursor/` to `.agent-runway/`, Claude Code skills move from `.agent-runway/skills/` to `.claude/skills/`).

## Artifact Model

Delivery knowledge lives in the repository, not in chat.

```text
.agent-runway/
|-- specs/
|   `-- <slug>/
|       |-- spec.md
|       |-- epic.md
|       |-- summary.md
|       `-- tickets/
|           |-- task-01-<description>.md
|           `-- task-02-<description>.md
|-- docs/
|-- memory/
|-- config/            # editable workflow config (review, ticket, spec, developer profiles)
|-- workflows/
|-- logs/
`-- agent-runway.json  # installed targets, mode, stacks, version
```

| Artifact | Purpose |
| -------- | ------- |
| `specs` | Intent, scope, behavior, and delivery tickets grouped by feature |
| `memory` | Repeated mistakes, decisions, and lessons learned |
| `docs` | Business context, architecture, contracts, and testing context |
| `logs` | Checkpoints, review outputs, and autonomous execution traces |

## Optional Context Providers

Agent Runway can use external context providers such as graph memory MCPs, brain-context MCPs, vector search, or knowledge graphs when they are available. They are optional discovery sources, not hard dependencies.

The core rule is evidence over authority: provider results can guide review, planning, architecture, and autonomous execution only when they include concrete sources such as file paths, ADRs, specs, tickets, run logs, checkpoints, module references, or relationship metadata.

When a provider is configured, skills such as `@code-review`, `/lead`, `/architect`, `/contrarian`, `/autonomous-lead`, `@checkpoint`, and `@learning` can use it to retrieve high-signal context, record source evidence, and fall back to normal repository discovery when the provider is unavailable.

## Supported Environments

- Cursor
- Claude Code
- VS Code Copilot

The artifact layer is repository-local and portable across all three.

## Installation Details

`init` always creates a local `.agent-runway/` folder with the artifact layer.

Target-specific files:

| Environment | Files installed in Structured mode |
| ----------- | ---------------------------------- |
| Cursor | `.cursor/commands/`, `.cursor/skills/`, `.cursor/rules/`, `.cursor/agents/` |
| Claude Code | `.claude/skills/` (native skills, each invocable as `/<skill>`), `.claude/commands/` (aliases only), `.claude/agents/`, `CLAUDE.md`, `.agent-runway/rules/`. Existing `CLAUDE.md` content is preserved; Agent Runway updates only its marked block. |
| VS Code | `.github/copilot-instructions.md` (marked block), `.github/instructions/agent-runway/`, `.github/prompts/`, `.github/agents/`, `.github/skills/` |

Agent Runway also writes a root `AGENTS.md` with a marked Agent Runway block. This provides a neutral entrypoint for coding agents that support `AGENTS.md` while preserving any user-authored content outside the generated block.

Lite installs a smaller subset: the Lite skills, three rules, and the `.agent-runway/` artifact layer.

### Generated Agent Instructions

Agent Runway uses generated instruction files as lightweight entrypoints, not as the place to store all project knowledge.

| File | Purpose | Preservation |
| ---- | ------- | ------------ |
| `AGENTS.md` | Neutral instructions for coding agents that support the `AGENTS.md` convention | Existing content outside the Agent Runway block is preserved |
| `CLAUDE.md` | Claude Code entrypoint and rule index | Existing content outside the Agent Runway block is preserved |
| `.github/copilot-instructions.md` | VS Code Copilot project instructions | Existing content outside the Agent Runway block is preserved |

Put durable decisions in `.agent-runway/memory/`, ADRs and architecture context in `.agent-runway/docs/`, and generated standards in `.agent-runway/rules/`.

### Global Installation

```bash
npx @adonai-labs/agent-runway init --scope global --preset core-only
```

Applies commands and rules globally in Cursor. The `.agent-runway/` scaffold is still created per project so artifacts remain repository-scoped.

### Project Installation

```bash
npx @adonai-labs/agent-runway init --scope project --target claude --preset web-fullstack-ts
```

Recommended for teams. All files go into the repository and can be committed and shared.

## Stack Depth Policy

The core framework is stack-agnostic. No stack has its own slash command. Stacks install rules, code-review integration, and optional stack skills via `agent-runway add <stack>`.

| Stack | Stack skill | Primary scope | Rules | Spec template | Depth |
| ----- | ----------- | ------------- | ----- | ------------- | ----- |
| .NET | `dotnet-core` | .NET 10, ASP.NET Core, EF Core | 7 | Yes | Deep |
| TypeScript | `typescript-core` | Vitest, Zod, Pino, ESLint flat config | 6 | Yes | Deep |
| React | `react-core` | React 19 SPA (Vite), React Query | 2 | Yes | Deep |
| Node.js | `node-core` | Express 5 / Fastify services | 4 | Yes | Standard |
| Electron | `electron-core` | Secure main/preload/renderer, typed IPC | 3 | Yes | Standard |
| Rust | `rust-core` | Axum 0.8, sqlx, tracing (edition 2024) | 1 | Yes | Standard |
| Python | `python-core` | FastAPI, pytest, ruff, uv | 1 | Yes | Light rules, full skill |
| Go | `go-core` | net/http / chi, slog | 1 | Yes | Light rules, full skill |

Every stack also ships code-review searches (ripgrep) and build/test commands that the `code-review` skill picks up automatically. "Depth" reflects how much always-available rule guidance exists; all stack skills cover architecture, patterns, testing, security, observability, and reference material.

All stack skills enforce the same principles: simplicity first, SOLID and DRY as guides, Clean Architecture at the right scale, and no over-engineering.

## What It Is Not

Agent Runway is not a magic system that removes the need for engineering judgment.

It is not:

- an application framework
- an SDK abstraction layer
- a fully autonomous AI engineer
- a replacement for architecture or documentation practices

## CI Governance Preview

`agent-runway ci-check` is a preview, opt-in CI feature for teams that want artifact validation in pull requests or build pipelines. It is intentionally separate from the default install path: Agent Runway does not require CI governance unless you add it to your own workflow.

Use it in advisory mode first:

```bash
npx agent-runway ci-check
```

Use strict mode only when the team is ready for the pipeline to fail on missing or incomplete governance artifacts:

```bash
npx agent-runway ci-check --profile strict
```

In GitHub Actions, use the bundled action. The report is also written to the workflow run summary:

```yaml
- uses: actions/checkout@v4
- uses: adonai-labs/agent-runway@v1.7.0
  with:
    profile: light   # or strict
```

`--format markdown` prints the same report for posting as a PR comment, and `--json` gives a machine-readable result. Gate verdicts are read from `.agent-runway/specs/` and `.agent-runway/logs/` (reviews, council), and `agent-runway metrics` shows pass-rate trends by month.

Preview status means the command is usable, but its checks and JSON shape may still evolve before being treated as a stable CI contract.

## Feedback

Agent Runway improves from what people hit while using it, and you do not need a bug to say something.

```bash
npx agent-runway feedback
```

This opens a GitHub issue form pre-filled with your Agent Runway and Node versions, OS, installed targets, mode, stacks, and the names of any failing `doctor` checks. It contains no file paths, code, or project names, and nothing is sent until you review it and press Submit on GitHub. There are three forms: something did not work, an idea or request, and "I tried it" for what worked and what did not.

If an install looks off, run `npx agent-runway doctor` first. See [CONTRIBUTING.md](CONTRIBUTING.md) to work on the code.

## Roadmap

See [ROADMAP.md](ROADMAP.md) for what is shipped, next, and being explored.

## The Bottom Line

Most teams do not struggle because AI cannot write code.

They struggle because context disappears, decisions are forgotten, and every session starts from scratch.

Agent Runway keeps the knowledge in the repository, where it belongs, so agents and humans can keep building without losing ground.

Start small. Keep what works. Evolve as your team grows.
