# ADR-0095: A Merge Brings the Schema Its Source Only Adds To

> **In brief.** When an instance is updated, its loader gives the new schema to `main` alone, so a
> branch made earlier keeps the older one. Once `main` holds a record of a class the update added,
> that branch can no longer take in `main`: the store refuses the merge and the hub answers 500. This
> record decides that the merge itself brings the schema across, when the branch it merges from only
> adds to the schema of the branch it merges into: classes and enums added, nothing changed or taken
> away. The hub writes that schema on the receiving branch just before the merge, as part of the merge.
> Any other difference in schema is refused with a clear answer instead of a 500, and is settled as a
> breaking update is (ADR-0084). A workspace on a person's computer is brought level the same way when
> it takes in its parent. Accepted on 23 December 2026.
> (ADR stands for Architecture Decision Record.)

## Status

Accepted (2026-12-23, Amos), choosing option (b) of three laid out on GitHub issue #278 after
platform check BG; written the same day, before it was built. No schema change. A new refusal,
409 `schema_differs`, which `docs/client-changes.md` records.

> **Note (2026-12-23), built the same day; what building settled:**
>
> 1. **Decision 4's 409 is the route's.** The store's refusal carries no error type, only its
>    message, "Schema check failure", and its witnesses (seen on 12.0.7), so the adapter gives it a
>    kind of its own, `schema_check`, and the merge route answers it as 409 `schema_differs` with
>    `base`, `source`, `target` and `changed`: the target's entries the source changes or lacks.
> 2. **The schema commit carries a trailer the hub writes,** `Armature-Schema-For: <source commit>`,
>    refused from clients (400 `reserved_trailer`, `trailers.ts`), since the document API takes no
>    commit metadata. A workspace hub needs it: settling an update whose answer was lost, it looks
>    in the remote's log for the commit after the one it pushed last, and would otherwise take the
>    schema commit for someone else's and drop the update. It steps past it to the merge, and when the
>    remote stopped between the two, settles at the schema commit, so its next update's `If-Match` is
>    the remote's head.
> 3. **Decision 5's local schema commit is in the push table,** mapped to the remote's schema commit,
>    which holds the same records and schema, and the brought-in records to the merge commit; mapped
>    to nothing, it was counted unpushed and refused the next update. Its local commit carries the
>    trailer too, so an update settled after it stopped finds it.
> 4. **The test uses `DesignNote`,** a class of the seed's schema left out before the update, rather
>    than a class of its own: the hubs serve the seed's schema, and a class the hub reads on every
>    request (`RegistrationEnd`) could not be left out without failing every request first.
> 5. **Left open:** a merge whose landing fails after its schema commit (a second hub writing the
>    target in that window, or the store failing) leaves the schema commit alone on the target. On a
>    workspace's remote branch the next update is then 412, as after any commit someone else writes
>    there; on any other branch it is harmless.
> 6. **Decision 1 is read at the base as well as the two heads** (from an automated review of the
>    pull request, the same day). Between two heads alone, a class the target removed since the
>    branches parted, a breaking update's work (ADR-0084), looks like one the source added, and a
>    merge would put it back. So an entry the source has and the target lacks is brought only when
>    the base lacks it too; one the base has is the target's removal, and the merge goes on as for
>    any other difference, 409 `schema_differs` naming it if the store refuses. Not done: listing the
>    added classes in the merge's answer, which would be a new field, and which a merge into `main`
>    can no longer meet, since only the loader writes a schema and it writes `main`.
>
> **Later change (2026-12-24):** item 5 is settled for a workspace (GitHub issue #398). The remote's
> refusal of the merge takes away the workspace hub's marker, so the next update or push now looks for
> the state itself: a remote branch one commit past the last pushed, that commit carrying
> `Armature-Schema-For`. Only the hub writes the trailer and only the linked installation writes a
> workspace's branch (ADR-0072 decision 3), so the commit is that workspace's own update stopped
> halfway, and it settles at the schema commit as item 2 says (`workspace/merged.ts`,
> `schemaMerge.test.ts`). A push asks the remote's head for it every time, one read more. On any
> other branch the commit stays harmless, as item 5 said.

Annotates ADR-0025 decision 5 (the merge route's work) and ADR-0089 step 11 (where in a merge the
schema is brought). Sits beside ADR-0084, which keeps the breaking update: only `main` is migrated and
other branches are merged first or cut again.

## Context

The loader (`scripts/load_schema.js`) replaces `main`'s schema in one commit. TerminusDB keeps a schema
graph per branch, so every other branch keeps the schema it was made under (check BG1). Its merges
carry instance data only. A branch made before an update takes in `main` while `main` holds no record
of an added class (BG2a), and fails once it does: the store's apply answers 400 "Schema check
failure" (BG2b), which the hub answered as 500 `store_error`. The deployment guide's "Updating to
revision 2026-12-13" reported it from a rehearsal and told an operator to merge branches in progress
first or start new ones. A release that invites people to keep work in an instance cannot leave that
to an operator's care (GitHub issue #368).

The same schema written on the older branch keeps its data (BG3) and lets it take in `main` (BG5); the
write is one commit on the branch (BG4) whose data diff is empty (BG6), and the branch merges back into
`main` afterwards (BG7).

A workspace hub (ADR-0065) pushes to its remote branch with `If-Match`, the last commit it pushed, and
updates from its parent the same way. A commit someone else writes on that remote branch moves its
head, so the next push or update is 412 `precondition_failed`, and nothing today recovers from that
(`workspace/push.ts`; read from the code, not tested). Its local branch keeps the schema it was cloned
with, and its file store checks a Hash id against the class's key from that schema (ADR-0066).

## Decision

1. **A merge brings the source's schema when the source's only extends the target's.** "Only extends"
   means every entry of the target's schema, its context included, appears unchanged in the source's,
   compared with `normalizeSchema` as the export compares them, and the source has at least one entry
   more: an added class or enum. The merge route reads both schemas at the two heads it merges.
2. **It is written as part of the merge, in the target's write queue, just before the merge commit.**
   The merge check writes it on its transient branch before it applies the source there; a merge that
   lands writes it on the target inside `Store.exclusive`, after the target's head is read again and
   before the apply, as one commit authored by whoever merges, its message naming the source commit
   the schema came from. A dry run writes it on the transient branch only. No new permission: it is
   part of a merge whoever may merge may make.
3. **The store's adapter takes it through one narrow method,** `extendSchema`, which refuses any schema
   that does not only extend the branch's own, so no route can replace a branch's schema through it.
   Replacing a schema stays operator work (ADR-0062).
4. **Any other difference stays the store's to refuse, answered as 409 `schema_differs`.** A merge whose
   source's schema changes or removes something in the target's still meets the store's schema check;
   the adapter answers it as 409 `schema_differs` with the target unchanged, never 500. The way out is
   ADR-0084's: merge the branch into its parent first, or cut it again.
5. **A workspace hub's update brings its local branch level.** After its remote merges the parent into
   the workspace's branch, the workspace hub compares its local branch's schema with the remote
   branch's at the merge commit and, when they differ, replaces it, in the branch's write queue, before
   the records the merge brought are written. It is the update's own use of the operator methods (the
   bring-in, ADR-0062, notes of 2026-11-01 and 2026-11-11), not a new one. A push meets no foreign
   commit: the schema commit is followed by the merge commit, which is the head the update records.
