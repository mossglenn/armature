# Commit Message Guide

Armature uses Conventional Commits format. Every commit message must be reviewable and useful to a future reader — human or AI — reconstructing what happened in this session.

---

## Format

```
<type>(<scope>): <short summary>

<optional body>

<optional footer>
```

The short summary is mandatory and within 72 characters, the type and scope included, since every commit lands on `main` by rebase and longer summaries are cut off in some views. The body is used when the commit needs explanation. The footer holds trailers, one per line: the `Co-Authored-By:` line the session's attribution supplies, on every commit an AI assistant writes. A GitHub issue is written "GitHub issue #n", never "issue #n" (ADR-0086 takes "issue" for the design issue).

---

## Types

| Type | When to use |
|---|---|
| `feat` | New capability, endpoint, type, or behavior |
| `fix` | Corrects a bug or schema error |
| `docs` | Documentation only — README, ADRs, schema comments, .claude files |
| `refactor` | Code restructuring with no behavior change |
| `test` | Test additions or changes |
| `chore` | Build config, dependencies, tooling, Docker |
| `ci` | The workflows in `.github/workflows/` |

A change to `schema/schema.json` is `feat(schema)` or `fix(schema)`; there is no `schema` type (the older history has `schema(schema)`).

---

## Scopes

Use the directory or system being changed. A `docs` commit about `docs/` takes no scope (`docs: ...`); its only scopes are `adr`, `research` and `.claude`, never a document's name.

| Scope | Covers |
|---|---|
| `schema` | `schema/schema.json` (with its regenerated `packages/types/src/types.ts`, `packages/types/src/schemas.ts` and `docs/SCHEMA_APPENDIX.md`) |
| `adr` | `schema/docs/adr/` |
| `api` | The Armature API, `app/lib/api/` |
| `hub` | The hub's host and packaging: `app/server.ts`, its bundle (`npm run build:hub`) and `docker/hub.Dockerfile`; the routes and modules under `app/lib/api/` are `api` |
| `operator` | The operator tools, `app/operator.ts` and `app/lib/operator/` |
| `viewer` | The viewer's pages and their browser tests, `app/app/` and `app/e2e/` |
| `desktop` | The desktop program: the shell, `desktop/`, and its core, `app/desktop.ts` and `app/lib/desktop/` |
| `app` | The rest of `app/`: configuration and the modules no other scope covers |
| `client`, `types`, `vocabulary` | The packages in `packages/`, each by its name |
| `scripts` | `scripts/` |
| `docker` | `docker/` |
| `deps` | Dependency changes in either `package.json` |
| `research` | `docs/research/` |
| `.claude` | `.claude/` |

---

## Examples

```
feat(api): add the coverage read under /api/v1/intelligence

Computes each declared objective's coverage from the module's placements
at the requested ref, with both figures, their counts and the items behind
them. Nothing is stored. See ADR-0029, ADR-0056.
```

```
feat(schema): add RegistrationEnd, the record that ends a registration

One infrastructure class on main for each User, keyed by the User, so
ending and restoring are replaces of one record (ADR-0092 decision 1).
It holds no reason. Both stores are held to the same id for it.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

```
docs(adr): add ADR-0086 to the breaking release and retitle ADR-0083

ADR-0080 decision 9 lists ADR-0086 in the one release. ADR-0083 is now
"What Answered a Design Issue: A Link to the Response" and points at
ADR-0086; its body keeps "finding" until its decision 1 is revised.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
```

```
chore(docker): pin terminusdb-server to v12.0.7

The compose file used latest; every platform check was run against
v12.0.7.
```

```
fix(api): report each unrecognized key at its own path

Zod reports unknown keys as one issue with an empty path; split them so
a client learns which field was refused.
```

---

## Rules

1. **One logical change per commit.** Don't bundle a schema change, an API fix, and a README update into one commit.

2. **Reference ADRs when relevant.** If a commit implements or is constrained by an ADR, say `See ADR-XXXX` in the body.

3. **Be specific in the summary.** "Update schema" is useless. "Add prerequisiteType field to PrerequisiteRecord" is useful.

4. **Body explains why, not what.** The diff shows what changed. The body explains why it was necessary, and says what a reader might expect to have changed that deliberately did not ("its body keeps 'finding' until its decision 1 is revised").

---

## Workflow

Before committing (approval is CLAUDE.md, "Branches, commits and pull requests", item 2):

1. Run `git status` and `git diff HEAD`; note every untracked file (`??`), which stays out unless it belongs to the change
2. Read the diff hunk by hunk: each traces to the request or to a convention that moves with it (the documents describing what changed, `docs/client-changes.md` and `REVISIONS`, the generated files, the ADR). A hunk that traces to neither, such as a tidy-up of adjacent code or an improvement nobody asked for, comes out; dead code found on the way is named in the proposal, not deleted
3. Divide the changes into logical commits, and give each its type, scope and intent
4. Draft a message for each
5. Present the sequence: each commit's files and message
6. On approval, stage each commit's files by path (`git add <path>`, never `git add -A` or `git add .`) and commit them in order
