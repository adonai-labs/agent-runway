# Contributing to Agent Runway

Feedback is as welcome as code. The fastest way to tell us something:

```bash
npx agent-runway feedback
```

It opens a GitHub issue form pre-filled with your versions, installed targets, and the names of any failing `doctor` checks. Nothing is sent until you review it and press Submit. If something looks off in your install, `npx agent-runway doctor` usually says what and how to fix it.

You do not need a bug to open an issue. "I tried it and this part was confusing" is useful.

## Working on the code

```bash
npm ci
npm test            # build, content validation, smoke tests, content tests, installed-output link check
```

`npm test` installs every target x mode x stack combination into temp projects and fails on broken links, missing referenced paths, or unresolved placeholders, so run it before opening a pull request.

- Skills, commands, agents, and rules live under `src/core/`; stack guidance under `src/stacks/<stack>/`. See [EXTENDING.md](EXTENDING.md) for adding a stack or a skill and for the content conventions (placeholders, rule globs, review searches).
- CLI code lives under `src/cli/`; [src/README.md](src/README.md) describes the layout and how releases are published.
- Keep changes focused, add or update a test for behavior changes, and add a line to the `[Unreleased]` section of [CHANGELOG.md](CHANGELOG.md).

## Good first contributions

- A review search or command for a stack you know well (`src/stacks/<stack>/code-review-searches.md`; every command must be a valid `rg` invocation).
- Correcting guidance that is out of date for your stack.
- Improving a skill after seeing an agent misread it: describe what the agent did and what it should have done.
