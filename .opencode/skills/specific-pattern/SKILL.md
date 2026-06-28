---
name: specific-pattern
description: Enforce a specific commit message pattern (Conventional Commits) across the repository. Activates on commit, rebase, and log inspection to ensure consistent, parseable commit history.
---

# Specific Pattern — Commit Message Validation

This skill enforces the **Conventional Commits** specification (`v1.0.0`) on all commit messages in this repository. Every commit MUST follow the structured format below unless an explicit override is approved.

## Trigger Patterns

This skill activates when any of these patterns are detected in a user message or tool result:

- `git commit` or `git commit -m` or `git commit --amend`
- `git rebase` or `git rebase -i`
- `git log` or `git show` or `git diff`
- commit, message, pattern, conventional commit
- semantic commit, changelog, release note

## Commit Format

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

### Allowed Types

| Type       | Description                                             |
|------------|---------------------------------------------------------|
| `feat`     | A new feature                                           |
| `fix`      | A bug fix                                               |
| `docs`     | Documentation only changes                              |
| `style`    | Changes that do not affect the meaning of the code      |
| `refactor` | A code change that neither fixes a bug nor adds a feature |
| `perf`     | A code change that improves performance                 |
| `test`     | Adding missing or correcting existing tests             |
| `build`    | Changes that affect the build system or dependencies    |
| `ci`       | Changes to CI configuration files and scripts           |
| `chore`    | Other changes that don't modify src or test files       |
| `revert`   | Reverts a previous commit                               |

### Scope (optional but encouraged)

A scope MUST be a noun that identifies the area of the codebase affected. For this monorepo:

- `backend` — API, models, middleware
- `frontend` — UI components, pages, styles
- `deps` — dependency changes
- `config` — configuration changes
- `infra` — Docker, CI/CD, deployment

### Description

- MUST immediately follow the colon and a space after type/scope
- MUST be lowercase
- MUST be imperative, present tense ("add" not "added" nor "adds")
- MUST NOT end with a period

### Body (optional)

- MUST use imperative, present tense
- MUST include motivation for the change and contrast with previous behavior

### Footer (optional)

- `BREAKING CHANGE:` — introduces a breaking API change
- `Refs:` — reference to issue or ticket (e.g., `Refs: #123`)
- `Reviewed-by:` — code reviewer attribution

## Examples

```
feat(backend): add user authentication endpoint
fix(frontend): correct mobile nav overflow
docs: update API reference for v2
feat(api)!: drop support for Node 16

BREAKING CHANGE: Drop Node 16 support, minimum is now Node 18.

Refs: #456
```

## Agent Instructions

When this skill is loaded (user asks you to commit, or you detect a commit-related action):

1. **Inspect the proposed commit message** — read the message the user provides or constructs.
2. **Validate against the format above** — check type, scope, description, body, and footers.
3. **If invalid** — explain exactly which part of the format is violated and suggest a corrected version. Do NOT proceed with the commit until the message is valid.
4. **If valid** — proceed with the commit.
5. **For `git rebase -i` or multi-commit workflows** — validate each commit message individually.
6. **For `BREAKING CHANGE` commits** — ensure the `!` is present after the type/scope AND that `BREAKING CHANGE:` appears in the footer.

## Local Overrides

If a commit legitimately cannot follow conventional commits (e.g., initial project setup, merge commits, reverts), preface the message with `[skip pattern] ` to bypass validation.

```
[skip pattern] Initial project boilerplate
```
