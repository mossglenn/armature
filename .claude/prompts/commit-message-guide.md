# Commit messages: Armature's part

Every commit follows the shared guide, `armature-practice/claude/commit-message-guide.md`: the format, the types, the rules and the workflow before committing. This file holds what is Armature's alone.

---

## The types in Armature

- `fix` also corrects a schema error; `docs` covers the README, the ADRs, schema comments and `.claude/` files; `chore` covers Docker.
- A change to `schema/schema.json` is `feat(schema)` or `fix(schema)`; there is no `schema` type (the older history has `schema(schema)`).
- A commit that implements an ADR, or is constrained by one, says `See ADR-XXXX` in its body.
- Among the conventions a hunk moves with (the shared guide's Workflow, step 2): `docs/client-changes.md` and `REVISIONS` in `app/lib/api/version.ts`.
- A GitHub issue is written "GitHub issue #n", never "issue #n": ADR-0086 takes "issue" for the design issue.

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