6. **The loader keeps writing `main` alone.** A branch nobody merges into is left as it is, and needs
   nothing until it takes in `main`.

## Alternatives considered

- **(a) The loader writes the schema on every branch.** Every branch is level at once and schema
  stays operator work. Turned down because it moves every workspace's remote branch: each would need
  its push and update to accept a commit it did not make, a recovery that does not exist, besides its
  local schema brought level; and it touches branches no one is working on.
- **(c) A clear refusal, and an operator command to bring one branch level.** The least code. Turned
  down because every older branch would wait on an operator before it could take in `main`.
- **Bringing any schema the source has, not only an extension.** Turned down: a changed or removed
  class is a breaking update, migrated on `main` alone and not carried across (ADR-0084 decision 4,
  later change of 2026-12-08).

## Verification

- Platform check BG (`scripts/platform_checks.js`), run 2026-12-23 on 12.0.7: BG1 to BG7 as Context
  says.
- `app/lib/api/schemaMerge.test.ts`, over a scratch database loaded with the seed's schema and a class
  the update adds (built, `DesignNote`; the note above, item 4), besides a workspace made before the update,
  brought level, its update settled when its answer was lost and when the remote stopped after the schema
  commit, a class the target removed not brought back (item 6), and the trailer refused from a client: a branch made before the update takes in `main` once `main` holds a record of the
  class, by a dry run and a merge; the schema commit precedes the merge commit; the branch then merges
  back into `main`; a merge whose source changed a class is 409 `schema_differs`, the target
  unchanged; and `extendSchema` refuses a schema that does not only extend the branch's.

## Consequences

- The warning in `docs/deployment.md` ("Branches made before an update that adds a class cannot take in
  `main`") is replaced by a sentence saying the merge brings the schema.
- A branch's log can hold a schema commit just before a merge commit. Its data diff is empty, so the
  change reads, histories and the event feed see nothing in it (BG6).
- Merges gain two schema reads each, kept small by reading them only at the two heads.
- A breaking update is unchanged: ADR-0084's.

## Related

- ADR-0025 decision 5 (the merge route), ADR-0062 (operator repair outside the API), ADR-0065 and
  ADR-0066 (the workspace hub and its store), ADR-0084 (breaking changes), ADR-0089 (the order of a
  merge's refusals).
- GitHub issues #278 and #368; platform check BG.
