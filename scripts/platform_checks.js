// platform_checks.js
// Probes the TerminusDB behaviors the phases of docs/development-plan.md depend on,
// in a scratch database that is created and deleted by this script. Nothing here
// touches the armature database.
//
// Checks (each prints PASS / FAIL / INFO with the evidence; ADR-NNNN names the
// architecture decision record that relies on it):
//
// Phase 1 checks:
//   A. An abstract class with no properties is a valid inheritance root (ADR-0017 §3)
//   B. Four-level inheritance; a reference typed as the abstract root accepts a
//      leaf instance (ADR-0017 §1)
//   C. @metadata survives schema load and is readable from the schema graph (ADR-0017 §2, ADR-0027)
//   D. Subdocuments: are they returned inline by default, and what does unfold do (ADR-0022)
//   E. A List of subdocuments typed as an abstract subdocument accepts subtypes
//      polymorphically (ADR-0033)
//   F. An Optional single subdocument typed as the abstract accepts a subtype (ADR-0033)
//   G. sys:JSON on a subdocument stores and returns an arbitrary object (ADR-0033)
//   H. A subdocument cannot be inserted as a top-level document (ADR-0022 §2)
//   I. Subdocument IRIs nest under the parent (ADR-0023 context)
//   J. A diff between two commits of one document reports the changed nested option (ADR-0022)
//   K. A class with an explicit @key Random accepts a client-supplied @id on insert, and a
//      second insert under the same @id is rejected while PUT replaces it (ADR-0024)
//   L. Whether a reference field typed to class X rejects an existing document of class Y.
//      Found 2026-10-07: it does not. The store checks that the target exists, not its class.
//      Typed references are documentation and generator input; the API enforces the class
//      (ADR-0006, ADR-0014 and ADR-0017 amended, plan §9).
//
// Phase 2 checks (ADR-0025, ADR-0055), added 2026-10-08:
//   M. Data-version tokens: the form returned on a branch read and on a commit read; a write
//      with the current token succeeds; a write with a stale token is rejected and with what
//      @type; whether a bare commit id is accepted as the token
//   N. /api/history with diff=true returns author, identifier, message, timestamp and a
//      per-commit diff; paging with start/count; the default-branch path form
//   O. A branch created from a commit path starts at that commit with the same identifier;
//      reads at local/commit/<id> return the state then and reject writes; branch listing
//   P. apply as a three-way merge: a clean merge creates a commit on the target carrying
//      commit_info author and message; a conflicting field change is reported, not resolved
//   Q. rebase replays commits and gives them new identifiers; the pre-rebase commit remains
//      readable at its old id (candidate 0036's concern)
//   R. /api/diff between two data versions with no document_id yields the changed document
//      ids; which token forms it accepts (bare id, branch:<id>, branch name)
//   S. /api/log entry shape
//   T. Deleting a branch keeps its commits readable at local/commit/<id>
//   U. A commit can be checked for existence by reading ValidCommit/<id> from the commit graph
//      (local/_commits); a document read at a commit path that does not exist is a 500
//   V. The commit schema has metadata: Optional<sys:JSON> and parent: Optional<Commit>. Can a
//      caller set metadata through the HTTP API (commit_info.metadata on apply; a metadata
//      query parameter on a document write)? If so, ADR-0025's Merge-Source belongs there
//      rather than in a message trailer. Also confirms the merge commit has exactly one parent
//
// Phase 3 checks (ADR-0032), added 2026-10-08:
//   W. Identity resolution needs three store facts: a document can be found by a field value
//      through the HTTP document API (POST with X-HTTP-Method-Override: GET and a query
//      template), so a User can be resolved by externalId; what apply does when both sides
//      inserted a document with the same id and the same fields (a User carried onto a branch
//      and later merged back), and when the fields differ; and whether one write request can
//      carry a list so a User copy and the artifact that references it land in one commit
//   X. The generic write path (plan §4 Phase 3): can a Hash-keyed document be written in a PUT
//      list without an @id; do @capture and @ref work in a POST list and in a PUT list; what do
//      the list forms return (ids?); does POST overwrite=true upsert a list; does the GET `ids`
//      parameter read several documents at once
//
// Phase 4 checks (ADR-0029, ADR-0056), added 2026-10-08:
//   Y. Template queries on a required, an Optional and a Set reference field (the intelligence
//      reads look documents up by what they reference; Graph.where lists and filters the
//      field forms the store cannot query)
//   Z. A conflict on one field is cleared by restoring the base value on the target before
//      apply. Verified for the merge-time coverage recompute that ADR-0056 removed; nothing
//      uses it now
//
// Phase 5 checks (ADR-0028), added 2026-10-18:
//   AA. A Hash key over Optional fields: an Attestation's identity is (subject, fragmentId?,
//      claimRef?, attestedBy). Does the schema load, are absent fields distinguished from each
//      other (fragmentId "b" with no claimRef against claimRef "b" with no fragmentId), and does
//      a PUT of the same key fields replace in place
//   AB. Fragment-level change between two commits (staleness is a read): what the store's diff
//      reports for a one-option edit, which commits the per-document history lists, whether a
//      no-op replace is a change at the store, and whether comparing fragments by fragmentId at
//      two commits survives a reorder and a merge (apply writes a new commit, so a branch commit
//      is not in the target's history)
//
// Phase 6 checks (ADR-0030) and operator repair (ADR-0062), added 2026-10-20:
//   AC. Deleting a document through the document API: refused while another document references
//      it; otherwise a commit with the given author and message, after which the document is
//      still readable at the commit before (an operator repair is a commit, never a rewrite);
//      the store's GET of a missing document is a 200 carrying a 404 envelope in its body
//   AD. Attachment references: a Set of subdocuments declared on an abstract class, added to the
//      schema while instances exist, is inherited by a leaf and round-trips; an enum inside a
//      subdocument; a document written before the field existed reads back without it; a
//      required field weakened to Optional with instances present; a Set of subdocuments inside a
//      List subdocument (an option that is an image with no text); a change to an attachment's
//      hash is a change to the fragment that carries it, and nested subdocument ids regenerate
//      at every depth on replace
//
//   AE. Export and re-import (ADR-0031): the schema graph is readable at a commit; every instance
//      document at a commit comes back in one read with no type given; a branch created with no
//      origin is empty; the exported schema loads into it once the store's own decoration
//      (@max_cardinality "inf" on every Set) is dropped; every exported document posts back in
//      one request with its @id (Hash-keyed records and nested subdocument ids included); the two
//      states compare equal once nested ids are removed
//
// Operator commit marker (ADR-0062), added 2026-10-22:
//   AF. A change made on a transient branch from a target's head and applied onto the target is
//      one commit there carrying the given author and metadata, for an insert and for a delete;
//      the transient commits stay readable by id once their branches are deleted; an apply of
//      an empty diff makes no commit
//
// Connections (the adapter's read retry, removed 2027-01-01 with BH), added 2026-10-25:
//   AG. The store answers a keep-alive request with `Connection: Keep-Alive` and no `Keep-Alive`
//      header naming a timeout, then closes the idle connection after about two seconds; Node's
//      fetch, given no timeout, keeps an idle connection for four, so a request can go out on a
//      connection the store is closing (`UND_ERR_SOCKET`, "other side closed")
//
// Commit messages with trailers (ADR-0065 decision 5, ADR-0067 decision 6), added 2026-10-30:
//   AJ. A multi-line message ending in git-style trailers, sent as the `message` query parameter
//      of a document write as the adapter sends it, comes back byte for byte from /api/log and
//      from /api/history; and what the store does with a trailing newline, CRLF line endings
//      and non-ASCII text
//
// Reads pinned to one commit (the deep review's B1), added 2026-10-31:
//   AM. Which reads accept a commit path: /api/log at local/commit/<id> lists from that commit
//      back; /api/history at a commit path is a 500, so a document's history is read only at a
//      branch and the hub proves its answer belongs to one head by reading the head around it
//
// A database the hub creates (the workspace hub plan's step 2), added 2026-11-01:
//   AN. A workspace hub creates its own store when absent: GET /api/db/admin/<db> tells an absent
//      database (404) from a present one (200); POST creates it once, and again is a 400 naming
//      api:DatabaseAlreadyExists; a new database's main already holds one commit, an InitialCommit
//      by `system` with the default context, so the first mirror of main is not its root
//
// What one write request holds (ADR-0065 decision 5's split rule; the workspace hub plan's
// step 3, push), added 2026-11-01:
//   AL. The store takes the hub's maximum batch, 500 documents and a body near 10 MiB, in one
//      request and one commit, and how long each takes against the push's 60-second remote
//      timeout; @capture and @ref resolve within one list whatever their order, including inside
//      a Hash key's fields; and what the store does above the hub's caps (2000 documents, a
//      20 MiB body), which says whose limit the cap is
//
// A merge checked before it commits (ADR-0025 decision 5, note of 2026-10-30; the workspace hub
// plan's step 4), added 2026-11-01:
//   AK. Whether /api/apply honors a data-version precondition on the target branch, as a
//      document write does (check M): with a stale `TerminusDB-Data-Version` the apply is
//      refused and the target unchanged, with the head's token it lands; and the refusal's
//      error type, so the adapter maps it as it maps a write's
//
// Concurrent writers (ADR-0032 decision 3, note of 2026-11-06; ADR-0025 decision 7), added
// 2026-11-06, when the oidc suite's concurrent first encounters made one person three `User`s:
//   AO. What the store settles among writers sent at once. A stale data version is refused when
//      it is stale on arrival (check M); sent together at one version, whether only one lands,
//      for inserts of different documents and replaces of one document; and whether concurrent
//      inserts of one @id leave one winner and refuse the rest as DocumentIdAlreadyExists.
//      Timing decides the first two, so several rounds. More than one landing is a store defect,
//      terminusdb/terminusdb#2637 (2026-11-07), the fix planned for 12.1.0. Since 2026-11-16 AO1 and
//      AO2 are verdicts (the code review of 2026-11-09's D3, decided): FAIL on the pinned 12.0.7 is
//      the known defect the hub's write queue stands in for, and PASS on a later release is the
//      signal to run writeQueue.test.ts's probes without the queue (ADR-0025 decision 7, notes).
//      Until 2026-12-08 AO2 wrote the same four values every round, so on a store with the fix a
//      replace that changed nothing, 200 and no commit, was counted as a second writer landing
//
// Hash identifiers reproduced (ADR-0066 decision 6; the workspace hub plan's step 6), added
// 2026-11-02:
//   AI. Whether the id the store mints for a Hash-keyed document can be computed from its key
//      fields. A Lexical twin of the same key shows the string the store builds: each value as a
//      full IRI for a reference or an enum, a string or an integer as itself, an absent Optional
//      as the literal `+none+`, joined with `+`, percent-encoded except for the unreserved
//      characters and `!$&'()*,;=@`; the Hash id is the lower-case hexadecimal SHA-256 of that
//      string. Tried with special characters, non-ASCII text, an empty string, an absent field in
//      the middle and at the end, a negative integer, two references (X1's Link) and, for
//      information, a Set in a key (order-independent; empty, it is `+none+` too)
//
// Checks, hooks and gates for plugins (ADR-0070, proposed; its Verification), added 2026-11-12:
//   AP. A requirement-shaped class: a required sys:JSON field and a Hash key over three fields,
//      two of them Optional. The four key combinations are four ids, each AI's formula; a JSON
//      value with every type reads back structurally equal, but its keys come back in an order
//      of the store's own and 1.0 as 1, so a hash of it is over a canonical form; null is
//      refused, an array, a string or a number accepted; a replace swaps the value whole; the
//      store's diff patches inside the value, a list of scalars as CopyList and PatchList, a
//      list of objects as a plain array of positional patches, a form filestore/patch.ts neither
//      emits nor applies; the class and its records survive an export reloaded
//   AQ. A feed derived from the logs: merges recognizable in the log by their metadata, one
//      parent; commits written in turn on three branches read back from each head to a common
//      base, once each by identifier, in the order written by timestamp; a new branch has no
//      commit of its own; a deleted branch's log is gone (the hub deletes only a branch whose
//      head another holds); a commit's stamp is taken as it lands, not as its write begins;
//      what a poll over 25 branches costs
//
// Target alignment (ADR-0071, proposed; its Verification), added 2026-12-09. Check AR, the case
// against an alignment held as an ExternalRef, is the hub's behavior, so it is in the contract
// suite (app/lib/api/intelligence.test.ts, "check AR"):
//   AS. Prototypes of its two classes: an outside target Hash-keyed over two strings, framework
//      and identifier, and an alignment Hash-keyed over two references. The ids the store mints
//      are AI's formula for URIs with /, :, #, ?, & and %, a code and non-ASCII text, and the
//      strings read back as written (AS1); a filter on a required string is the store's, exact
//      (AS2); with the hub's staleness rule over the store's reads, a verdict on an alignment
//      stays Current beside a second alignment of its subject and goes Stale when its judgedHash
//      is replaced (AS3), and a refreshed statementHash on the target leaves it Current (AS4)
//
// A schema migration over kept data (ADR-0084 decisions 4 and 5; its Verification), added
// 2026-12-08. AT to AX are held for docs/knowledge-components-plan.md:
//   AY. MoveClass with instances present. A class no field names is renamed in one operation, its
//      documents keep the key part of their ids, and references held through a parent class follow
//      (AY1). Four things a rename in Armature's schema meets are refused on 12.0.7, and dry_run
//      reports success for the first two: a field typed to the class (AY2), a Hash key over a
//      reference to it (AY3), any operation at all while the schema has a Set with a minimum and no
//      maximum (AY4), and UpcastClassProperty on a reference, a 500 (AY5). As with AO, FAIL on
//      AY2 to AY5 and on AY6a, the whole rename in one migration, is the known state of the pinned
//      release, and PASS on AY6a on a later one is the signal that the sequence below can be one
//      commit (12.1.0-rc6 does, 2026-12-08). The sequence that works is three commits: the
//      fields widened to a parent class and the minimums lifted by a schema write; one migration
//      that sets the Hash classes to Random, moves the class and sets them back; the fields
//      narrowed and the minimums restored by a schema write (AY6). A Hash-keyed record that names a
//      renamed one then has a new id, AI's formula over the new names. What the commit records
//      (AY7), and what a merge does between branches migrated apart, and from one not migrated (AY8).
//      A branch with nothing unmerged at the migration: migrated beside main it conflicts at its next
//      edit, left alone it cannot take main in, cut again from the migrated main it merges (AY9)
//   AZ. A past commit read after a migration, by the requests the adapter sends: the old id at the
//      commit before it, the new id there, the old id at the head; the whole state and the schema
//      at that commit; a document's history on each side of the rename
//
// The renames ADR-0086 proposes (DesignFinding to DesignIssue; its Verification), added 2026-12-09, in
// the migration database:
//   BA. On a record shaped like DesignFinding. MoveClass of an enum a field is typed to is refused on
//      12.0.7 (not_a_class_or_base_type) and dry_run reports success, as AY2 found for a class (BA1;
//      FAIL is the pinned release's known state, PASS on a later one means the enum is renamed in one
//      operation; 12.1.0-rc7 commits it and leaves the stored values the old enum's IRIs, which also
//      fails, terminusdb/terminusdb#2731); MoveClassProperty renames a required string field with documents present (BA2). A
//      cast between enums, or from an enum to a string, loses every value, so on 12.0.7 the enum is
//      renamed in four commits: a migration adding the new enum and an Optional field typed to it, a
//      write copying each value, a migration deleting the old field, renaming the new one and deleting
//      the old enum, and a schema write making the field required (BA3). The class and its text field
//      rename in one migration with a Hash-keyed sign-off rekeyed around the move, whose new id is AI's
//      formula over the new one (BA4)
//
// Removal in place of an ending mark (ADR-0085 open questions 5 and 6), added 2026-12-10, in the
// migration database, after the vendored docs were synced that day (patch-endpoint.md, the 12.0.7
// release note, schema-reference-guide.md's Foreign type, the 12.1 changelog):
//   BB. A DELETE of several ids is checked in the state it leaves: a unit and its placement are
//      refused while a note and a sign-off name the unit, and the unit listed first with everything
//      naming it is one commit (BB1). A required, an Optional, a Set and a Foreign field holding the
//      unit's own IRI each stop a DELETE; a Foreign field holding an IRI under another base and a
//      string do not (BB2). The whole removal (the note's Set rewritten by ForceValue, three Deletes,
//      the note saying why inserted) is one commit through POST /api/patch (BB3). But a patch's
//      Delete removes the edge from every referrer it was not given, a required Foreign field
//      included, refusing only a required reference: FAIL is 12.0.7's state (BB4). The diff
//      endpoint writes a Set change as SwapList, which the patch endpoint answers 500, and a
//      SwapValue of a whole Set conflicts (BB5). The patch endpoint does not hold
//      TerminusDB-Data-Version (BB6, INFO). A string pointer names the removed unit, which is
//      readable at the commit beside it; pointers to ids that never existed are taken; a schema
//      write adds pointer fields with records present (BB7). A removal merges with a Foreign pointer
//      under another base or a string pointer, and not with a Foreign value equal to the removed id,
//      deleted_object_still_referenced (BB8). The removed id's history lists the removal, and the
//      diff across it says Delete, what a workspace reads (BB9). A merge carries a removal into an
//      unchanged main (BB10); a removal against an edit (BB11) and an edit against a removal (BB12)
//      should conflict, which 12.1.0-rc4 fixed for squash apply (#2665), so FAIL is the pinned
//      release's state; a removal against a new reference to the unit on main is refused (BB13)
//   BC. BB13 by the kind of reference and both ways round (ADR-0085, 2026-12-10, after Amos asked
//      how a merge treats a required reference to a removed record): a required field under a
//      Random key (a child naming its parent, ADR-0004), a required field inside a Hash key (a
//      sign-off), an Optional and a Set. A removal merged into a main where a new record names the
//      unit (BC1), and such a record merged into a main that removed it (BC2), should each be
//      refused with main unchanged
//   BE. A typed read of a class the schema lacks is refused, 400 QueryTypeNotFound, never an empty
//      list (BE1), so a hub that reads a new class before the schema is loaded fails rather than
//      finding none; with the class loaded and no document of it, the same read is an empty list
//      (BE2) (ADR-0090 decision 6). BD is promised to a check not yet written: whether a write
//      takes commit metadata on 12.1.0 (ADR-0025, note of 2026-12-10)
//   BF. terminusdb/terminusdb#2675 on a record shaped like AssessmentItem (GitHub issue #277): apply
//      answering success while it drops a document's changes, when the document's List of option
//      subdocuments has a different length on each side. Options added at either end or removed, against
//      a stem edit, another option's edit or a plain field, each merged both ways, with option @ids left
//      out (BF1, the store draws new ones) and echoed from a read (BF2), as clients send either. BF1a and
//      BF2a are the controls: a same-length merge lands both edits, a stem changed on both sides
//      conflicts. BF1b and BF2b PASS when nothing is lost without a conflict; FAIL is 12.0.7's state
//      (found 2026-12-23), the fix being in the 12.1.0 candidates
//   BG. A branch made before a schema update (GitHub issue #278), in a database of its own: the loader
//      replaces `main`'s schema alone, so does a branch made earlier keep the older one (BG1); does it
//      take in `main` while `main` holds no record of the added class (BG2a), and fail once it does
//      (BG2b, the 500 `docs/deployment.md` reports); does the same schema written on the branch, as a
//      loader reaching every branch would, keep its data (BG3) and let it take in `main` (BG5); what the
//      schema commit is in the branch's log (BG4) and in the data diff across it (BG6); and does the
//      branch then merge back into `main` (BG7)
//
// A reused connection (GitHub issue #439; the adapter's fresh connections), added 2027-01-01:
//   BH. On one kept connection the store gives every chunked answer after the first about 40 ms late,
//      against a fresh connection: a listing (BH1a) and a read by id (BH1b), since every answer carrying
//      documents is chunked; a refusal, framed by a Content-Length, is not late (BH2); through fetch,
//      some pooled listings are late and none with `Connection: close` (BH3); the store closes the
//      connection after answering a request that says `Connection: close` (BH4). An answer longer
//      than one segment may not be late (the seed's 2.5 KB listing of objectives was not, 2027-01-01)
//
// Usage: node scripts/platform_checks.js [--keep]
// Env:   TERMINUS_URL, TERMINUS_USER, TERMINUS_PASS (defaults for local dev)

import { createHash } from "node:crypto";
import net from "node:net";

const URL  = process.env.TERMINUS_URL  || "http://localhost:6363";
const USER = process.env.TERMINUS_USER || "admin";
const PASS = process.env.TERMINUS_PASS || "admin";
const DB   = "armature_platform_checks";
// AY and AZ: a database of their own, since a Set with a minimum anywhere in the schema stops every migration (AY4).
const MIGRATION_DB = `${DB}_migration`;
// BG: a database of its own, so its schema updates touch no other check's classes.
const SCHEMA_DB = `${DB}_schema`;
const KEEP = process.argv.includes("--keep");
const AUTH = "Basic " + Buffer.from(`${USER}:${PASS}`).toString("base64");

async function api(method, path, body, extraHeaders = {}) {
  const res = await fetch(`${URL}${path}`, {
    method,
    headers: { Authorization: AUTH, "Content-Type": "application/json", ...extraHeaders },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let json; try { json = JSON.parse(text); } catch { json = text; }
  return { status: res.status, json, dataVersion: res.headers.get("terminusdb-data-version") };
}
const docs   = (q) => `/api/document/admin/${DB}?${q}`;
const commit = (msg) => `author=platform_checks&message=${encodeURIComponent(msg)}`;
const results = [];
function record(id, verdict, evidence) { results.push({ id, verdict, evidence }); console.log(`${verdict.padEnd(4)} ${id}: ${evidence}`); }
const short = (v) => JSON.stringify(v ?? null).slice(0, 300);

const schema = [
  { "@type": "@context", "@base": "terminusdb:///pc/data/", "@schema": "terminusdb:///pc/schema#" },
  // A, B, C: four levels, abstract root with no properties, metadata on every level
  { "@type": "Class", "@id": "L1", "@abstract": [], "@metadata": { armature: { category: "root" } } },
  { "@type": "Class", "@id": "L2", "@abstract": [], "@inherits": "L1", "label": "xsd:string", "@metadata": { armature: { category: "artifact" } } },
  { "@type": "Class", "@id": "L3", "@abstract": [], "@inherits": "L2", "@metadata": { armature: { category: "artifact" } } },
  { "@type": "Class", "@id": "L4", "@inherits": "L3", "@key": { "@type": "Lexical", "@fields": ["label"] }, "extra": "xsd:string", "@metadata": { armature: { category: "artifact" } } },
  { "@type": "Class", "@id": "Note", "@key": { "@type": "Random" }, "subject": { "@type": "Set", "@class": "L1", "@min_cardinality": 1 } },
  { "@type": "Class", "@id": "Artifact", "@key": { "@type": "Random" }, "label": "xsd:string" },
  { "@type": "Class", "@id": "Other", "@key": { "@type": "Random" }, "label": "xsd:string" },
  // Y: a required, an Optional and a Set reference, for the template-query probes
  { "@type": "Class", "@id": "Holder", "@key": { "@type": "Random" }, "one": "Artifact", "many": { "@type": "Set", "@class": "Artifact" }, "maybe": { "@type": "Optional", "@class": "Artifact" } },
  // Y4–Y6: a required and an Optional enum and an Optional string, for the list route's filters
  { "@type": "Enum", "@id": "Tone", "@value": ["Warm", "Cool"] },
  { "@type": "Class", "@id": "Graded", "@key": { "@type": "Random" }, "tone": "Tone",
    "maybeTone": { "@type": "Optional", "@class": "Tone" }, "memo": { "@type": "Optional", "@class": "xsd:string" } },
  // X: a Hash-keyed junction, as Armature's relationship documents are
  { "@type": "Class", "@id": "Link", "@key": { "@type": "Hash", "@fields": ["a", "b"] }, "a": "Artifact", "b": "Artifact", "note": { "@type": "Optional", "@class": "xsd:string" } },
  // D–J: abstract subdocument with typed and generic specializations
  { "@type": "Class", "@id": "Fragment", "@subdocument": [], "@abstract": [], "@key": { "@type": "Random" },
    "fragmentId": "xsd:string", "kind": "xsd:string", "text": { "@type": "Optional", "@class": "xsd:string" } },
  { "@type": "Class", "@id": "ItemOption", "@subdocument": [], "@inherits": "Fragment", "@key": { "@type": "Random" }, "isCorrect": "xsd:boolean" },
  { "@type": "Class", "@id": "GenericFragment", "@subdocument": [], "@inherits": "Fragment", "@key": { "@type": "Random" }, "payload": { "@type": "Optional", "@class": "sys:JSON" } },
  { "@type": "Class", "@id": "Item", "@key": { "@type": "Lexical", "@fields": ["name"] }, "name": "xsd:string",
    "stem": { "@type": "Optional", "@class": "Fragment" },
    "options": { "@type": "List", "@class": "ItemOption" },
    "parts": { "@type": "List", "@class": "Fragment" } },
];

async function main() {
  console.log(`TerminusDB at ${URL}, scratch database ${DB}\n`);
  await api("DELETE", `/api/db/admin/${DB}`);
  let r = await api("POST", `/api/db/admin/${DB}`, { label: "platform checks", comment: "scratch", schema: true });
  if (r.status !== 200) throw new Error(`create db: ${r.status} ${short(r.json)}`);

  // Schema load (A: abstract root with no properties; abstract subdocument with @key)
  r = await api("POST", docs(`graph_type=schema&full_replace=true&${commit("probe schema")}`), schema);
  if (r.status !== 200) {
    record("A", "FAIL", `schema with empty abstract root / abstract subdocument rejected: ${short(r.json)}`);
    throw new Error("schema load failed; see above");
  }
  record("A", "PASS", "schema with an empty abstract root (L1) and an abstract @subdocument (Fragment) loaded");

  // C: metadata survives
  r = await api("GET", docs(`graph_type=schema&id=L4`));
  const meta = r.json?.["@metadata"];
  record("C", meta?.armature?.category === "artifact" ? "PASS" : "FAIL", `schema read of L4 has @metadata ${short(meta)}`);
  r = await api("GET", docs(`graph_type=schema&id=L1`));
  record("C2", r.json?.["@metadata"]?.armature?.category === "root" ? "PASS" : "FAIL", `abstract root L1 @metadata ${short(r.json?.["@metadata"])}`);

  // B: four-level instance, and a Set<L1> reference accepting an L4
  r = await api("POST", docs(commit("insert L4")), { "@type": "L4", label: "leaf", extra: "x" });
  record("B1", r.status === 200 ? "PASS" : "FAIL", `insert L4 (4 levels deep): ${r.status} ${short(r.json)}`);
  r = await api("POST", docs(commit("insert Note")), { "@type": "Note", subject: ["L4/leaf"] });
  record("B2", r.status === 200 ? "PASS" : "FAIL", `Note.subject: Set<L1> accepts an L4 instance: ${r.status} ${short(r.json)}`);
  r = await api("GET", docs(`id=L4/leaf`));
  record("B3", r.json?.label === "leaf" && r.json?.extra === "x" ? "PASS" : "FAIL", `L4 read back with inherited label and own field: ${short(r.json)}`);

  // E, F, G: polymorphic subdocument list, optional abstract subdocument, sys:JSON payload
  const item = {
    "@type": "Item", name: "q1",
    stem: { "@type": "GenericFragment", fragmentId: "stem", kind: "stem", text: "Which is true?" },
    options: [
      { "@type": "ItemOption", fragmentId: "a", kind: "option", text: "Alpha", isCorrect: true },
      { "@type": "ItemOption", fragmentId: "b", kind: "option", text: "Beta", isCorrect: false },
    ],
    parts: [
      { "@type": "ItemOption", fragmentId: "c", kind: "option", text: "Gamma", isCorrect: false },
      { "@type": "GenericFragment", fragmentId: "img1", kind: "image", payload: { src: "x.png", alt: "a picture", box: [1, 2, 3] } },
    ],
  };
  r = await api("POST", docs(commit("insert Item")), item);
  const insertOk = r.status === 200;
  record("E1", insertOk ? "PASS" : "FAIL", `Item with List<Fragment> holding ItemOption + GenericFragment: ${r.status} ${short(r.json)}`);
  const v1 = r.dataVersion;

  // D: default read vs unfold
  r = await api("GET", docs(`id=Item/q1`));
  const def = r.json;
  const inlineDefault = Array.isArray(def?.options) && typeof def.options[0] === "object";
  record("D1", "INFO", `default read: options are ${inlineDefault ? "inline objects" : "references"}; first option = ${short(def?.options?.[0])}`);
  r = await api("GET", docs(`id=Item/q1&unfold=true`));
  const unf = r.json;
  record("D2", "INFO", `unfold=true read: first option = ${short(unf?.options?.[0])}`);
  r = await api("GET", docs(`id=Item/q1&unfold=false`));
  record("D3", "INFO", `unfold=false read: first option = ${short(r.json?.options?.[0])}`);
  const chosen = inlineDefault ? def : unf;
  record("D", inlineDefault || (Array.isArray(unf?.options) && typeof unf.options[0] === "object") ? "PASS" : "FAIL",
    inlineDefault ? "subdocuments return inline by default" : "subdocuments need unfold=true to return inline");

  // E2: both subtypes survive the round trip in the polymorphic list
  const kinds = (chosen?.parts || []).map((p) => p["@type"]);
  record("E2", kinds.join(",") === "ItemOption,GenericFragment" ? "PASS" : "FAIL", `parts @types after round trip: ${kinds.join(",")}`);
  // F: optional abstract single subdocument
  record("F", chosen?.stem?.["@type"] === "GenericFragment" && chosen?.stem?.text === "Which is true?" ? "PASS" : "FAIL", `stem (Optional<Fragment>) round trip: ${short(chosen?.stem)}`);
  // G: sys:JSON payload
  const payload = chosen?.parts?.[1]?.payload;
  record("G", payload?.src === "x.png" && Array.isArray(payload?.box) ? "PASS" : "FAIL", `GenericFragment.payload (sys:JSON) round trip: ${short(payload)}`);
  // I: subdocument IRI nests under parent
  const subId = chosen?.options?.[0]?.["@id"];
  record("I", typeof subId === "string" && subId.startsWith("Item/q1/") ? "PASS" : "INFO", `first option @id = ${subId}`);
  // order preserved
  const texts = (chosen?.options || []).map((o) => o.text).join(",");
  record("E3", texts === "Alpha,Beta" ? "PASS" : "FAIL", `List order preserved: ${texts}`);

  // H: subdocument as a top-level document
  r = await api("POST", docs(commit("insert bare option")), { "@type": "ItemOption", fragmentId: "z", kind: "option", text: "Zeta", isCorrect: false });
  record("H", r.status !== 200 ? "PASS" : "FAIL", `inserting an ItemOption as a top-level document: ${r.status} ${short(r.json)}`);

  // J: replace the item with one option's text changed, diff the two states
  const edited = structuredClone(item);
  edited.options[1].text = "Beta (revised)";
  r = await api("PUT", docs(commit("edit option b")), edited);
  record("J1", r.status === 200 ? "PASS" : "FAIL", `PUT replace of Item with one option text changed: ${r.status} ${short(r.json)}`);
  const v2 = r.dataVersion;
  record("J2", "INFO", `data versions before/after: ${v1} -> ${v2}`);
  if (v1 && v2) {
    r = await api("POST", `/api/diff/admin/${DB}`, { before_data_version: v1, after_data_version: v2, document_id: "Item/q1" });
    const d = JSON.stringify(r.json);
    record("J3", r.status === 200 && d.includes("Beta (revised)") ? "PASS" : "INFO", `diff by data version: ${r.status} ${d.slice(0, 400)}`);
  }
  // J4: subdocument ids stable across the replace?
  r = await api("GET", docs(`id=Item/q1${inlineDefault ? "" : "&unfold=true"}`));
  const subId2 = r.json?.options?.[0]?.["@id"];
  record("J4", "INFO", `first option @id after replace: ${subId2} (${subId2 === subId ? "same" : "changed"} vs before) — Random keys regenerate on replace unless the client echoes @id`);

  // K: client-supplied @id with an explicit Random key
  r = await api("POST", docs(commit("insert with client id")), { "@type": "Artifact", "@id": "Artifact/client-chosen", label: "one" });
  record("K1", r.status === 200 && JSON.stringify(r.json).includes("Artifact/client-chosen") ? "PASS" : "FAIL", `insert with @id under @key Random: ${r.status} ${short(r.json)}`);
  r = await api("POST", docs(commit("insert duplicate id")), { "@type": "Artifact", "@id": "Artifact/client-chosen", label: "two" });
  record("K2", r.status !== 200 ? "PASS" : "FAIL", `second POST under the same @id rejected: ${r.status} ${short(r.json?.["api:error"]?.["@type"] ?? r.json)}`);
  r = await api("PUT", docs(commit("replace by id")), { "@type": "Artifact", "@id": "Artifact/client-chosen", label: "two" });
  record("K3", r.status === 200 ? "PASS" : "FAIL", `PUT replaces under the same @id: ${r.status}`);
  r = await api("POST", docs(commit("insert without id")), { "@type": "Artifact", label: "three" });
  record("K4", "INFO", `insert without @id under @key Random mints: ${short(r.json)}`);
  r = await api("PUT", docs(commit("replace other type")), { "@type": "Note", "@id": "Artifact/client-chosen", subject: ["L4/leaf"] });
  record("K5", "INFO", `PUT a different @type under an existing id: ${r.status} ${short(r.json?.["api:error"]?.["@type"] ?? r.json)} (ADR-0024 wants 409 at the hub)`);

  // L: class of a referenced document
  r = await api("POST", docs(commit("insert Other")), { "@type": "Other", "@id": "Other/x", label: "x" });
  r = await api("POST", docs(commit("wrong class single")), { "@type": "Holder", one: "Other/x", many: [] });
  record("L1", r.status === 200 ? "INFO" : "PASS", `Holder.one (typed Artifact) -> existing Other: ${r.status === 200 ? "ACCEPTED: reference class is not checked" : "rejected " + short(r.json?.["api:error"]?.["@type"])}`);
  r = await api("POST", docs(commit("wrong class set")), { "@type": "Holder", one: "Artifact/client-chosen", many: ["Other/x"] });
  record("L2", r.status === 200 ? "INFO" : "PASS", `Holder.many (Set<Artifact>) containing Other: ${r.status === 200 ? "ACCEPTED: reference class is not checked" : "rejected " + short(r.json?.["api:error"]?.["@type"])}`);
  r = await api("POST", docs(commit("missing ref")), { "@type": "Holder", one: "Artifact/does-not-exist", many: [] });
  record("L3", r.status !== 200 ? "PASS" : "FAIL", `reference to a missing document rejected: ${r.status} ${short(r.json?.["api:error"]?.["api:witnesses"]?.[0]?.["@type"])}`);

  // ---------------------------------------------------------------------------
  // Phase 2: data versions, history, branches, merge, rebase (ADR-0025, ADR-0055)
  // ---------------------------------------------------------------------------
  const at = (ref, q) => `/api/document/admin/${DB}/local/${ref}?${q}`;
  const log = async (branch, count = 20) => (await api("GET", `/api/log/admin/${DB}/local/branch/${branch}?count=${count}`)).json;
  const errType = (res) => res.json?.["api:error"]?.["@type"] ?? res.json?.["@type"] ?? short(res.json);
  const artifact = (label) => ({ "@type": "Artifact", "@id": "Artifact/client-chosen", label });

  // S: log entry shape; M: data-version token forms and optimistic concurrency
  const mainLog = await log("main", 3);
  const headId = mainLog?.[0]?.identifier;
  record("S", Array.isArray(mainLog) && headId && mainLog[0].author && mainLog[0].message && mainLog[0].timestamp ? "PASS" : "FAIL",
    `/api/log entry shape: ${short(mainLog?.[0])}`);
  r = await api("GET", `/api/log/admin/${DB}/local/branch/main?start=1&count=1`);
  record("S2", r.json?.[0]?.identifier === mainLog?.[1]?.identifier ? "PASS" : "FAIL", `/api/log pages with start: start=1&count=1 returns the second entry (${r.json?.[0]?.identifier})`);
  r = await api("GET", at("branch/main", "id=Artifact/client-chosen"));
  const tokMain = r.dataVersion || "";
  record("M1", /^branch:\w+$/.test(tokMain) ? "PASS" : "INFO", `data version on a branch read: ${tokMain}`);
  record("M2", tokMain === `branch:${headId}` ? "PASS" : "INFO", `the branch token's commit equals the log head identifier ${headId}`);
  r = await api("GET", at(`commit/${headId}`, "id=Artifact/client-chosen"));
  record("M3", r.status === 200 ? "PASS" : "FAIL", `read at local/commit/<id>: ${r.status}; data version there: ${r.dataVersion}`);
  r = await api("PUT", at("branch/main", commit("fresh token write")), artifact("three"), { "TerminusDB-Data-Version": tokMain });
  record("M4", r.status === 200 ? "PASS" : "FAIL", `PUT with the current token: ${r.status} -> ${r.dataVersion}`);
  const tokAfter = r.dataVersion || "";
  r = await api("PUT", at("branch/main", commit("stale token write")), artifact("four"), { "TerminusDB-Data-Version": tokMain });
  record("M5", r.status !== 200 ? "PASS" : "FAIL", `PUT with a stale token: ${r.status} ${errType(r)}`);
  r = await api("PUT", at("branch/main", commit("bare id token write")), artifact("four"), { "TerminusDB-Data-Version": tokAfter.replace(/^branch:/, "") });
  record("M6", "INFO", `PUT with a bare commit id as the token: ${r.status} ${r.status === 200 ? "accepted" : errType(r)}`);

  // N: per-document history with diffs
  r = await api("GET", `/api/history/admin/${DB}/local/branch/main?id=Artifact/client-chosen&diff=true`);
  const hist = Array.isArray(r.json) ? r.json : [];
  const h0 = hist[0];
  record("N1", r.status === 200 && h0?.identifier && h0?.author && h0?.message && h0?.timestamp ? "PASS" : "FAIL",
    `/api/history: ${r.status}, ${hist.length} entries; first = ${short({ ...h0, diff: undefined })}`);
  record("N2", h0?.diff ? "PASS" : "FAIL", `diff=true attaches a per-commit diff: ${short(h0?.diff)}`);
  const insertEntry = hist.find((h) => h.message === "insert with client id");
  const ancestorId = insertEntry?.identifier;
  record("N3", JSON.stringify(insertEntry?.diff ?? "").includes("Insert") ? "PASS" : "INFO", `the insert commit's diff is an Insert: ${short(insertEntry?.diff)}`);
  const order = hist.length > 1 && hist[0].timestamp > hist[hist.length - 1].timestamp ? "newest first" : "oldest first or single";
  record("N4", "INFO", `history order: ${order}`);
  r = await api("GET", `/api/history/admin/${DB}?id=Artifact/client-chosen&start=0&count=1`);
  record("N5", r.status === 200 && Array.isArray(r.json) && r.json.length === 1 ? "PASS" : "INFO", `history on the default-branch path with start=0&count=1: ${r.status} ${Array.isArray(r.json) ? r.json.length + " entry" : short(r.json)}`);

  // O: branch from a commit; read at a commit
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/from-commit`, { origin: `admin/${DB}/local/commit/${ancestorId}` });
  record("O1", r.status === 200 ? "PASS" : "FAIL", `branch from a commit path: ${r.status} ${short(r.json)}`);
  const fcHead0 = (await log("from-commit", 1))?.[0]?.identifier;
  record("O2", fcHead0 === ancestorId ? "PASS" : "FAIL", `new branch head ${fcHead0} equals the origin commit ${ancestorId} (ids stable across branch creation)`);
  r = await api("GET", at(`commit/${ancestorId}`, "id=Artifact/client-chosen"));
  record("O3", r.json?.label === "one" ? "PASS" : "FAIL", `read at the ancestor commit returns the state then (label=${r.json?.label}); data version ${r.dataVersion}`);
  r = await api("GET", at("branch/from-commit", "id=Artifact/client-chosen"));
  record("O4", r.json?.label === "one" ? "PASS" : "FAIL", `read on the new branch returns the ancestor state (label=${r.json?.label})`);
  r = await api("PUT", at(`commit/${ancestorId}`, commit("write at commit")), artifact("nope"));
  record("O5", r.status !== 200 ? "PASS" : "FAIL", `write at a commit path rejected: ${r.status} ${errType(r)}`);
  r = await api("GET", `/api/db/admin/${DB}?branches=true`);
  record("O6", "INFO", `branch listing via /api/db/admin/<db>?branches=true: ${r.status} ${short(r.json)}`);

  // P: apply as a three-way merge
  r = await api("POST", at("branch/from-commit", commit("insert on branch")), { "@type": "Artifact", "@id": "Artifact/on-branch", label: "branch-only" });
  const fcHead1 = (await log("from-commit", 1))?.[0]?.identifier;
  const applyUrl = `/api/apply/admin/${DB}/local/branch/main`;
  const mainLabelBefore = (await api("GET", at("branch/main", "id=Artifact/client-chosen"))).json?.label;
  // Which reference forms does apply accept for before_commit / after_commit? Probe commit
  // forms first (an explicit three-way merge against the ancestor), then the documented
  // branch forms (whose semantics the probe then reveals: does main's label revert to the
  // ancestor's "one", i.e. a two-way diff applied, or stay, i.e. a true three-way merge?).
  const info = { author: "merger@example", message: "merge from-commit (clean)" };
  const forms = [
    ["commit path", (id) => `admin/${DB}/local/commit/${id}`, (b) => `admin/${DB}/local/branch/${b}`],
    ["bare id", (id) => id, (b) => b],
    ["commit:<id>", (id) => `commit:${id}`, (b) => `branch:${b}`],
    ["branch:<id>", (id) => `branch:${id}`, (b) => `branch:${b}`],
  ];
  let applyForm = null;
  for (const [name, c] of forms) {
    r = await api("POST", applyUrl, { before_commit: c(ancestorId), after_commit: c(fcHead1), commit_info: info });
    const ok = r.status === 200 && r.json?.["api:status"] === "api:success";
    record("P1", ok ? "PASS" : "INFO", `apply with commit refs as ${name}: ${r.status} ${ok ? "success" : errType(r)}`);
    if (ok) { applyForm = ["commit", name, c]; break; }
  }
  if (!applyForm) {
    for (const [name, , b] of forms) {
      r = await api("POST", applyUrl, { before_commit: b("main"), after_commit: b("from-commit"), commit_info: info });
      const ok = r.status === 200 && r.json?.["api:status"] === "api:success";
      record("P1", ok ? "PASS" : "INFO", `apply with branch refs as ${name}: ${r.status} ${ok ? "success" : errType(r)}`);
      if (ok) { applyForm = ["branch", name, b]; break; }
    }
  }
  const mergeCommit = (await log("main", 1))?.[0];
  record("P2", mergeCommit?.author === "merger@example" && mergeCommit?.message === info.message ? "PASS" : "FAIL", `merge commit on main carries commit_info author and message: ${short({ author: mergeCommit?.author, message: mergeCommit?.message, identifier: mergeCommit?.identifier })}`);
  r = await api("GET", at("branch/main", "id=Artifact/on-branch"));
  record("P3", r.json?.label === "branch-only" ? "PASS" : "FAIL", `merged document readable on main: ${short(r.json)}`);
  const mainLabelAfter = (await api("GET", at("branch/main", "id=Artifact/client-chosen"))).json?.label;
  record("P3b", mainLabelAfter === mainLabelBefore ? "PASS" : "INFO", `main's unrelated change survived the merge: label ${mainLabelBefore} -> ${mainLabelAfter} (${applyForm ? applyForm[0] + " refs as " + applyForm[1] : "no form worked"}); ${mainLabelAfter === "one" ? "REVERTED to the ancestor state: apply applied a two-way diff" : "three-way semantics"}`);
  r = await api("PUT", at("branch/from-commit", commit("edit on branch")), artifact("branch-edit"));
  const fcHead2 = (await log("from-commit", 1))?.[0]?.identifier;
  if (applyForm) {
    const [kind, , f] = applyForm;
    const body = kind === "commit"
      ? { before_commit: f(fcHead1), after_commit: f(fcHead2), commit_info: { ...info, message: "merge from-commit (conflict)" } }
      : { before_commit: f("main"), after_commit: f("from-commit"), commit_info: { ...info, message: "merge from-commit (conflict)" } };
    r = await api("POST", applyUrl, body);
    const conflictBody = JSON.stringify(r.json ?? "");
    record("P4", r.json?.["api:status"] === "api:conflict" || conflictBody.includes("witness") ? "PASS" : "FAIL", `apply with a conflicting field change: HTTP ${r.status} ${conflictBody.slice(0, 600)}`);
  } else {
    record("P4", "FAIL", "skipped: no apply form worked");
  }
  const mainAfterConflict = (await log("main", 1))?.[0]?.identifier;
  record("P5", mainAfterConflict === mergeCommit?.identifier ? "PASS" : "FAIL", `main head unchanged by the rejected merge (${mainAfterConflict})`);

  // Q: rebase rewrites identifiers
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/rb`, { origin: `admin/${DB}/local/branch/main` });
  r = await api("POST", at("branch/rb", commit("rb commit")), { "@type": "Artifact", "@id": "Artifact/rb-doc", label: "rb" });
  const rbBefore = (await log("rb", 1))?.[0];
  r = await api("POST", at("branch/main", commit("main diverges")), { "@type": "Artifact", "@id": "Artifact/main-doc", label: "m" });
  const mainBeforeRebase = (await log("main", 1))?.[0]?.identifier;
  r = await api("POST", `/api/rebase/admin/${DB}/local/branch/rb`, { author: "rebaser@example", rebase_from: `admin/${DB}/local/branch/main` });
  record("Q1", r.status === 200 ? "PASS" : "FAIL", `rebase rb onto main: ${r.status} ${short(r.json)}`);
  const rbAfter = (await log("rb", 5)) || [];
  const rbCommitAfter = rbAfter.find?.((c) => c.message === "rb commit");
  const idChanged = rbCommitAfter && rbCommitAfter.identifier !== rbBefore?.identifier;
  record("Q2", idChanged ? "PASS" : "INFO", `the replayed commit's identifier ${rbBefore?.identifier} -> ${rbCommitAfter?.identifier} (${idChanged ? "changed: rebase rewrites ids" : "unchanged or not found"}); rb log now: ${short(rbAfter.map?.((c) => c.message))}`);
  const mainAfterRebase = (await log("main", 1))?.[0]?.identifier;
  record("Q3", mainAfterRebase === mainBeforeRebase ? "PASS" : "INFO", `main head unchanged by rebasing rb (${mainBeforeRebase} -> ${mainAfterRebase})`);
  r = await api("GET", at(`commit/${rbBefore?.identifier}`, "id=Artifact/rb-doc"));
  record("Q4", r.status === 200 ? "PASS" : "INFO", `the pre-rebase commit is still readable at its old id: ${r.status}`);

  // R: branch-level diff and the token forms it accepts
  r = await api("POST", `/api/diff/admin/${DB}`, { before_data_version: ancestorId, after_data_version: mainAfterRebase });
  const entries = Array.isArray(r.json) ? r.json : [];
  const ids = entries.map((d) => d["@id"] ?? d["@insert"]?.["@id"] ?? d["@delete"]?.["@id"]);
  record("R1", r.status === 200 && ids.length ? "PASS" : "FAIL", `diff between two bare commit ids with no document_id: ${r.status}, ${ids.length} changed documents; ops ${short(entries.map((d) => d["@op"] ?? "(field ops)"))}; ids ${short(ids)}`);
  r = await api("POST", `/api/diff/admin/${DB}`, { before_data_version: `branch:${ancestorId}`, after_data_version: `branch:${mainAfterRebase}` });
  record("R2", r.status === 200 ? "PASS" : "INFO", `diff accepts header-style branch:<id> tokens: ${r.status} ${r.status === 200 ? "" : errType(r)}`);
  r = await api("POST", `/api/diff/admin/${DB}`, { before_data_version: ancestorId, after_data_version: "main", document_id: "Artifact/client-chosen" });
  record("R3", r.status === 200 && r.json?.label ? "PASS" : "INFO", `one document, commit id vs branch name: ${r.status} ${short(r.json)}`);

  // T: deleting a branch keeps its commits
  // DELETE with "Content-Type: application/json" and no body returned 500 on v12.0.7; probe
  // the request shapes until one is accepted.
  const delVariants = [
    ["json content-type, no body", () => api("DELETE", `/api/branch/admin/${DB}/local/branch/from-commit`)],
    ["json content-type, {} body", () => api("DELETE", `/api/branch/admin/${DB}/local/branch/from-commit`, {})],
    ["no content-type, no body", () => fetch(`${URL}/api/branch/admin/${DB}/local/branch/from-commit`, { method: "DELETE", headers: { Authorization: AUTH } }).then(async (res) => ({ status: res.status, json: await res.json().catch(() => null) }))],
  ];
  let delOk = null;
  for (const [name, call] of delVariants) {
    r = await call();
    record("T1", r.status === 200 ? "PASS" : "INFO", `delete branch from-commit (${name}): ${r.status} ${r.status === 200 ? short(r.json) : errType(r)}`);
    if (r.status === 200) { delOk = name; break; }
  }
  if (!delOk) record("T1", "FAIL", "no DELETE request shape was accepted");
  r = await api("DELETE", `/api/branch/admin/${DB}/local/branch/rb`, delOk === "json content-type, {} body" ? {} : undefined);
  record("T1b", r.status === 200 ? "PASS" : "INFO", `delete branch rb (rebased): ${r.status} ${r.status === 200 ? "" : errType(r)}`);
  r = await api("GET", `/api/db/admin/${DB}?branches=true`);
  record("T1c", "INFO", `branches after deletes: ${short(r.json?.branches)}`);
  r = await api("GET", at(`commit/${fcHead2}`, "id=Artifact/client-chosen"));
  record("T2", r.json?.label === "branch-edit" ? "PASS" : "INFO", `a commit only the deleted branch reached is still readable at local/commit/<id>: ${r.status} label=${r.json?.label}`);

  // U: commit existence via the commit graph
  r = await api("GET", `/api/document/admin/${DB}/local/_commits?id=ValidCommit/${fcHead2}`);
  record("U1", r.status === 200 && r.json?.identifier === fcHead2 ? "PASS" : "FAIL", `ValidCommit/<id> from local/_commits: ${r.status} ${short({ identifier: r.json?.identifier, author: r.json?.author, message: r.json?.message })}`);
  r = await api("GET", `/api/document/admin/${DB}/local/_commits?id=ValidCommit/nosuchcommit000`);
  record("U2", r.status === 404 && errType(r) === "api:DocumentNotFound" ? "PASS" : "FAIL", `unknown commit in local/_commits: ${r.status} ${errType(r)}`);
  r = await api("GET", at("commit/nosuchcommit000", "id=Artifact/client-chosen"));
  record("U3", "INFO", `document read at a commit path that does not exist: ${r.status} ${errType(r)} (the hub validates commit ids with U1/U2 first)`);

  // V: commit metadata and parent shape
  r = await api("GET", `/api/document/admin/${DB}/local/_commits?graph_type=schema&id=Commit`);
  record("V1", r.json?.parent?.["@type"] === "Optional" && r.json?.parent?.["@class"] === "Commit" ? "PASS" : "INFO",
    `Commit.parent in the commit-graph schema: ${short(r.json?.parent)}; metadata: ${short(r.json?.metadata)}`);
  const commitDoc = async (id) => (await api("GET", `/api/document/admin/${DB}/local/_commits?id=ValidCommit/${id}`)).json;
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/meta`, { origin: `admin/${DB}/local/branch/main` });
  const metaBase = (await log("main", 1))?.[0]?.identifier;
  r = await api("POST", at("branch/meta", commit("insert on meta")), { "@type": "Artifact", "@id": "Artifact/meta-doc", label: "meta" });
  const metaHead = (await log("meta", 1))?.[0]?.identifier;
  r = await api("POST", applyUrl, { before_commit: metaBase, after_commit: metaHead, commit_info: { author: "merger@example", message: "merge meta", metadata: { "merge-source": metaHead } } });
  const mergeId = (await log("main", 1))?.[0]?.identifier;
  const merge = await commitDoc(mergeId);
  record("V2", r.status === 200 ? (merge?.metadata ? "PASS" : "INFO") : "FAIL",
    `apply with commit_info.metadata: ${r.status}; merge commit metadata = ${short(merge?.metadata)} (${merge?.metadata ? "stored" : "dropped"})`);
  record("V3", typeof merge?.parent === "string" ? "PASS" : "INFO", `the merge commit's parent field: ${short(merge?.parent)} (one parent; source commits not linked)`);
  const mergeLogEntry = (await log("main", 1))?.[0];
  record("V3b", mergeLogEntry?.metadata ? "PASS" : "INFO", `/api/log entry carries metadata: ${short(mergeLogEntry?.metadata)} (${mergeLogEntry?.metadata ? "yes: the hub can read it from the log" : "no: the hub must read ValidCommit/<id>"})`);
  r = await api("GET", `/api/history/admin/${DB}/local/branch/main?id=Artifact/meta-doc&count=1`);
  record("V3c", r.json?.[0]?.metadata ? "PASS" : "INFO", `/api/history entry carries metadata: ${short(r.json?.[0]?.metadata)}`);
  try {
    r = await api("PUT", at("branch/main", `${commit("write with metadata param")}&metadata=${encodeURIComponent(JSON.stringify({ via: "query" }))}`), artifact("meta-write"));
    const writeId = (await log("main", 1))?.[0]?.identifier;
    const written = r.status === 200 ? await commitDoc(writeId) : null;
    record("V4", r.status === 200 ? (written?.metadata ? "PASS" : "INFO") : "INFO",
      `document PUT with a metadata query parameter: ${r.status} ${r.status === 200 ? "" : errType(r)}; commit metadata = ${short(written?.metadata)} (${written?.metadata ? "stored" : "dropped or rejected"})`);
  } catch (e) {
    record("V4", "INFO", `document PUT with a metadata query parameter threw: ${e.message}`);
  }
  await api("DELETE", `/api/branch/admin/${DB}/local/branch/meta`, {});

  // W: identity resolution (ADR-0032)
  const override = { "X-HTTP-Method-Override": "GET" };
  r = await api("POST", at("branch/main", commit("insert w-query")), { "@type": "Artifact", "@id": "Artifact/w-query", label: "w-unique" });
  r = await api("POST", at("branch/main", ""), { type: "Artifact", as_list: true, query: { label: "w-unique" } }, override);
  let found = Array.isArray(r.json) ? r.json : [];
  record("W1", r.status === 200 && found.length === 1 && found[0]?.["@id"] === "Artifact/w-query" ? "PASS" : "INFO",
    `template query via POST + X-HTTP-Method-Override: GET with { type, as_list, query }: ${r.status} ${short(r.json)}; data version ${r.dataVersion}`);
  if (!(r.status === 200 && found.length === 1)) {
    r = await api("POST", at("branch/main", ""), { "@type": "Artifact", as_list: true, query: { label: "w-unique" } }, override);
    found = Array.isArray(r.json) ? r.json : [];
    record("W1b", r.status === 200 && found.length === 1 ? "PASS" : "INFO", `the same with "@type" in place of type: ${r.status} ${short(r.json)}`);
  }
  r = await api("POST", at("branch/main", ""), { type: "Artifact", as_list: true, query: { label: "no-such-label" } }, override);
  record("W1c", r.status === 200 && Array.isArray(r.json) && r.json.length === 0 ? "PASS" : "INFO", `template query with no match: ${r.status} ${short(r.json)}`);
  r = await api("POST", at("branch/main", ""), { type: "Artifact", as_list: true, query: { "@type": "Artifact", label: "w-unique" } }, override);
  record("W1d", r.status === 200 && Array.isArray(r.json) && r.json.length === 1 ? "PASS" : "INFO", `template carrying "@type" itself, no type field: ${r.status} ${short(r.json)}`);

  const wBase = (await log("main", 1))?.[0]?.identifier;
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/w-ident`, { origin: `admin/${DB}/local/branch/main` });
  const same = { "@type": "Artifact", "@id": "Artifact/w-user", label: "same" };
  r = await api("POST", at("branch/main", commit("insert w-user on main")), same);
  r = await api("POST", at("branch/w-ident", commit("insert w-user on w-ident")), same);
  r = await api("POST", at("branch/main", commit("insert w-user2 on main as a")), { "@type": "Artifact", "@id": "Artifact/w-user2", label: "a" });
  r = await api("POST", at("branch/w-ident", commit("insert w-user2 on w-ident as b")), { "@type": "Artifact", "@id": "Artifact/w-user2", label: "b" });
  const wHead = (await log("w-ident", 1))?.[0]?.identifier;
  const wIdentLog = await log("w-ident", 5);
  const wSameHead = wIdentLog?.find((e) => e.message === "insert w-user on w-ident")?.identifier;
  const mainBeforeW2 = (await log("main", 1))?.[0]?.identifier;
  if (applyForm && applyForm[0] === "commit") {
    const f = applyForm[2];
    r = await api("POST", applyUrl, { before_commit: f(wBase), after_commit: f(wSameHead), commit_info: { author: "merger@example", message: "merge identical insert" } });
    const ok = r.status === 200 && r.json?.["api:status"] === "api:success";
    record("W2", ok ? "PASS" : "INFO", `apply of a branch commit that inserted a document main already holds with the same id and fields: ${r.status} ${ok ? "success" : JSON.stringify(r.json ?? "").slice(0, 500)}`);
    const mainAfterW2 = (await log("main", 1))?.[0];
    record("W2b", "INFO", `main head after that apply: ${mainAfterW2?.identifier === mainBeforeW2 ? "unchanged (no commit for an empty patch)" : `new commit ${mainAfterW2?.identifier} "${mainAfterW2?.message}"`}`);
    r = await api("GET", at("branch/main", "id=Artifact/w-user"));
    record("W2c", r.json?.label === "same" ? "PASS" : "FAIL", `Artifact/w-user on main afterwards: ${short(r.json)}`);
    r = await api("POST", applyUrl, { before_commit: f(wSameHead), after_commit: f(wHead), commit_info: { author: "merger@example", message: "merge differing insert" } });
    const conflict = r.json?.["api:status"] === "api:conflict" || JSON.stringify(r.json ?? "").includes("witness");
    record("W2d", conflict ? "PASS" : "INFO", `apply when both sides inserted the same id with different fields (main a, branch b): ${r.status} ${conflict ? "conflict reported" : "accepted"} ${JSON.stringify(r.json ?? "").slice(0, 400)}`);
    r = await api("GET", at("branch/main", "id=Artifact/w-user2"));
    record("W2e", "INFO", `Artifact/w-user2 on main afterwards: label ${r.json?.label}`);
  } else {
    record("W2", "FAIL", "skipped: no commit-ref apply form from P");
  }

  r = await api("POST", at("branch/w-ident", commit("list insert with reference")), [
    { "@type": "Artifact", "@id": "Artifact/w-u2", label: "carried" },
    { "@type": "Holder", "@id": "Holder/w-h", one: "Artifact/w-u2" },
  ]);
  const w3Head = (await log("w-ident", 1))?.[0];
  record("W3", r.status === 200 && w3Head?.message === "list insert with reference" ? "PASS" : "FAIL", `POST of a list whose second document references the first: ${r.status} ${short(r.json)}; head commit "${w3Head?.message}"`);
  r = await api("PUT", at("branch/w-ident", `${commit("list upsert")}&create=true`), [
    { "@type": "Artifact", "@id": "Artifact/w-u2", label: "carried" },
    { "@type": "Holder", "@id": "Holder/w-h2", one: "Artifact/w-u2" },
  ]);
  const w3bHead = (await log("w-ident", 1))?.[0];
  record("W3b", r.status === 200 ? "PASS" : "INFO", `PUT create=true with a list (one unchanged existing document, one new): ${r.status} ${r.status === 200 ? `head "${w3bHead?.message}"` : errType(r)}`);
  r = await api("GET", at("branch/w-ident", "id=Holder/w-h2"));
  record("W3c", r.json?.one === "Artifact/w-u2" ? "PASS" : "INFO", `Holder/w-h2 after the list PUT: ${short(r.json)}`);
  await api("DELETE", `/api/branch/admin/${DB}/local/branch/w-ident`, {});

  // X: the generic write path
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/x-write`, { origin: `admin/${DB}/local/branch/main` });
  const xb = (q) => at("branch/x-write", q);
  r = await api("PUT", xb(`${commit("put list with hash-keyed link")}&create=true`), [
    { "@type": "Artifact", "@id": "Artifact/x-a", label: "xa" },
    { "@type": "Artifact", "@id": "Artifact/x-b", label: "xb" },
    { "@type": "Link", a: "Artifact/x-a", b: "Artifact/x-b", note: "first" },
  ]);
  record("X1", r.status === 200 ? "PASS" : "INFO", `PUT create=true list including a Hash-keyed Link with no @id: ${r.status} ${r.status === 200 ? "" : errType(r)}; response body ${short(r.json)}`);
  r = await api("POST", xb("type=Link&as_list=true"), { type: "Link", as_list: true, query: {} }, override);
  const links = Array.isArray(r.json) ? r.json : [];
  record("X1b", links.length === 1 ? "PASS" : "INFO", `Link documents after that PUT: ${links.length} ${short(links)}`);
  const linkId = links[0]?.["@id"];
  r = await api("PUT", xb(`${commit("put list replacing the link by fields")}&create=true`), [
    { "@type": "Link", a: "Artifact/x-a", b: "Artifact/x-b", note: "second" },
  ]);
  r = await api("POST", xb(""), { type: "Link", as_list: true, query: {} }, override);
  record("X1c", Array.isArray(r.json) && r.json.length === 1 && r.json[0]?.note === "second" && r.json[0]?.["@id"] === linkId ? "PASS" : "INFO", `PUT of the same Hash fields again replaces in place (same id, new note): ${short(r.json)}`);
  r = await api("POST", xb(commit("post list with capture and ref")), [
    { "@type": "Artifact", "@id": "Artifact/x-c", "@capture": "C", label: "xc" },
    { "@type": "Holder", "@id": "Holder/x-h1", one: { "@ref": "C" } },
  ]);
  record("X2", r.status === 200 ? "PASS" : "INFO", `POST list with @capture/@ref: ${r.status} ${r.status === 200 ? "" : errType(r)}; response ${short(r.json)}`);
  r = await api("GET", xb("id=Holder/x-h1"));
  record("X2a", r.json?.one === "Artifact/x-c" ? "PASS" : "INFO", `Holder/x-h1.one resolved through @ref: ${short(r.json)}`);
  r = await api("PUT", xb(`${commit("put list with capture and ref")}&create=true`), [
    { "@type": "Artifact", "@id": "Artifact/x-d", "@capture": "D", label: "xd" },
    { "@type": "Holder", "@id": "Holder/x-h2", one: { "@ref": "D" } },
  ]);
  record("X2b", r.status === 200 ? "PASS" : "INFO", `PUT create=true list with @capture/@ref: ${r.status} ${r.status === 200 ? "" : errType(r)}; response ${short(r.json)}`);
  r = await api("GET", xb("id=Holder/x-h2"));
  record("X2c", r.json?.one === "Artifact/x-d" ? "PASS" : "INFO", `Holder/x-h2.one resolved through @ref under PUT: ${short(r.json)}`);
  r = await api("POST", xb(`${commit("post overwrite list")}&overwrite=true`), [
    { "@type": "Artifact", "@id": "Artifact/x-a", label: "xa2" },
    { "@type": "Artifact", "@id": "Artifact/x-e", label: "xe" },
  ]);
  record("X3", r.status === 200 ? "PASS" : "INFO", `POST overwrite=true list with one existing and one new document: ${r.status} ${r.status === 200 ? "" : errType(r)}; response ${short(r.json)}`);
  r = await api("GET", xb("id=Artifact/x-a"));
  record("X3a", r.json?.label === "xa2" ? "PASS" : "INFO", `Artifact/x-a after POST overwrite: label ${r.json?.label}`);
  r = await api("GET", xb(`ids=${encodeURIComponent(JSON.stringify(["Artifact/x-a", "Artifact/x-e", "Artifact/no-such"]))}&as_list=true`));
  record("X4", r.status === 200 && Array.isArray(r.json) ? "PASS" : "INFO", `GET with ids=[...] (one missing): ${r.status} ${short(r.json)}`);
  r = await api("POST", xb(""), { ids: ["Artifact/x-a", "Artifact/x-e"], as_list: true }, override);
  record("X4b", r.status === 200 && Array.isArray(r.json) && r.json.length === 2 ? "PASS" : "INFO", `POST override with ids in the body: ${r.status} ${short(r.json)}`);
  r = await api("PUT", xb(`${commit("put list where one doc is a wrong-type replace")}&create=true`), [
    { "@type": "Artifact", "@id": "Artifact/x-f", label: "xf" },
    { "@type": "Other", "@id": "Artifact/x-a", label: "clash" },
  ]);
  record("X5", r.status !== 200 ? "PASS" : "INFO", `PUT list where one document's id is held by another type: ${r.status} ${errType(r)}`);
  r = await api("GET", xb("id=Artifact/x-f"));
  record("X5a", r.status === 404 ? "PASS" : "INFO", `the other document in that rejected list was not written (atomic): ${r.status}`);
  await api("DELETE", `/api/branch/admin/${DB}/local/branch/x-write`, {});

  // Y: template queries on reference fields (the Phase 4 intelligence reads look documents up by what they reference)
  r = await api("POST", at("branch/main", commit("y fixtures")), [
    { "@type": "Artifact", "@id": "Artifact/y-a", label: "ya" },
    { "@type": "Artifact", "@id": "Artifact/y-b", label: "yb" },
    { "@type": "Holder", "@id": "Holder/y-h", one: "Artifact/y-a", many: ["Artifact/y-a", "Artifact/y-b"], maybe: "Artifact/y-b" },
    { "@type": "Holder", "@id": "Holder/y-h2", one: "Artifact/y-b", many: [] },
  ]);
  if (r.status !== 200) record("Y", "FAIL", `fixtures: ${r.status} ${errType(r)}`);
  const yq = (query) => api("POST", at("branch/main", ""), { type: "Holder", as_list: true, query }, override);
  r = await yq({ one: "Artifact/y-a" });
  record("Y1", r.status === 200 && Array.isArray(r.json) && r.json.length === 1 && r.json[0]?.["@id"] === "Holder/y-h" ? "PASS" : "INFO", `template on a required reference field: ${r.status} ${short(r.json)}`);
  r = await yq({ maybe: "Artifact/y-b" });
  record("Y2", r.status === 500 ? "PASS" : "INFO", `template on an Optional reference field: ${r.status} ${errType(r)} (PASS records the 500 the hub works around by listing and filtering; a 200 here means the store was fixed and Graph.where can use the template)`);
  r = await yq({ many: "Artifact/y-b" });
  record("Y3", "INFO", `template on a Set reference field with one member as the value: ${r.status} ${short(r.json)}`);
  r = await yq({ many: ["Artifact/y-b"] });
  record("Y3b", "INFO", `template on a Set reference field with an array value: ${r.status} ${short(r.json)}`);

  // Y4–Y6: the same probe on enum and string fields (2026-10-18, for the list route's filters).
  // The store treats an enum as a class, and an Optional enum fails as an Optional reference does.
  r = await api("POST", at("branch/main", commit("y enum fixtures")), [
    { "@type": "Graded", "@id": "Graded/y-g1", tone: "Warm", maybeTone: "Cool", memo: "m" },
    { "@type": "Graded", "@id": "Graded/y-g2", tone: "Cool" },
  ]);
  if (r.status !== 200) record("Y4", "FAIL", `enum fixtures: ${r.status} ${errType(r)}`);
  const gq = (query) => api("POST", at("branch/main", ""), { type: "Graded", as_list: true, query }, override);
  r = await gq({ tone: "Warm" });
  record("Y4", r.status === 200 && r.json?.length === 1 ? "PASS" : "INFO", `template on a required enum field: ${r.status} ${short(r.json)}`);
  r = await gq({ maybeTone: "Cool" });
  record("Y5", r.status === 500 ? "PASS" : "INFO", `template on an Optional enum field: ${r.status} ${errType(r)} (PASS records the 500 the list route works around by filtering in the hub)`);
  r = await gq({ memo: "m" });
  record("Y6", r.status === 200 && r.json?.length === 1 ? "PASS" : "INFO", `template on an Optional string field: ${r.status} ${short(r.json)}`);

  // Z: a conflict on one field, resolved by restoring the base value on the target before apply
  // (verified for the merge recompute ADR-0029 decision 6 called for; ADR-0056 removed stored
  // coverage and that recompute, so nothing uses this now; kept as a fact about apply).
  r = await api("POST", at("branch/main", commit("z base")), { "@type": "Artifact", "@id": "Artifact/z", label: "base" });
  const zBase = (await log("main", 1))?.[0]?.identifier;
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/z-src`, { origin: `admin/${DB}/local/branch/main` });
  r = await api("PUT", at("branch/z-src", commit("z source change")), { "@type": "Artifact", "@id": "Artifact/z", label: "source" });
  const zSrc = (await log("z-src", 1))?.[0]?.identifier;
  r = await api("PUT", at("branch/main", commit("z target change")), { "@type": "Artifact", "@id": "Artifact/z", label: "target" });
  r = await api("POST", at("branch/main", commit("z target other doc")), { "@type": "Artifact", "@id": "Artifact/z-other", label: "kept" });
  r = await api("POST", applyUrl, { before_commit: zBase, after_commit: zSrc, commit_info: { author: "merger@example", message: "z merge (expect conflict)" } });
  record("Z1", r.status === 409 ? "PASS" : "INFO", `apply when both sides changed Artifact/z.label: ${r.status} ${errType(r)}`);
  r = await api("PUT", at("branch/main", commit("z restore base value")), { "@type": "Artifact", "@id": "Artifact/z", label: "base" });
  r = await api("POST", applyUrl, { before_commit: zBase, after_commit: zSrc, commit_info: { author: "merger@example", message: "z merge after restore" } });
  record("Z2", r.status === 200 ? "PASS" : "INFO", `apply after the target restored the base value: ${r.status} ${r.status === 200 ? "" : errType(r)}`);
  r = await api("GET", at("branch/main", "id=Artifact/z"));
  const zOther = (await api("GET", at("branch/main", "id=Artifact/z-other"))).json;
  record("Z3", r.json?.label === "source" && zOther?.label === "kept" ? "PASS" : "INFO", `after the merge: Artifact/z.label=${r.json?.label} (source wins), Artifact/z-other.label=${zOther?.label} (target's other work kept)`);
  await api("DELETE", `/api/branch/admin/${DB}/local/branch/z-src`, {});

  // AA: a Hash key over Optional fields (ADR-0028). If an absent field hashed as an empty string,
  // "fragmentId b, no claimRef" and "no fragmentId, claimRef b" would be one document.
  const idOf = (j) => (Array.isArray(j) ? String(j[0]).replace("terminusdb:///pc/data/", "") : short(j));
  r = await api("POST", docs(`graph_type=schema&${commit("aa: Hash key over Optional fields")}`), {
    "@type": "Class", "@id": "Attest", "@key": { "@type": "Hash", "@fields": ["subject", "fragmentId", "claimRef", "attestedBy"] },
    subject: "Artifact", attestedBy: "Other", verdict: "xsd:string",
    fragmentId: { "@type": "Optional", "@class": "xsd:string" }, claimRef: { "@type": "Optional", "@class": "xsd:string" },
  });
  record("AA1", r.status === 200 ? "PASS" : "FAIL", `a class whose Hash key includes two Optional fields: ${r.status} ${r.status === 200 ? "" : errType(r)}`);
  if (r.status === 200) {
    await api("POST", at("branch/main", commit("aa fixtures")), [
      { "@type": "Artifact", "@id": "Artifact/aa", label: "aa" },
      { "@type": "Other", "@id": "Other/aa", label: "reviewer" },
    ]);
    const aaBase = { "@type": "Attest", subject: "Artifact/aa", attestedBy: "Other/aa", verdict: "Affirmed" };
    const variants = {
      neither: {}, fragment: { fragmentId: "b" }, claim: { claimRef: "b" }, both: { fragmentId: "b", claimRef: "b" },
      xy: { fragmentId: "x", claimRef: "y" }, yx: { fragmentId: "y", claimRef: "x" },
    };
    const aaIds = {};
    for (const [name, extra] of Object.entries(variants)) {
      r = await api("POST", at("branch/main", commit(`aa insert ${name}`)), { ...aaBase, ...extra });
      aaIds[name] = r.status === 200 ? idOf(r.json) : `${r.status} ${errType(r)}`;
    }
    const all = Object.values(aaIds);
    record("AA2", all.every((i) => i.startsWith("Attest/")) && new Set(all).size === all.length ? "PASS" : "FAIL",
      `six combinations of present and absent optional key fields get six ids: ${short(aaIds)}`);
    record("AA3", aaIds.fragment !== aaIds.claim && aaIds.xy !== aaIds.yx ? "PASS" : "FAIL",
      `an absent field is not confused with another field's value (fragment ${aaIds.fragment} vs claim ${aaIds.claim})`);
    r = await api("POST", at("branch/main", commit("aa insert neither again")), { ...aaBase, verdict: "Declined" });
    record("AA4", r.status !== 200 ? "PASS" : "FAIL", `POST of the same key fields again is refused: ${r.status} ${errType(r)}`);
    r = await api("PUT", at("branch/main", `${commit("aa re-attest neither")}&create=true`), [{ ...aaBase, verdict: "Declined" }]);
    const aaAfter = (await api("POST", at("branch/main", ""), { type: "Attest", as_list: true, query: {} }, override)).json;
    const neither = Array.isArray(aaAfter) ? aaAfter.find((d) => d["@id"] === aaIds.neither) : undefined;
    record("AA5", r.status === 200 && aaAfter?.length === 6 && neither?.verdict === "Declined" && neither?.fragmentId === undefined ? "PASS" : "FAIL",
      `PUT create=true with no @id and both optional fields absent replaces that document in place: ${r.status}; ${aaAfter?.length} Attest documents; ${short(neither)}`);
  }

  // AB: fragment-level change between two commits (ADR-0028 staleness). Subdocument @ids regenerate
  // on replace (J4), so fragments are compared by fragmentId with @id removed.
  const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join(",")}]`
    : v && typeof v === "object" ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}`
    : JSON.stringify(v));
  const fragmentsOf = (doc) => Object.fromEntries([doc?.stem, ...(doc?.options ?? []), ...(doc?.parts ?? [])]
    .filter(Boolean).map(({ "@id": _id, ...f }) => [f.fragmentId, canon(f)]));
  const changedFragments = (before, after) => {
    const a = fragmentsOf(before), b = fragmentsOf(after);
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]).sort();
  };
  const readAt = async (commitId, id) => (await api("GET", at(`commit/${commitId}`, `id=${id}`))).json;
  const head = async (branch) => (await log(branch, 1))?.[0]?.identifier;
  const abOption = (fragmentId, text, isCorrect) => ({ "@type": "ItemOption", fragmentId, kind: "option", text, isCorrect });
  const abItem = (options) => ({ "@type": "Item", name: "ab", options, parts: [] });
  const abA_ = abOption("a", "Alpha", true), abB_ = abOption("b", "Beta", false), abB2 = abOption("b", "Beta (revised)", false);

  r = await api("POST", at("branch/main", commit("ab item")), abItem([abA_, abB_]));
  const abBase = await head("main");
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/ab-br`, { origin: `admin/${DB}/local/branch/main` });
  r = await api("POST", at("branch/ab-br", commit("ab A: a write that does not touch the item")), { "@type": "Artifact", "@id": "Artifact/ab-other", label: "o" });
  const abA = await head("ab-br");
  r = await api("PUT", at("branch/ab-br", commit("ab B: revise option b")), abItem([abA_, abB2]));
  const abB = await head("ab-br");

  r = await api("POST", `/api/diff/admin/${DB}`, { before_data_version: abA, after_data_version: abB, document_id: "Item/ab" });
  const abDiff = JSON.stringify(r.json);
  record("AB1", "INFO", `the store's diff for a one-option edit ${abDiff.includes("Alpha") ? "also carries the unchanged option a" : "carries only option b"}: ${r.status} ${abDiff.slice(0, 400)}`);
  const atA = await readAt(abA, "Item/ab"), atB = await readAt(abB, "Item/ab");
  const ab2 = changedFragments(atA, atB);
  record("AB2", ab2.join(",") === "b" ? "PASS" : "FAIL", `fragments changed between A and B, compared by fragmentId without @id: [${ab2}]`);

  r = await api("GET", `/api/history/admin/${DB}/local/branch/ab-br?id=Item/ab`);
  const abHist = Array.isArray(r.json) ? r.json.map((h) => h.identifier) : [];
  record("AB3", abHist.includes(abB) && !abHist.includes(abA) ? "PASS" : "INFO",
    `per-document history lists only the commits that touched the item: ${abHist.length} entries, B ${abHist.includes(abB) ? "in" : "absent"}, A ${abHist.includes(abA) ? "in" : "absent"}`);

  r = await api("PUT", at("branch/ab-br", commit("ab C: replace with identical content")), abItem([abA_, abB2]));
  const abC = await head("ab-br");
  const abHistC = ((await api("GET", `/api/history/admin/${DB}/local/branch/ab-br?id=Item/ab`)).json ?? []).map((h) => h.identifier);
  const atC = await readAt(abC, "Item/ab");
  record("AB4", "INFO", `a replace with identical content: head ${abC === abB ? "unchanged (no commit)" : "moved"}; item history ${abHistC.includes(abC) ? "lists it" : "does not list it"}; option b @id ${atB?.options?.[1]?.["@id"] === atC?.options?.[1]?.["@id"] ? "kept" : "regenerated"}; fragments changed [${changedFragments(atB, atC)}]`);

  r = await api("PUT", at("branch/ab-br", commit("ab D: reorder the options")), abItem([abB2, abA_]));
  const abD = await head("ab-br");
  const atD = await readAt(abD, "Item/ab");
  record("AB5", changedFragments(atC, atD).length === 0 ? "PASS" : "INFO",
    `a reorder changes no fragment's content when compared by fragmentId: [${changedFragments(atC, atD)}] (order is the item's, not the fragment's)`);

  r = await api("POST", `/api/apply/admin/${DB}/local/branch/main`, { before_commit: abBase, after_commit: abD, commit_info: { author: "merger@example", message: "ab merge" } });
  const abMerge = await head("main");
  await api("DELETE", `/api/branch/admin/${DB}/local/branch/ab-br`, {});
  const mainHist = ((await api("GET", `/api/history/admin/${DB}/local/branch/main?id=Item/ab`)).json ?? []).map((h) => h.identifier);
  record("AB6", r.status === 200 && !mainHist.includes(abB) ? "PASS" : "INFO",
    `after apply, main's history of the item lacks the branch commit B: apply ${r.status}; main history ${short(mainHist)}; B ${abB}`);
  const atAAfter = await readAt(abA, "Item/ab"), atMain = await readAt(abMerge, "Item/ab");
  const ab7 = changedFragments(atAAfter, atMain);
  record("AB7", atAAfter?.name === "ab" && ab7.join(",") === "b" ? "PASS" : "FAIL",
    `after the merge and the branch's deletion, A is still readable and the comparison A to main's head reports [${ab7}]`);


  // ---------------------------------------------------------------------------
  // Phase 6 (ADR-0030) and operator repair (ADR-0062), added 2026-10-20
  // ---------------------------------------------------------------------------
  // AC: a document delete is a commit. Other/x is referenced by a Holder (check L1).
  r = await api("DELETE", docs(`${commit("ac delete a referenced document")}&id=Other/x`));
  record("AC1", r.status !== 200 ? "PASS" : "INFO",
    `DELETE of Other/x while a Holder references it: ${r.status === 200 ? "ACCEPTED, the reference now dangles" : "refused " + r.status + " " + short(r.json?.["api:error"]?.["@type"] ?? r.json)}`);
  r = await api("POST", docs(commit("ac insert a loose document")), { "@type": "Other", "@id": "Other/ac-loose", label: "loose" });
  const acBefore = await head("main");
  r = await api("DELETE", docs(`author=operator-probe&message=${encodeURIComponent("ac repair: remove a document written by mistake")}&id=Other/ac-loose`));
  const acHead = (await log("main", 1))?.[0];
  record("AC2", r.status === 204 && acHead?.author === "operator-probe" && acHead?.identifier !== acBefore ? "PASS" : "FAIL",
    `DELETE of an unreferenced document is a commit: ${r.status}; head author ${acHead?.author}, message ${short(acHead?.message)}`);
  r = await api("GET", docs(`id=Other/ac-loose`));
  // The store answers a GET of a missing document with HTTP 200 whose body is a 404 envelope
  // (a "Status: 404" line, then api:DocumentNotFound JSON); the adapter reads the body, not the status.
  const acGone = r.status !== 200 || (typeof r.json === "string" && r.json.includes("api:DocumentNotFound"));
  const acAt = await readAt(acBefore, "Other/ac-loose");
  record("AC3", acGone && acAt?.label === "loose" ? "PASS" : "FAIL",
    `after the delete the document is ${acGone ? "gone from the branch" : "still on the branch"} and ${acAt?.label === "loose" ? "readable" : "not readable"} at the commit before`);
  record("AC4", "INFO", `a GET of the deleted document answers HTTP ${r.status} with ${typeof r.json === "string" ? "a 404 envelope in the body: " + r.json.slice(0, 60).replace(/\n/g, " ") : short(r.json)}`);

  // AD: attachment references (ADR-0030). The schema gains an enum, a subdocument class and a
  // Set of it on the abstract L2 and on Fragment, and L4.extra is weakened, with instances present.
  const adSchema = schema.map((e) => {
    if (e["@id"] === "L2") return { ...e, attachments: { "@type": "Set", "@class": "Att" } };
    if (e["@id"] === "L4") return { ...e, extra: { "@type": "Optional", "@class": "xsd:string" } };
    if (e["@id"] === "Fragment") return { ...e, attachments: { "@type": "Set", "@class": "Att" } };
    return e;
  }).concat([
    { "@type": "Enum", "@id": "StoreKind", "@value": ["S3", "Git", "Other"] },
    { "@type": "Class", "@id": "Att", "@subdocument": [], "@key": { "@type": "Random" },
      "store": "StoreKind", "hash": "xsd:string", "revision": { "@type": "Optional", "@class": "xsd:string" } },
  ]);
  r = await api("POST", docs(`graph_type=schema&full_replace=true&${commit("ad schema")}`), adSchema);
  record("AD0", r.status === 200 ? "PASS" : "FAIL",
    `schema reloaded with instances present (Set<Att> on abstract L2 and on Fragment, L4.extra weakened to Optional, a new enum and subdocument): ${r.status} ${r.status === 200 ? "" : short(r.json?.["api:error"]?.["@type"] ?? r.json)}`);
  const att = (hash, extra = {}) => ({ "@type": "Att", store: "Git", hash, ...extra });
  r = await api("POST", docs(commit("ad L4 with attachments")), { "@type": "L4", label: "ad-leaf", extra: "y", attachments: [att("h1", { revision: "r1" }), att("h2")] });
  record("AD1", r.status === 200 ? "PASS" : "FAIL", `insert L4 with two Att subdocuments through the Set inherited from L2: ${r.status} ${r.status === 200 ? "" : short(r.json)}`);
  r = await api("GET", docs(`id=L4/ad-leaf`));
  const adAtts = Array.isArray(r.json?.attachments) ? r.json.attachments : [];
  const adStores = adAtts.map((a) => a.store).sort().join(",");
  record("AD2", adAtts.length === 2 && adStores === "Git,Git" && adAtts.every((a) => a["@type"] === "Att") ? "PASS" : "FAIL",
    `read back: ${adAtts.length} attachments inline, enum values [${adStores}], first @id ${short(adAtts[0]?.["@id"])}`);
  r = await api("GET", docs(`id=L4/leaf`));
  const adHasField = r.json && Object.prototype.hasOwnProperty.call(r.json, "attachments");
  record("AD3", r.status === 200 && !adHasField ? "PASS" : "INFO",
    `an L4 written before the field existed reads back ${adHasField ? "with attachments = " + short(r.json.attachments) : "with no attachments field"}`);
  r = await api("POST", docs(commit("ad L4 without extra")), { "@type": "L4", label: "ad-noextra" });
  record("AD4", r.status === 200 ? "PASS" : "FAIL", `insert L4 without the weakened field: ${r.status} ${r.status === 200 ? "" : short(r.json)}`);
  const adItem = { "@type": "Item", name: "ad", options: [
    { "@type": "ItemOption", fragmentId: "pic", kind: "option", isCorrect: true, attachments: [att("h3", { revision: "r3" })] },
    { "@type": "ItemOption", fragmentId: "b", kind: "option", text: "Beta", isCorrect: false } ], parts: [] };
  r = await api("POST", docs(commit("ad item with an image option")), adItem);
  const adInsert = r.status;
  r = await api("GET", docs(`id=Item/ad`));
  const pic = r.json?.options?.[0];
  record("AD5", adInsert === 200 && pic?.attachments?.[0]?.hash === "h3" && pic?.text === undefined ? "PASS" : "FAIL",
    `an option with an attachment and no text, a Set of subdocuments inside a List subdocument: insert ${adInsert}; read back ${short(pic)}`);
  const deepCanon = (v) => Array.isArray(v) ? `[${v.map(deepCanon).join(",")}]`
    : v && typeof v === "object" ? `{${Object.keys(v).filter((k) => k !== "@id").sort().map((k) => `${JSON.stringify(k)}:${deepCanon(v[k])}`).join(",")}}`
    : JSON.stringify(v);
  const adHead1 = await head("main");
  r = await api("PUT", docs(commit("ad no-op replace")), adItem);
  const adHead2 = await head("main");
  const adAt1 = await readAt(adHead1, "Item/ad"), adAt2 = await readAt(adHead2, "Item/ad");
  const adNestedId = (d) => d?.options?.[0]?.attachments?.[0]?.["@id"];
  record("AD6", deepCanon(adAt1) === deepCanon(adAt2) ? "PASS" : "FAIL",
    `a no-op replace: nested attachment @id ${adNestedId(adAt1) === adNestedId(adAt2) ? "kept" : "regenerated"} (${short(adNestedId(adAt2))}); equal once @id is removed at every depth: ${deepCanon(adAt1) === deepCanon(adAt2)}`);
  const adItem2 = structuredClone(adItem); adItem2.options[0].attachments[0].hash = "h3-new";
  r = await api("PUT", docs(commit("ad a new revision of the image")), adItem2);
  const adHead3 = await head("main");
  const adAt3 = await readAt(adHead3, "Item/ad");
  const adChanged = (adAt2?.options ?? []).filter((o, i) => deepCanon(o) !== deepCanon(adAt3?.options?.[i])).map((o) => o.fragmentId);
  record("AD7", adChanged.join(",") === "pic" ? "PASS" : "FAIL", `changing an attachment's hash changes exactly the fragment that carries it: [${adChanged}]`);

  // AE: export and re-import (ADR-0031).
  const aeHead = await head("main");
  r = await api("GET", `/api/document/admin/${DB}/local/commit/${aeHead}?graph_type=schema&as_list=true`);
  const aeSchema = Array.isArray(r.json) ? r.json : [];
  record("AE1", r.status === 200 && aeSchema.some((e) => e["@type"] === "@context") && aeSchema.some((e) => e["@id"] === "Att") ? "PASS" : "FAIL",
    `schema graph read at a commit: ${r.status}, ${aeSchema.length} entries, with @context ${aeSchema.some((e) => e["@type"] === "@context")}`);
  r = await api("GET", `/api/document/admin/${DB}/local/commit/${aeHead}?as_list=true`);
  const aeDocs = Array.isArray(r.json) ? r.json : [];
  record("AE2", r.status === 200 && aeDocs.length > 5 ? "PASS" : "FAIL",
    `every instance document at a commit in one read, no type given: ${r.status}, ${aeDocs.length} documents, types ${short([...new Set(aeDocs.map((d) => d["@type"]))])}`);
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/ae-empty`, {});
  record("AE3", r.status === 200 ? "PASS" : "FAIL", `create a branch with no origin: ${r.status} ${r.status === 200 ? "" : short(r.json)}`);
  r = await api("GET", at("branch/ae-empty", "as_list=true"));
  const aeEmptyDocs = Array.isArray(r.json) ? r.json : null;
  const aeEmptySchema = await api("GET", at("branch/ae-empty", "graph_type=schema&as_list=true"));
  record("AE4", "INFO", `the new branch holds ${aeEmptyDocs ? aeEmptyDocs.length + " documents" : "an unreadable instance graph: " + short(r.json)} and a schema graph of ${Array.isArray(aeEmptySchema.json) ? aeEmptySchema.json.length + " entries" : short(aeEmptySchema.json)}`);
  // The store decorates every Set it returns with @max_cardinality "inf", which it then refuses
  // to load (api:BadCast nonNegativeInteger). An export normalizes the schema it emits.
  r = await api("POST", at("branch/ae-empty", `graph_type=schema&full_replace=true&${commit("ae schema as read")}`), aeSchema);
  record("AE5a", r.status !== 200 ? "INFO" : "INFO", `the schema exactly as the store returned it ${r.status === 200 ? "loads" : "does not load: " + r.status + " " + short(r.json?.["api:error"]?.["@type"]) + " on " + short(r.json?.["api:error"]?.["api:document"]?.["@id"])}`);
  const aeNormal = aeSchema.map((e) => {
    const out = {};
    for (const [k, v] of Object.entries(e)) {
      out[k] = v && typeof v === "object" && !Array.isArray(v) && v["@max_cardinality"] === "inf"
        ? Object.fromEntries(Object.entries(v).filter(([kk]) => kk !== "@max_cardinality")) : v;
    }
    return out;
  });
  r = await api("POST", at("branch/ae-empty", `graph_type=schema&full_replace=true&${commit("ae schema")}`), aeNormal);
  record("AE5", r.status === 200 ? "PASS" : "FAIL", `the exported schema loads into the empty branch once @max_cardinality "inf" is dropped: ${r.status} ${r.status === 200 ? "" : short(r.json)}`);
  r = await api("POST", at("branch/ae-empty", commit("ae import")), aeDocs);
  record("AE6", r.status === 200 ? "PASS" : "FAIL",
    `every exported document posted back in one request with its @id, Hash-keyed records and nested subdocument ids included: ${r.status} ${r.status === 200 ? "" : short(r.json?.["api:error"] ?? r.json)}`);
  r = await api("GET", at("branch/ae-empty", "as_list=true"));
  const aeBack = Array.isArray(r.json) ? r.json : [];
  const aeIndex = (list) => Object.fromEntries(list.map((d) => [d["@id"], deepCanon(d)]));
  const aeA = aeIndex(aeDocs), aeB = aeIndex(aeBack);
  const aeDiff = [...new Set([...Object.keys(aeA), ...Object.keys(aeB)])].filter((k) => aeA[k] !== aeB[k]);
  const aeNestedKept = JSON.stringify(aeBack) === JSON.stringify(aeDocs);
  record("AE7", aeBack.length === aeDocs.length && aeDiff.length === 0 ? "PASS" : "FAIL",
    `read back ${aeBack.length} of ${aeDocs.length} documents; differing once nested @ids are removed: ${aeDiff.length} ${short(aeDiff.slice(0, 5))}; byte-identical including nested ids: ${aeNestedKept}`);
  await api("DELETE", `/api/branch/admin/${DB}/local/branch/ae-empty`, {});

  // AF: the operator commit marker (ADR-0062). The document API ignores commit metadata (V4) and
  // apply stores it (V2), so a repair is made on a transient branch cut at the target's head and
  // applied onto the target as one commit with the marker.
  const afBranch = (name, origin) => api("POST", `/api/branch/admin/${DB}/local/branch/${name}`, { origin: `admin/${DB}/local/${origin}` });
  const afApply = (base, source, message, metadata) =>
    api("POST", `/api/apply/admin/${DB}/local/branch/af-target`, { before_commit: base, after_commit: source, commit_info: { author: "operator-probe", message, metadata } });
  const afMarker = (rulesSkipped) => ({ armature: { operator: { tool: "probe", rulesSkipped } } });
  await afBranch("af-target", "branch/main");
  const afBase1 = await head("af-target");
  await afBranch("af-tx1", `commit/${afBase1}`);
  await api("POST", at("branch/af-tx1", commit("af insert on the transient branch")), { "@type": "Artifact", "@id": "Artifact/af-doc", label: "af" });
  const afTx1 = await head("af-tx1");
  r = await afApply(afBase1, afTx1, "af operator insert", afMarker(false));
  const afHead1 = (await log("af-target", 1))?.[0];
  const afDoc = (await api("GET", at("branch/af-target", "id=Artifact/af-doc"))).json;
  record("AF1", r.status === 200 && afHead1?.author === "operator-probe" && afHead1?.metadata?.armature?.operator?.rulesSkipped === false && afDoc?.label === "af" ? "PASS" : "FAIL",
    `an insert applied from a transient branch: ${r.status}; target head author ${afHead1?.author}, metadata ${short(afHead1?.metadata)}; document on the target: ${afDoc?.label === "af" ? "yes" : "no"}`);
  await afBranch("af-tx2", `commit/${afHead1?.identifier}`);
  await api("DELETE", at("branch/af-tx2", `${commit("af delete on the transient branch")}&id=Artifact/af-doc`));
  const afTx2 = await head("af-tx2");
  r = await afApply(afHead1?.identifier, afTx2, "af operator delete", afMarker(true));
  const afHead2 = (await log("af-target", 1))?.[0];
  const afAfter = (await api("GET", at("branch/af-target", "id=Artifact/af-doc"))).json;
  const afDeleted = typeof afAfter === "string" ? afAfter.includes("api:DocumentNotFound") : afAfter?.["@type"] !== "Artifact";
  record("AF2", r.status === 200 && afHead2?.metadata?.armature?.operator?.rulesSkipped === true && afHead2?.identifier !== afHead1?.identifier && afDeleted ? "PASS" : "FAIL",
    `a delete applied from a transient branch: ${r.status}; a new head with metadata ${short(afHead2?.metadata)}; document ${afDeleted ? "gone" : "still there"} on the target`);
  await api("DELETE", `/api/branch/admin/${DB}/local/branch/af-tx1`, {});
  await api("DELETE", `/api/branch/admin/${DB}/local/branch/af-tx2`, {});
  const afOrphans = await Promise.all([afTx1, afTx2].map(commitDoc));
  record("AF3", afOrphans.every((c) => c?.["@type"] === "ValidCommit") ? "PASS" : "INFO",
    `the transient commits once their branches are deleted: ${afOrphans.map((c) => c?.["@type"] ?? "missing").join(", ")} (readable by id, on no branch)`);
  r = await afApply(afHead2?.identifier, afHead2?.identifier, "af empty", afMarker(false));
  const afHead3 = await head("af-target");
  record("AF4", r.status === 200 && afHead3 === afHead2?.identifier ? "PASS" : "INFO",
    `apply of an empty diff: ${r.status}; ${afHead3 === afHead2?.identifier ? "no commit made" : "a commit was made: " + afHead3}`);
  await api("DELETE", `/api/branch/admin/${DB}/local/branch/af-target`, {});

  // AG: how long the store keeps an idle connection. Measured on a raw socket, since fetch's pool
  // hides when a connection closes; undici's default keep-alive timeout, used when the server
  // names none, is 4 seconds.
  const agRes = await fetch(`${URL}/api/log/admin/${DB}/local/branch/main?count=1`, { headers: { Authorization: AUTH } });
  await agRes.text();
  const agConnection = agRes.headers.get("connection");
  const agKeepAlive = agRes.headers.get("keep-alive");
  record("AG1", /keep-alive/i.test(agConnection ?? "") && agKeepAlive === null ? "PASS" : "INFO",
    `Connection: ${agConnection}; Keep-Alive: ${agKeepAlive ?? "absent"}`);
  const agUrl = new globalThis.URL(URL);
  const agClosedAfter = await new Promise((resolve) => {
    let answered;
    const socket = net.connect(Number(agUrl.port || 80), agUrl.hostname, () => {
      socket.write(`GET /api/log/admin/${DB}/local/branch/main?count=1 HTTP/1.1\r\nHost: ${agUrl.host}\r\nAuthorization: ${AUTH}\r\nConnection: keep-alive\r\n\r\n`);
    });
    socket.on("data", () => { answered ??= Date.now(); });
    socket.on("end", () => { socket.destroy(); resolve(answered ? Date.now() - answered : undefined); });
    socket.on("error", () => resolve(undefined));
    setTimeout(() => { socket.destroy(); resolve(Infinity); }, 10000);
  });
  record("AG2", agClosedAfter !== undefined && agClosedAfter < 4000 ? "PASS" : "INFO",
    agClosedAfter === Infinity ? "the idle connection was still open after 10 s"
      : agClosedAfter === undefined ? "the connection failed before an answer"
      : `the store closed the idle connection ${agClosedAfter} ms after its answer (fetch keeps one for 4000 ms)`);

  // AJ: messages with trailers round trip. The workspace hub's push writes its trailers into the
  // message (the document API ignores commit metadata, V4), and the remote's own trailers are
  // appended the same way, so a reader of the history must get back exactly what was written.
  const ajMessages = [
    ["AJ1", "PASS", "trailers", "Reword the stem\n\nArmature-Workspace-Commit: 4f1c2a9e0b7d\nArmature-Authored-At: 2026-10-30T12:00:00.000Z\nArmature-Workspace-Part: 1/2"],
    ["AJ2", "INFO", "a trailing newline", "Reword the stem\n\nArmature-Workspace-Commit: 4f1c2a9e0b7d\n"],
    ["AJ3", "INFO", "CRLF line endings", "Reword the stem\r\n\r\nArmature-Workspace-Commit: 4f1c2a9e0b7d"],
    ["AJ4", "INFO", "non-ASCII text", "Révision — “guillemets” 日本語 🙂\n\nCo-Authored-By: Ana Pérez <ana@example.edu>"],
  ];
  for (const [id, verdictIfSame, what, message] of ajMessages) {
    r = await api("PUT", at("branch/main", `${commit(message)}&create=true`), { "@type": "Artifact", "@id": "Artifact/aj", label: id });
    const ajLog = (await log("main", 1))?.[0]?.message;
    const ajHist = (await api("GET", `/api/history/admin/${DB}/local/branch/main?id=Artifact/aj&count=1`)).json?.[0]?.message;
    const same = ajLog === message && ajHist === message;
    record(id, same ? verdictIfSame : verdictIfSame === "PASS" ? "FAIL" : "INFO",
      `${what}: write ${r.status}; /api/log ${ajLog === message ? "identical" : "differs: " + JSON.stringify(ajLog)}; /api/history ${ajHist === message ? "identical" : "differs: " + JSON.stringify(ajHist)}`);
  }

  // AM: reads at a commit path. Every multi-read request resolves a branch to its head once and
  // reads at that commit (B1); history is the one read that cannot.
  const amLog = await log("main", 2);
  const amHead = amLog?.[0]?.identifier;
  const amParent = amLog?.[1]?.identifier;
  r = await api("GET", `/api/log/admin/${DB}/local/commit/${amParent}?count=1`);
  record("AM1", r.status === 200 && r.json?.[0]?.identifier === amParent ? "PASS" : "FAIL",
    `/api/log at the head's parent: ${r.status}, first entry ${r.json?.[0]?.identifier ?? "none"} (parent ${amParent}, head ${amHead})`);
  r = await api("GET", `/api/history/admin/${DB}/local/commit/${amHead}?id=Artifact/aj&count=1`);
  record("AM2", r.status === 500 ? "PASS" : "INFO",
    `/api/history at a commit path: ${r.status} ${r.json?.["api:error"]?.["@type"] ?? ""} (500 expected; anything else means history can be pinned)`);

  // AN: a database the hub creates. The workspace hub creates its local store on the first clone
  // (adapter: ensureDatabase), so it must tell absent from present and survive creating twice.
  const AN_DB = `${DB}_an`;
  await api("DELETE", `/api/db/admin/${AN_DB}`);
  r = await api("GET", `/api/db/admin/${AN_DB}`);
  record("AN1", r.status === 404 ? "PASS" : "FAIL", `GET of an absent database: ${r.status} ${r.json?.["api:error"]?.["@type"] ?? ""} (404 expected)`);
  r = await api("POST", `/api/db/admin/${AN_DB}`, { label: "AN", comment: "scratch", schema: true });
  const anCreated = r.status;
  r = await api("GET", `/api/db/admin/${AN_DB}`);
  record("AN2", anCreated === 200 && r.status === 200 ? "PASS" : "FAIL", `create: ${anCreated}; GET after: ${r.status}`);
  r = await api("POST", `/api/db/admin/${AN_DB}`, { label: "AN", comment: "scratch", schema: true });
  const anType = r.json?.["api:error"]?.["@type"];
  record("AN3", r.status === 400 && anType === "api:DatabaseAlreadyExists" ? "PASS" : "INFO", `create again: ${r.status} ${anType ?? short(r.json)}`);
  r = await api("GET", `/api/log/admin/${AN_DB}/local/branch/main?count=1`);
  const anFirst = r.json?.[0];
  record("AN4", r.status === 200 && anFirst?.["@type"] === "InitialCommit" && anFirst?.author === "system" ? "PASS" : "INFO",
    `a new database's main: /api/log ${r.status}, head ${anFirst?.["@type"] ?? "none"} by ${anFirst?.author ?? "-"}: ${JSON.stringify(anFirst?.message ?? null)}`);
  await api("DELETE", `/api/db/admin/${AN_DB}`);

  // AL: what one document-write request holds (ADR-0065 decision 5, note of 2026-10-30: the split
  // rule). The hub caps a batch at 500 documents and a body at 10 MiB; a push replays a local
  // commit as such requests, so the store must take the hub's maximum in one request and one
  // commit, in a time the push's 60-second remote timeout holds, resolving @capture and @ref
  // within the request. Its own database, so the sizes do not slow the checks after it.
  const AL_DB = `${DB}_al`;
  await api("DELETE", `/api/db/admin/${AL_DB}`);
  await api("POST", `/api/db/admin/${AL_DB}`, { label: "AL", comment: "scratch", schema: true });
  r = await api("POST", `/api/document/admin/${AL_DB}?graph_type=schema&full_replace=true&${commit("AL schema")}`, schema);
  if (r.status !== 200) throw new Error(`AL schema load: ${r.status} ${short(r.json)}`);
  const alLog = async (count) => (await api("GET", `/api/log/admin/${AL_DB}/local/branch/main?count=${count}`)).json;
  const alPost = async (label, body) => {
    const t0 = performance.now();
    const res = await api("POST", `/api/document/admin/${AL_DB}?${commit(label)}`, body);
    const ms = Math.round(performance.now() - t0);
    const ids = Array.isArray(res.json) ? res.json.length : null;
    const head = (await alLog(1))?.[0];
    return { ...res, ms, bytes: Buffer.byteLength(JSON.stringify(body)), ids, committed: head?.message === label };
  };
  const alWord = (n) => `al ${n}`;
  const alBig = (n, size) => ({ "@type": "Artifact", "@id": `Artifact/${n}`, label: "x".repeat(size) });

  // AL1: the hub's cap, 500 small documents, in one request and one commit.
  let al = await alPost("AL1", Array.from({ length: 500 }, (_, i) => ({ "@type": "Artifact", "@id": `Artifact/al1-${i}`, label: alWord(i) })));
  record("AL1", al.status === 200 && al.ids === 500 && al.committed ? "PASS" : "FAIL",
    `500 documents in one POST: ${al.status}, ${al.ids ?? "no"} ids returned, ${al.bytes} bytes, ${al.ms} ms${al.committed ? ", one commit" : ", not the head's commit"}`);

  // AL2: @capture and @ref within one list. (a) the referrer listed before what it names; (b) a
  // @ref inside a Hash key's fields, as a junction's are; both at the hub's cap, 250 + 250.
  const al2Refs = Array.from({ length: 250 }, (_, i) => ({ "@type": "Holder", "@id": `Holder/al2-${i}`, one: { "@ref": `al2-${i}` } }));
  const al2Caps = Array.from({ length: 250 }, (_, i) => ({ "@type": "Artifact", "@capture": `al2-${i}`, label: alWord(i) }));
  al = await alPost("AL2a", [...al2Refs, ...al2Caps]);
  r = await api("GET", `/api/document/admin/${AL_DB}?id=Holder/al2-7`);
  record("AL2a", al.status === 200 && al.ids === 500 && typeof r.json?.one === "string" && r.json.one.startsWith("Artifact/") ? "PASS" : "INFO",
    `250 @ref documents listed before the 250 @capture ones they name: ${al.status} ${al.status === 200 ? "" : errType(al)}, ${al.ms} ms; Holder/al2-7.one ${short(r.json?.one)}`);
  const al3Caps = Array.from({ length: 250 }, (_, i) => ({ "@type": "Artifact", "@capture": `al3-${i}`, label: alWord(i) }));
  const al3Links = Array.from({ length: 249 }, (_, i) => ({ "@type": "Link", a: { "@ref": `al3-${i}` }, b: { "@ref": `al3-${i + 1}` }, note: alWord(i) }));
  al = await alPost("AL2b", [...al3Caps, ...al3Links]);
  r = await api("GET", `/api/document/admin/${AL_DB}?type=Link&as_list=true`);
  const al2bLinks = Array.isArray(r.json) ? r.json.filter((l) => l.note === alWord(3)) : [];
  record("AL2b", al.status === 200 && al.ids === 499 && al2bLinks.length === 1 && al2bLinks[0]?.["@id"]?.startsWith("Link/") && al2bLinks[0]?.a?.startsWith("Artifact/") ? "PASS" : "INFO",
    `249 Hash-keyed Links whose key fields are @refs to 250 captured Artifacts: ${al.status} ${al.status === 200 ? "" : errType(al)}, ${al.ids ?? "no"} ids, ${al.ms} ms; the Link with note "${alWord(3)}": ${short(al2bLinks[0])}`);

  // AL3: a body near the hub's 10 MiB limit: 500 documents of 20,000 characters each.
  al = await alPost("AL3", Array.from({ length: 500 }, (_, i) => alBig(`al3-${i}`, 20_000)));
  record("AL3", al.status === 200 && al.ids === 500 && al.committed ? "PASS" : "FAIL",
    `500 documents, ${(al.bytes / 1024 / 1024).toFixed(2)} MiB in one POST: ${al.status} ${al.status === 200 ? "" : errType(al)}, ${al.ms} ms${al.committed ? ", one commit" : ""}`);

  // AL4: above the hub's caps, for information: whose limit is it. 2000 small documents; a 20 MiB body.
  al = await alPost("AL4a", Array.from({ length: 2000 }, (_, i) => ({ "@type": "Artifact", "@id": `Artifact/al4-${i}`, label: alWord(i) })));
  record("AL4a", "INFO", `2000 documents in one POST: ${al.status} ${al.status === 200 ? "" : errType(al)}, ${al.ids ?? "no"} ids, ${al.ms} ms (the 500 cap is the hub's own, from docs/api.md)`);
  al = await alPost("AL4b", Array.from({ length: 1000 }, (_, i) => alBig(`al4b-${i}`, 20_000)));
  record("AL4b", "INFO", `1000 documents, ${(al.bytes / 1024 / 1024).toFixed(2)} MiB in one POST: ${al.status} ${al.status === 200 ? "" : errType(al)}, ${al.ms} ms (the 10 MiB limit is the hub's own)`);
  await api("DELETE", `/api/db/admin/${AL_DB}`);

  // AK: does apply honor a data-version precondition on the target? The merge route applies a
  // checked result onto the target and wants the target not to have moved since the check.
  const akTargetHead = (await log("main", 1))?.[0]?.identifier;
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/ak-target`, { origin: `admin/${DB}/local/branch/main` });
  r = await api("POST", `/api/branch/admin/${DB}/local/branch/ak-source`, { origin: `admin/${DB}/local/branch/main` });
  r = await api("POST", at("branch/ak-source", commit("AK: a document on the source")), { "@type": "Artifact", "@id": "Artifact/ak-source", label: "ak" });
  const akSourceHead = (await log("ak-source", 1))?.[0]?.identifier;
  const akApply = (token) =>
    api("POST", `/api/apply/admin/${DB}/local/branch/ak-target`, { before_commit: akTargetHead, after_commit: akSourceHead, commit_info: { author: "platform_checks", message: "AK apply" } }, token ? { "TerminusDB-Data-Version": token } : {});
  const akOlder = (await log("main", 2))?.[1]?.identifier;
  r = await akApply(`branch:${akOlder}`);
  const akStaleStatus = r.status;
  const akStaleType = errType(r);
  const akTargetAfterStale = (await log("ak-target", 1))?.[0]?.identifier;
  record("AK1", akStaleStatus !== 200 && akTargetAfterStale === akTargetHead ? "PASS" : "INFO",
    `apply with a stale data-version token on the target: ${akStaleStatus} ${akStaleStatus === 200 ? "(landed: the header is ignored)" : akStaleType}; target head ${akTargetAfterStale === akTargetHead ? "unchanged" : "moved"}`);
  r = await akApply(`branch:${akTargetHead}`);
  const akTargetAfterFresh = (await log("ak-target", 1))?.[0]?.identifier;
  record("AK2", r.status === 200 && akTargetAfterFresh !== akTargetHead ? "PASS" : "FAIL",
    `apply with the head's token: ${r.status} ${r.status === 200 ? "" : errType(r)}; target head ${akTargetAfterFresh === akTargetHead ? "unchanged" : "moved to " + akTargetAfterFresh}`);
  record("AK3", akStaleStatus === 412 && akStaleType === "api:DataVersionMismatch" ? "PASS" : "INFO",
    `the stale token's refusal: ${akStaleStatus} ${akStaleType} (412 api:DataVersionMismatch is what a document write gives, check M)`);

  // AI: can a Hash id be computed from the key fields (ADR-0066 decision 6)? The docs say a Hash
  // key is "generated in the same way as Lexical except that values are first hashed", so a
  // Lexical twin of the same key shows the exact string, and SHA-256 of it is compared with the
  // Hash id. The forms Armature's keys hold: references, an enum (Grant.role), strings
  // (fragmentId, claimRef, branch), Optional fields absent (Attestation, Grant). Integers, a
  // negative number and a Set are included so the fact is complete for a future key.
  const aiBase = "terminusdb:///pc/data/", aiSchema = "terminusdb:///pc/schema#";
  const aiKeep = /[A-Za-z0-9!$&'()*,\-.;=@_~]/;
  const aiEncode = (s) => Array.from(new TextEncoder().encode(String(s)))
    .map((b) => (b < 128 && aiKeep.test(String.fromCharCode(b)) ? String.fromCharCode(b) : `%${b.toString(16).toUpperCase().padStart(2, "0")}`)).join("");
  const aiString = (values) => values.map((v) => (v === undefined ? "+none+" : aiEncode(v))).join("+");
  const aiHash = (values) => createHash("sha256").update(aiString(values), "utf8").digest("hex");
  const aiFields = { a: "Artifact", tone: "Tone", memo: { "@type": "Optional", "@class": "xsd:string" }, n: "xsd:integer" };
  r = await api("POST", docs(`graph_type=schema&${commit("ai: Hash and Lexical twins")}`), [
    { "@type": "Class", "@id": "Keyed", "@key": { "@type": "Hash", "@fields": ["a", "tone", "memo", "n"] }, ...aiFields },
    { "@type": "Class", "@id": "KeyedLex", "@key": { "@type": "Lexical", "@fields": ["a", "tone", "memo", "n"] }, ...aiFields },
    { "@type": "Class", "@id": "Tail", "@key": { "@type": "Hash", "@fields": ["a", "memo"] }, a: "Artifact", memo: { "@type": "Optional", "@class": "xsd:string" } },
    { "@type": "Class", "@id": "KeyedSet", "@key": { "@type": "Hash", "@fields": ["a", "tags"] }, a: "Artifact", tags: { "@type": "Set", "@class": "xsd:string" } },
  ]);
  if (r.status !== 200) record("AI", "FAIL", `schema for the Hash and Lexical twins: ${r.status} ${errType(r)}`);
  else {
    await api("POST", docs(commit("ai fixture")), { "@type": "Artifact", "@id": "Artifact/ai-a", label: "ai" });
    const aiRef = `${aiBase}Artifact/ai-a`, aiTone = `${aiSchema}Tone/Warm`;
    const aiCases = {
      full: { memo: "m", n: 3 }, absentMiddle: { n: 3 }, empty: { memo: "", n: 3 },
      punctuation: { memo: " !\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~", n: 3 },
      nonAscii: { memo: "café ñ 日本 😀", n: 3 }, negative: { memo: "m", n: -7 },
    };
    const aiIdOf = (j) => (Array.isArray(j) ? String(j[0]).replace(aiBase, "") : `${short(j)}`);
    const aiLexMiss = [], aiHashMiss = [];
    for (const [name, c] of Object.entries(aiCases)) {
      const values = [aiRef, aiTone, c.memo, c.n];
      const lex = await api("POST", docs(commit(`ai lexical ${name}`)), { "@type": "KeyedLex", a: "Artifact/ai-a", tone: "Warm", ...c });
      const hashed = await api("POST", docs(commit(`ai hash ${name}`)), { "@type": "Keyed", a: "Artifact/ai-a", tone: "Warm", ...c });
      if (aiIdOf(lex.json) !== `KeyedLex/${aiString(values)}`) aiLexMiss.push(`${name}: ${aiIdOf(lex.json)} (expected ${aiString(values)})`);
      if (aiIdOf(hashed.json) !== `Keyed/${aiHash(values)}`) aiHashMiss.push(`${name}: ${aiIdOf(hashed.json)} (expected ${aiHash(values)})`);
    }
    record("AI1", aiLexMiss.length === 0 ? "PASS" : "FAIL",
      `a Lexical id is the key values joined with "+", a reference and an enum as full IRIs, an absent Optional as "+none+", percent-encoded except unreserved characters and !$&'()*,;=@: ${aiLexMiss.length === 0 ? `all ${Object.keys(aiCases).length} cases` : aiLexMiss.join("; ")}`);
    record("AI2", aiHashMiss.length === 0 ? "PASS" : "FAIL",
      `a Hash id is the lower-case hexadecimal SHA-256 of that same string: ${aiHashMiss.length === 0 ? `all ${Object.keys(aiCases).length} cases` : aiHashMiss.join("; ")}`);
    r = await api("POST", docs(commit("ai tail absent")), { "@type": "Tail", a: "Artifact/ai-a" });
    const aiTail = aiIdOf(r.json), aiTailWant = `Tail/${aiHash([aiRef, undefined])}`;
    const aiLink = links[0];
    const aiLinkWant = aiLink ? `Link/${aiHash([`${aiBase}${aiLink.a}`, `${aiBase}${aiLink.b}`])}` : undefined;
    record("AI3", aiTail === aiTailWant && aiLink?.["@id"] === aiLinkWant ? "PASS" : "FAIL",
      `an absent Optional at the end hashes as "+none+" too (${aiTail}); X1's Link over two references matches (${aiLink?.["@id"]} vs ${aiLinkWant})`);
    const aiSet = {};
    for (const tags of [["x"], ["x", "y"], ["y", "x"], []]) { r = await api("POST", docs(commit("ai set")), { "@type": "KeyedSet", a: "Artifact/ai-a", tags }); aiSet[JSON.stringify(tags)] = r.status === 200 ? aiIdOf(r.json) : `${r.status} ${errType(r)}`; }
    const aiSetOne = aiSet['["x"]'] === `KeyedSet/${aiHash([aiRef, "x"])}`;
    const aiSetTwo = ["+", ",", ""].some((j) => aiSet['["x","y"]'] === `KeyedSet/${aiHash([aiRef, ["x", "y"].join(j)])}`);
    record("AI4", "INFO", `a Set in a key (no Armature key has one): one element hashes as the element (${aiSetOne}); two elements in either order are one id (${aiSet['["y","x"]']}); the two-element string reproduced by a plain join: ${aiSetTwo}; an empty Set hashes as "+none+", the absent Optional's form (${aiSet["[]"] === `KeyedSet/${aiHash([aiRef, undefined])}`})`);
  }

  // AO: concurrent writers at one data version.
  const aoHead = async () => `branch:${(await log("main", 1))?.[0]?.identifier}`;
  const aoInsert = (doc, token) => api("POST", docs(commit("AO insert")), doc, { "TerminusDB-Data-Version": token });
  const aoReplace = (doc, token) => api("PUT", docs(commit("AO replace")), doc, { "TerminusDB-Data-Version": token });
  const aoRounds = 3, aoWriters = [0, 1, 2, 3];
  const aoLanded = (answers) => answers.filter((a) => a.status === 200).length;
  const aoDifferent = [], aoSameDoc = [], aoSameId = [];
  await aoInsert({ "@type": "Artifact", "@id": "Artifact/ao-one", label: "start" }, await aoHead());
  for (let round = 0; round < aoRounds; round++) {
    // Every replace writes a value the document has never held: one that changes nothing is
    // answered 200 without a commit, which is no lost update and must not count as one.
    let token = await aoHead();
    aoDifferent.push(aoLanded(await Promise.all(aoWriters.map((i) => aoInsert({ "@type": "Artifact", "@id": `Artifact/ao-${round}-${i}`, label: "ao" }, token)))));
    token = await aoHead();
    aoSameDoc.push(aoLanded(await Promise.all(aoWriters.map((i) => aoReplace({ "@type": "Artifact", "@id": "Artifact/ao-one", label: `round ${round} writer ${i}` }, token)))));
    token = await aoHead();
    const taken = await Promise.all(aoWriters.map((i) => aoInsert({ "@type": "Artifact", "@id": `Artifact/ao-id-${round}`, label: `writer ${i}` }, token)));
    aoSameId.push({ landed: aoLanded(taken), refused: taken.filter((a) => errType(a) === "api:DocumentIdAlreadyExists").length });
  }
  record("AO1", aoDifferent.every((n) => n === 1) ? "PASS" : "FAIL", `${aoWriters.length} inserts of different documents sent at once at one data version: ${aoDifferent.join(", ")} landed per round (a version check held through the commit would land 1)`);
  record("AO2", aoSameDoc.every((n) => n === 1) ? "PASS" : "FAIL", `${aoWriters.length} replaces of one document sent at once at one data version: ${aoSameDoc.join(", ")} landed per round (more than 1 is a lost update: the last one holds, and every writer was told 200)`);
  record("AO3", aoSameId.every((x) => x.landed === 1 && x.refused === aoWriters.length - 1) ? "PASS" : "FAIL",
    `${aoWriters.length} inserts of one @id sent at once: ${aoSameId.map((x) => `${x.landed} landed, ${x.refused} DocumentIdAlreadyExists`).join("; ")}: the id is what the store settles among concurrent writers`);

  // AP: a requirement-shaped record (ADR-0070 decision 5). CheckRequirement would be the schema's
  // first sys:JSON field on a document (G covered an Optional one on a subdocument) and its second
  // Hash key with two Optional fields (Attestation's, check AA). The hub hashes `params` into the
  // run's paramsHash, so what the store does to a JSON value's key order and number forms decides
  // what the hash is computed over. The file-backed store must mint the same ids (AI) and emit the
  // same patch (filestore/patch.ts), so the ids and the diff are compared, not only accepted.
  r = await api("POST", docs(`graph_type=schema&${commit("ap: a requirement-shaped class")}`), [
    { "@type": "Enum", "@id": "ApLevel", "@value": ["Required", "Advisory"] },
    { "@type": "Class", "@id": "Req", "@key": { "@type": "Hash", "@fields": ["check", "branch", "fromPrefix"] },
      check: "xsd:string", branch: { "@type": "Optional", "@class": "xsd:string" }, fromPrefix: { "@type": "Optional", "@class": "xsd:string" },
      reporter: "Artifact", level: "ApLevel", locked: "xsd:boolean", params: "sys:JSON",
      rationale: { "@type": "Optional", "@class": "xsd:string" } },
  ]);
  if (r.status !== 200) record("AP", "FAIL", `schema with a sys:JSON field and a three-field Hash key: ${r.status} ${errType(r)}`);
  else {
    await api("POST", docs(commit("ap reporter")), { "@type": "Artifact", "@id": "Artifact/ap-agent", label: "reporter" });
    const apReq = (fields, params) => ({ "@type": "Req", check: "lint/team", reporter: "Artifact/ap-agent", level: "Required", locked: false, params, ...fields });
    const apCases = [{}, { branch: "b" }, { fromPrefix: "b" }, { branch: "release", fromPrefix: "coqui-" }];
    const apIds = [], apMiss = [];
    const apFirstParams = { n: 1, ignore: ["a", "b", "c"], nested: { keep: 1, change: 1 }, list: [{ id: "r1", on: true }, { id: "r2", on: true }] };
    for (const c of apCases) {
      const res = await api("POST", docs(commit("ap insert")), apReq(c, apFirstParams));
      const id = Array.isArray(res.json) ? String(res.json[0]).replace(aiBase, "") : `${res.status} ${errType(res)}`;
      const want = `Req/${aiHash(["lint/team", c.branch, c.fromPrefix])}`;
      apIds.push(id);
      if (id !== want) apMiss.push(`${short(c)}: ${id} (expected ${want})`);
    }
    record("AP1", apMiss.length === 0 && new Set(apIds).size === apCases.length ? "PASS" : "FAIL",
      `four key combinations (both Optional fields absent, branch only, prefix only, both; branch "b" against prefix "b") are ${new Set(apIds).size} distinct ids, each AI's formula over the three fields with "/" in the check name encoded: ${apMiss.length === 0 ? "all match" : apMiss.join("; ")}`);

    // A plugin's settings: nesting, every JSON type, keys out of alphabetical order, and number
    // forms (1.0, 1e21, an integer past 2^53) sent as raw text so JavaScript does not rewrite them.
    const apRawParams = `{"zeta":1,"alpha":{"severity":"error","margin":1.0},"ignore":["Module/m1","LearningObjective/lo-2"],"threshold":0.75,"exp":1e21,"big":12345678901234567890,"neg":-2,"flag":true,"none":null,"empty":{},"emptyList":[],"text":"café 日本 \\"q\\" \\\\"}`;
    const apRawBody = `{"@type":"Req","check":"structure/spof","reporter":"Artifact/ap-agent","level":"Advisory","locked":true,"params":${apRawParams}}`;
    const apRaw = await fetch(`${URL}${docs(commit("ap raw params"))}`, { method: "POST", headers: { Authorization: AUTH, "Content-Type": "application/json" }, body: apRawBody });
    const apRawId = JSON.parse(await apRaw.text())?.[0]?.replace(aiBase, "");
    const apReadText = await (await fetch(`${URL}${docs(`id=${encodeURIComponent(apRawId)}`)}`, { headers: { Authorization: AUTH } })).text();
    const apRead = JSON.parse(apReadText);
    const apSent = JSON.parse(apRawParams);
    const apParamsText = apReadText.slice(apReadText.indexOf('"params"'));
    record("AP2", apRaw.status === 200 && deepCanon(apRead.params) === deepCanon(apSent) ? "PASS" : "FAIL",
      `a nested object with every JSON type stored and read back structurally equal: insert ${apRaw.status}; ${deepCanon(apRead.params) === deepCanon(apSent) ? "equal" : "differs: " + short(apRead.params)}`);
    record("AP2b", "INFO",
      `what the store returns of the same value: keys ${JSON.stringify(Object.keys(apRead.params ?? {}))} (sent ${JSON.stringify(Object.keys(apSent))}); 1.0 as ${/"margin":([^,}]*)/.exec(apParamsText)?.[1]}, 1e21 as ${/"exp":([^,}]*)/.exec(apParamsText)?.[1]}, 12345678901234567890 as ${/"big":([^,}]*)/.exec(apParamsText)?.[1]}: a paramsHash over the hub's canonical form of the value read, never over a client's text`);
    const apShapes = {};
    for (const [name, value] of Object.entries({ array: [1, 2], string: "s", number: 3, null: null, atKeys: { "@type": "x", "@id": "y" } })) {
      const res = await api("POST", docs(commit(`ap shape ${name}`)), apReq({ branch: `shape-${name}` }, value));
      apShapes[name] = res.status === 200 ? "accepted" : `${res.status} ${errType(res)}`;
    }
    record("AP2c", "INFO", `params that are not a plain object: ${Object.entries(apShapes).map(([k, v]) => `${k} ${v}`).join("; ")}`);

    // Replace: same key fields, settings changed with one key removed and one added. A replace
    // that merged JSON values (as POST overwrite merges lists, check X3a) would keep the removed key.
    const apBefore = await head("main");
    const apNewParams = { alpha: { severity: "warning" }, added: [3], ignore: ["a", "x", "c"], nested: { keep: 1, change: 2 }, list: [{ id: "r1", on: true }, { id: "r2", on: false }] };
    r = await api("PUT", docs(commit("ap replace")), { ...apReq({}, apNewParams), "@id": apIds[0] });
    const apAfter = await head("main");
    const apReplaced = (await api("GET", docs(`id=${encodeURIComponent(apIds[0])}`))).json;
    const apAgain = await api("POST", docs(commit("ap insert again")), apReq({}, { n: 2 }));
    record("AP3", r.status === 200 && deepCanon(apReplaced?.params) === deepCanon(apNewParams) ? "PASS" : "FAIL",
      `a replace under the same key: ${r.status}; params now ${short(apReplaced?.params)} (the old key ${"n" in (apReplaced?.params ?? {}) ? "KEPT: merged" : "gone: replaced whole"}); a second insert of the same key ${apAgain.status} ${errType(apAgain)}`);

    // The store's patch for the change, which filestore/patch.ts must emit and apply alike.
    r = await api("POST", `/api/diff/admin/${DB}`, { before_data_version: apBefore, after_data_version: apAfter, document_id: apIds[0] });
    const apPatch = r.json?.params;
    const apNested = JSON.stringify(apPatch ?? null).match(/"@op"/g)?.length ?? 0;
    record("AP4", "INFO",
      `the store's diff of the replace (${r.status}), its params entry: ${JSON.stringify(apPatch ?? r.json).slice(0, 1200)}; ${apNested} "@op" ${apNested === 1 ? "(the whole value swapped)" : "(a patch inside the JSON value: filestore/patch.test.ts holds applyPatch to it, ADR-0070 decision 12)"}`);

    // Export reloaded (AE's path): the schema read at the head loads into an empty branch, and the
    // requirements post back with their ids and read back equal.
    const apHead = await head("main");
    const apSchema = (await api("GET", `/api/document/admin/${DB}/local/commit/${apHead}?graph_type=schema&as_list=true`)).json;
    const apNormal = (Array.isArray(apSchema) ? apSchema : []).map((e) => Object.fromEntries(Object.entries(e).map(([k, v]) =>
      [k, v && typeof v === "object" && !Array.isArray(v) && v["@max_cardinality"] === "inf" ? Object.fromEntries(Object.entries(v).filter(([kk]) => kk !== "@max_cardinality")) : v])));
    const apReqClass = apNormal.find((e) => e["@id"] === "Req");
    const apDocs = (await api("GET", `/api/document/admin/${DB}/local/commit/${apHead}?type=Req&as_list=true`)).json ?? [];
    await api("POST", `/api/branch/admin/${DB}/local/branch/ap-empty`, {});
    const apLoad = await api("POST", at("branch/ap-empty", `graph_type=schema&full_replace=true&${commit("ap schema")}`), apNormal);
    await api("POST", at("branch/ap-empty", commit("ap reporter")), { "@type": "Artifact", "@id": "Artifact/ap-agent", label: "reporter" });
    const apPost = await api("POST", at("branch/ap-empty", commit("ap import")), apDocs);
    const apBack = (await api("GET", at("branch/ap-empty", "type=Req&as_list=true"))).json ?? [];
    const apIndex = (list) => Object.fromEntries(list.map((d) => [d["@id"], deepCanon(d)]));
    const apA = apIndex(apDocs), apB = apIndex(apBack);
    const apDiffer = Object.keys(apA).filter((k) => apA[k] !== apB[k]);
    record("AP5", apLoad.status === 200 && apPost.status === 200 && apBack.length === apDocs.length && apDiffer.length === 0 ? "PASS" : "FAIL",
      `the class as exported (params ${short(apReqClass?.params)}) loads into an empty branch: ${apLoad.status}; ${apDocs.length} requirements posted back with their ids: ${apPost.status}; read back equal: ${apDiffer.length === 0 ? "all" : "differing " + short(apDiffer)}`);
    await api("DELETE", `/api/branch/admin/${DB}/local/branch/ap-empty`, {});
  }

  // AQ: a feed derived from the store's logs (ADR-0070 open question 1, option (a)). /api/log takes
  // start and count, nothing by time (S), so "since" is paging back from a branch's head to a known
  // commit; an apply writes one commit with one parent (V) and the hub marks it in metadata, which
  // the log returns. What a derived feed needs: every new commit on every branch, once, in an order
  // a cursor can resume from, with merges recognizable, at a cost that does not grow with history.
  const aqBranch = (name, from = "branch/main") => api("POST", `/api/branch/admin/${DB}/local/branch/${name}`, { origin: `admin/${DB}/local/${from}` });
  const aqDelete = (name) => api("DELETE", `/api/branch/admin/${DB}/local/branch/${name}`, {});
  const aqWrite = async (branch, label) => {
    const res = await api("POST", at(`branch/${branch}`, commit(`aq ${label}`)), { "@type": "Artifact", "@id": `Artifact/aq-${label}`, label });
    if (res.status !== 200) throw new Error(`aq write ${label}: ${res.status} ${errType(res)}`);
    return head(branch);
  };
  const aqSince = async (branch, stop) => {
    const seen = []; let requests = 0;
    for (let start = 0; ; start += 3) {
      const page = (await api("GET", `/api/log/admin/${DB}/local/branch/${branch}?start=${start}&count=3`)).json; requests++;
      if (!Array.isArray(page) || page.length === 0) return { seen, requests, reachedStop: false };
      for (const e of page) { if (e.identifier === stop) return { seen, requests, reachedStop: true }; seen.push({ ...e, branch }); }
    }
  };
  await aqBranch("aq-a"); await aqBranch("aq-b");
  const aqBase = await head("main");
  const aqWritten = [];
  aqWritten.push(await aqWrite("aq-a", "a1"));
  aqWritten.push(await aqWrite("aq-b", "b1"));
  aqWritten.push(await aqWrite("main", "m1"));
  aqWritten.push(await aqWrite("aq-a", "a2"));
  aqWritten.push(await aqWrite("aq-b", "b2"));
  const aqM1 = aqWritten[2];
  r = await api("POST", `/api/apply/admin/${DB}/local/branch/main`, { before_commit: aqBase, after_commit: aqWritten[3], commit_info: { author: "aq-merger", message: "aq merge aq-a", metadata: { armature: { merge: { source: "aq-a" } } } } });
  aqWritten.push(await head("main"));
  aqWritten.push(await aqWrite("main", "m2"));
  const aqReads = await Promise.all(["main", "aq-a", "aq-b"].map((b) => aqSince(b, aqBase)));
  const aqUnion = [...new Map(aqReads.flatMap((x) => x.seen).map((e) => [e.identifier, e])).values()];
  const aqMerge = aqUnion.find((e) => e.identifier === aqWritten[5]);
  const aqDecimals = Math.max(...aqUnion.map((e) => (String(e.timestamp).split(".")[1] ?? "").length));
  record("AQ1", r.status === 200 && aqMerge?.metadata?.armature?.merge?.source === "aq-a" && String(aqMerge?.parent ?? "").endsWith(aqM1) ? "PASS" : "FAIL",
    `the merge in main's log: apply ${r.status}; metadata ${short(aqMerge?.metadata)}; parent ${aqMerge?.parent} (main's previous head ${aqM1}); timestamps are seconds with up to ${aqDecimals} decimals`);
  const aqOrdered = [...aqUnion].sort((x, y) => x.timestamp - y.timestamp || String(x.identifier).localeCompare(String(y.identifier)));
  const aqStrict = aqOrdered.every((e, i) => i === 0 || e.timestamp > aqOrdered[i - 1].timestamp);
  record("AQ2", aqReads.every((x) => x.reachedStop) && JSON.stringify(aqOrdered.map((e) => e.identifier)) === JSON.stringify(aqWritten) ? "PASS" : "FAIL",
    `seven commits written in turn on three branches, read back from each branch's head to the common base (${aqReads.map((x) => x.requests).join("+")} requests of three entries), once each by identifier, ordered by timestamp: ${aqOrdered.length} commits, ${JSON.stringify(aqOrdered.map((e) => e.identifier)) === JSON.stringify(aqWritten) ? "the order written" : "NOT the order written: " + aqOrdered.map((e) => `${e.branch}:${e.message}`).join(", ")}; timestamps strictly increasing: ${aqStrict}`);

  // A new branch has no commit of its own, so its creation is not in any log; a deleted branch's
  // log is gone though its commits stay readable by id (T), so what was committed on it between
  // two polls and never merged is in no log a feed can read.
  await aqBranch("aq-c");
  const aqCHead = await head("aq-c"), aqMainHead = await head("main");
  record("AQ3", aqCHead === aqMainHead ? "PASS" : "FAIL",
    `a branch cut from main's head: its log starts at main's head (${aqCHead === aqMainHead ? "the same commit" : aqCHead + " vs " + aqMainHead}), with no commit of its own, so a feed learns of it only from a listing of branches or from the hub's own commit on main (the Owner grant)`);
  const aqOrphan = await aqWrite("aq-c", "c1");
  await aqDelete("aq-c");
  r = await api("GET", `/api/log/admin/${DB}/local/branch/aq-c?count=1`);
  const aqOrphanDoc = await commitDoc(aqOrphan);
  record("AQ4", "INFO",
    `a commit on a branch then deleted: the branch's log reads ${r.status} ${r.status === 200 ? "" : errType(r)}; the commit by id ${aqOrphanDoc?.["@type"] ?? "missing"}; it is in no other branch's log, so a derived feed that polled before the commit and after the deletion never sees it`);

  // Commit time against visibility. A cursor by time is safe only if a commit can never become
  // visible after a later-stamped commit on another branch has been read. A large write on one
  // branch is sent, then a small write on another; when the small one has landed, the first
  // branch's head is read at once. The hazard: the large one not yet visible then, and stamped
  // earlier than the small one when it lands.
  const aqRounds = [];
  for (let round = 0; round < 3; round++) {
    const bulk = Array.from({ length: 1500 }, (_, i) => ({ "@type": "Artifact", "@id": `Artifact/aq-bulk-${round}-${i}`, label: "x".repeat(200) }));
    const aBefore = await head("aq-a");
    const big = api("POST", at("branch/aq-a", commit(`aq bulk ${round}`)), bulk);
    await new Promise((resolve) => setTimeout(resolve, 40));
    const small = await aqWrite("aq-b", `small-${round}`);
    const aWhenSmallLanded = await head("aq-a");
    const bigDone = await big;
    if (bigDone.status !== 200) throw new Error(`aq bulk ${round}: ${bigDone.status} ${errType(bigDone)}`);
    const bigEntry = (await log("aq-a", 1))?.[0];
    const smallEntry = (await log("aq-b", 1))?.[0];
    const bigVisibleThen = aWhenSmallLanded !== aBefore;
    aqRounds.push({ bigVisibleThen, bigFirst: bigEntry.timestamp < smallEntry.timestamp, gap: (smallEntry.timestamp - bigEntry.timestamp).toFixed(3), hazard: !bigVisibleThen && bigEntry.timestamp < smallEntry.timestamp, small });
  }
  record("AQ5", aqRounds.some((x) => x.hazard) ? "INFO" : "PASS",
    `a large write sent, then a small one on another branch, three rounds: ${aqRounds.map((x) => `large ${x.bigVisibleThen ? "visible" : "not yet visible"} when the small one landed, large stamped ${x.bigFirst ? "earlier" : "later"} (small minus large ${x.gap} s)${x.hazard ? ": a time cursor taken then would skip the large commit" : ""}`).join("; ")}${aqRounds.some((x) => x.hazard) ? ". A cursor is a head per branch, not a time" : ""}`);

  // What one poll costs with many branches: the listing, then each branch's head, compared with
  // the cursor's head for that branch. Only a branch that moved is paged further.
  const aqMany = Array.from({ length: 20 }, (_, i) => `aq-n${i}`);
  for (const name of aqMany) await aqBranch(name);
  let t0 = performance.now();
  const aqList = (await api("GET", `/api/db/admin/${DB}?branches=true`)).json?.branches ?? [];
  const aqListMs = performance.now() - t0;
  t0 = performance.now();
  await Promise.all(aqList.map((b) => head(b)));
  const aqParallelMs = performance.now() - t0;
  t0 = performance.now();
  for (const b of aqList) await head(b);
  const aqSerialMs = performance.now() - t0;
  record("AQ6", "INFO",
    `one poll over ${aqList.length} branches: the listing ${aqListMs.toFixed(0)} ms, every head read at once ${aqParallelMs.toFixed(0)} ms, one after another ${aqSerialMs.toFixed(0)} ms; a quiet poll is the listing and one read per branch whatever the history's length, and a branch that moved is paged back only as far as the cursor's head for it`);
  for (const name of [...aqMany, "aq-a", "aq-b"]) await aqDelete(name);

  // AS: target alignment (ADR-0071, its Verification). The classes as decisions 1 and 12 give
  // them: an outside target Hash-keyed over two strings, framework and identifier, and an
  // alignment Hash-keyed over two references, subject and target, both typed to an abstract
  // alignment target. The hub's staleness read cannot run on classes the schema lacks, so AS3
  // and AS4 apply its rule here (routes/intelligence.ts, attestationState; fragments.ts,
  // canonical): the subject read at the verdict's asOf and at the head, keys sorted and every
  // @id dropped, equal is Current and different Stale.
  const asStatus = ["Proposed", "Active", "Ended"];
  r = await api("POST", docs(`graph_type=schema&${commit("as: alignment classes")}`), [
    { "@type": "Class", "@id": "AlignmentTarget", "@abstract": [], label: "xsd:string" },
    { "@type": "Class", "@id": "Objective", "@inherits": "AlignmentTarget", "@key": { "@type": "Random" } },
    { "@type": "Enum", "@id": "ExternalSystem", "@value": ["CASE", "Other"] },
    { "@type": "Enum", "@id": "AlignmentStatus", "@value": asStatus },
    { "@type": "Class", "@id": "ExternalTarget", "@inherits": "AlignmentTarget", "@key": { "@type": "Hash", "@fields": ["framework", "identifier"] },
      system: "ExternalSystem", identifier: "xsd:string", framework: "xsd:string",
      statementHash: { "@type": "Optional", "@class": "xsd:string" }, hashAlgorithm: { "@type": "Optional", "@class": "xsd:string" },
      retrievedAt: "xsd:dateTime" },
    { "@type": "Class", "@id": "TargetAlignment", "@key": { "@type": "Hash", "@fields": ["subject", "target"] },
      subject: "AlignmentTarget", target: "AlignmentTarget",
      judgedHash: { "@type": "Optional", "@class": "xsd:string" }, hashAlgorithm: { "@type": "Optional", "@class": "xsd:string" },
      status: "AlignmentStatus" },
    // An attestation as far as staleness needs one: what it judged and the commit it judged.
    { "@type": "Class", "@id": "Verdict", "@key": { "@type": "Random" }, subject: "TargetAlignment", asOf: "xsd:string" },
  ]);
  if (r.status !== 200) record("AS", "FAIL", `schema for the alignment classes: ${r.status} ${errType(r)}`);
  else {
    // Decision 3's fingerprint: NFC, each run of whitespace one space, trimmed, UTF-8, SHA-256.
    const asFingerprint = (statement) => createHash("sha256").update(statement.normalize("NFC").replace(/\s+/g, " ").trim(), "utf8").digest("hex");
    const asCanonical = (v) => Array.isArray(v) ? `[${v.map(asCanonical).join(",")}]`
      : v && typeof v === "object" ? `{${Object.entries(v).filter(([k]) => k !== "@id").sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([k, x]) => `${JSON.stringify(k)}:${asCanonical(x)}`).join(",")}}`
      : JSON.stringify(v);
    const asHead = async () => (await log("main", 1))?.[0]?.identifier;
    const asRead = async (id, commitId) => (await api("GET", commitId ? at(`commit/${commitId}`, `id=${encodeURIComponent(id)}`) : docs(`id=${encodeURIComponent(id)}`))).json;
    const asState = async (verdictId) => {
      const verdict = await asRead(verdictId);
      const [then, now] = [await asRead(verdict.subject, verdict.asOf), await asRead(verdict.subject)];
      return asCanonical(then) === asCanonical(now) ? "Current" : "Stale";
    };
    const asPut = async (documents, msg) => {
      const res = await api("PUT", docs(`create=true&${commit(msg)}`), documents);
      return res.status === 200 ? res.json.map((x) => String(x).replace(aiBase, "")) : `${res.status} ${errType(res)}`;
    };
    const asTarget = (framework, identifier, statement) => ({
      "@type": "ExternalTarget", system: "CASE", framework, identifier, label: identifier.split("/").pop(),
      statementHash: asFingerprint(statement), hashAlgorithm: "sha-256", retrievedAt: "2026-12-09T00:00:00Z",
    });

    // AS1: the outside target's id from its two strings, and the alignment's from its two references.
    const asF = "https://case.example.edu/ims/case/v1p0/CFDocuments/ai-eth";
    const asCases = {
      caseUris: [asF, "https://case.example.edu/ims/case/v1p0/CFItems/ai-eth-2-1"],
      queryAndFragment: [asF, "https://example.org/std?id=2.1&v=3#item"],
      urn: ["urn:example:framework:ai-eth#2026", "urn:example:item:2.1"],
      code: [asF, "AI-ETH.2.1"],
      percentEncoded: [asF, "https://example.org/items/a%20b"],
      nonAscii: [`${asF}-2`, "https://example.org/éthique/2.1"],
    };
    const as1Miss = [], as1Trip = [];
    const asIds = {};
    for (const [name, [framework, identifier]] of Object.entries(asCases)) {
      const minted = await asPut([asTarget(framework, identifier, `Statement ${name}.`)], `as1 ${name}`);
      const want = `ExternalTarget/${aiHash([framework, identifier])}`;
      asIds[name] = Array.isArray(minted) ? minted[0] : minted;
      if (asIds[name] !== want) as1Miss.push(`${name}: ${asIds[name]} (expected ${want})`);
      const back = await asRead(asIds[name]);
      if (back?.framework !== framework || back?.identifier !== identifier) as1Trip.push(`${name}: ${short(back)}`);
    }
    await asPut([{ "@type": "Objective", "@id": "Objective/as-o1", label: "Name the sources of bias" }], "as objective");
    const as1Align = await asPut([{ "@type": "TargetAlignment", subject: "Objective/as-o1", target: asIds.caseUris, judgedHash: asFingerprint("Statement caseUris."), hashAlgorithm: "sha-256", status: "Active" }], "as1 alignment");
    const as1AlignWant = `TargetAlignment/${aiHash([`${aiBase}Objective/as-o1`, `${aiBase}${asIds.caseUris}`])}`;
    const as1AlignId = Array.isArray(as1Align) ? as1Align[0] : as1Align;
    record("AS1", as1Miss.length === 0 && as1Trip.length === 0 && as1AlignId === as1AlignWant ? "PASS" : "FAIL",
      `an outside target Hash-keyed over two strings holding URIs (with /, :, #, ?, & and %), a code and non-ASCII text: the id the store mints is AI's formula over [framework, identifier] ${as1Miss.length === 0 ? `in all ${Object.keys(asCases).length} cases` : as1Miss.join("; ")}, and both strings read back as written ${as1Trip.length === 0 ? "in every case" : as1Trip.join("; ")}; an alignment to it is AI's formula over the two full IRIs (${as1AlignId === as1AlignWant ? "matches" : `${as1AlignId} vs ${as1AlignWant}`}), so a client and the file-backed store compute both ids`);

    // AS2: the store applies a filter on a required string field, as check Y found for a required
    // reference (Y1) and enum (Y4); the list route sends such a filter to the store.
    const asQuery = (type, query) => api("POST", at("branch/main", ""), { type, as_list: true, query }, override);
    const asFound = (res) => (res.status === 200 && Array.isArray(res.json) ? res.json.map((d) => d["@id"]).sort() : `${res.status} ${errType(res)}`);
    const asInF = Object.entries(asCases).filter(([, [f]]) => f === asF).map(([name]) => asIds[name]).sort();
    const as2Framework = asFound(await asQuery("ExternalTarget", { framework: asF }));
    const as2Identifier = asFound(await asQuery("ExternalTarget", { identifier: asCases.queryAndFragment[1] }));
    const as2Target = asFound(await asQuery("TargetAlignment", { target: asIds.caseUris }));
    record("AS2", JSON.stringify(as2Framework) === JSON.stringify(asInF) && JSON.stringify(as2Identifier) === JSON.stringify([asIds.queryAndFragment]) && JSON.stringify(as2Target) === JSON.stringify([as1AlignId]) ? "PASS" : "FAIL",
      `a template on a required string: framework=<URI> ${Array.isArray(as2Framework) ? `${as2Framework.length} of ${Object.keys(asCases).length} targets, exactly those in it (not ${asF}-2, which it begins)` : as2Framework}; identifier=<URI with ? and #> ${Array.isArray(as2Identifier) ? `${as2Identifier.length} match` : as2Identifier}; and TargetAlignment by its required reference target= ${Array.isArray(as2Target) ? `${as2Target.length} match` : as2Target}: "which targets relate to item X" is one read the store answers`);

    // AS3: a verdict on an alignment, then a second alignment of the same subject, then the first
    // reviewed against new wording (an unchanged key, a changed judgedHash).
    await asPut([{ "@type": "Verdict", "@id": "Verdict/as3", subject: as1AlignId, asOf: await asHead() }], "as3 verdict");
    const as3Before = await asState("Verdict/as3");
    const as3Second = await asPut([{ "@type": "TargetAlignment", subject: "Objective/as-o1", target: asIds.code, status: "Proposed" }], "as3 a second alignment");
    const as3AfterSecond = await asState("Verdict/as3");
    const as3Reviewed = await asPut([{ "@type": "TargetAlignment", subject: "Objective/as-o1", target: asIds.caseUris, judgedHash: asFingerprint("Statement caseUris, reworded."), hashAlgorithm: "sha-256", status: "Active" }], "as3 the first reviewed");
    const as3AfterReview = await asState("Verdict/as3");
    const as3Alignments = asFound(await asQuery("TargetAlignment", { subject: "Objective/as-o1" }));
    record("AS3", as3Before === "Current" && as3AfterSecond === "Current" && as3Reviewed?.[0] === as1AlignId && as3AfterReview === "Stale" && as3Alignments.length === 2 ? "PASS" : "FAIL",
      `a verdict on an alignment reads ${as3Before}; a second alignment of the same subject written (${short(as3Second)}), it reads ${as3AfterSecond}; the first replaced with its key unchanged and a new judgedHash (the same id: ${as3Reviewed?.[0] === as1AlignId}), it reads ${as3AfterReview}; the subject has ${as3Alignments.length} alignments`);

    // AS4: the outside target's wording refreshed; the alignment to it is untouched.
    const as4Id = asIds.queryAndFragment;
    await asPut([{ "@type": "Objective", "@id": "Objective/as-o2", label: "Explain a standard's scope" }], "as4 objective");
    const as4Align = await asPut([{ "@type": "TargetAlignment", subject: "Objective/as-o2", target: as4Id, judgedHash: asFingerprint("Statement queryAndFragment."), hashAlgorithm: "sha-256", status: "Active" }], "as4 alignment");
    const as4AlignId = Array.isArray(as4Align) ? as4Align[0] : as4Align;
    await asPut([{ "@type": "Verdict", "@id": "Verdict/as4", subject: as4AlignId, asOf: await asHead() }], "as4 verdict");
    const [as4F, as4I] = asCases.queryAndFragment;
    const as4Refreshed = await asPut([asTarget(as4F, as4I, "Statement queryAndFragment, as the publisher now words it.")], "as4 the target refreshed");
    const as4State = await asState("Verdict/as4");
    const [as4Target, as4Alignment] = [await asRead(as4Id), await asRead(as4AlignId)];
    record("AS4", as4Refreshed?.[0] === as4Id && as4State === "Current" && as4Alignment?.target === as4Id && as4Alignment?.judgedHash !== as4Target?.statementHash ? "PASS" : "FAIL",
      `the outside target replaced with a new statementHash (the same id: ${as4Refreshed?.[0] === as4Id}); a verdict on an alignment to it reads ${as4State}; the alignment still names it (${as4Alignment?.target === as4Id}) and its judgedHash now differs from the target's statementHash (${as4Alignment?.judgedHash !== as4Target?.statementHash}), the difference decision 3 lists for review`);
  }

  // AY, AZ: a schema migration over kept data (ADR-0084 decisions 4 and 5). Goal is renamed Target. It
  // is named by a required, an Optional and a Set field and by a field of an embedded part, reached
  // through the abstract Root, and is in the Hash key of Link; Sign, a sign-off, is Hash-keyed over a
  // reference to any record, here the Link, so its key moves when the Link's does.
  const ay = (ref, q) => `/api/document/admin/${MIGRATION_DB}/local/${ref}?${q}`;
  const ayRandom = { "@type": "Random" }, ayHash = (...fields) => ({ "@type": "Hash", "@fields": fields });
  const ayOpt = (c) => ({ "@type": "Optional", "@class": c }), aySet = (c, min) => ({ "@type": "Set", "@class": c, ...(min ? { "@min_cardinality": min } : {}) });
  const ayRoot = { "@type": "Class", "@id": "Root", "@abstract": [] };
  const ayGoal = (name) => ({ "@type": "Class", "@id": name, "@inherits": "Root", "@key": ayRandom, "@metadata": { armature: { category: "artifact" } }, label: "xsd:string" });
  const ayWriteSchema = (classes, message, branch = "main") =>
    api("POST", ay(`branch/${branch}`, `graph_type=schema&full_replace=true&${commit(message)}`), [{ "@type": "@context", "@base": aiBase, "@schema": aiSchema }, ...classes]);
  const ayMust = (res, what) => { if (res.status !== 200) throw new Error(`${what}: ${res.status} ${short(res.json)}`); return res; };
  const ayHead = async (branch = "main") => (await api("GET", `/api/log/admin/${MIGRATION_DB}/local/branch/${branch}?count=1`)).json?.[0]?.identifier;
  const ayFresh = async (classes, documents) => {
    await api("DELETE", `/api/db/admin/${MIGRATION_DB}`);
    ayMust(await api("POST", `/api/db/admin/${MIGRATION_DB}`, { label: "platform checks: migration", comment: "scratch", schema: true }), "ay create db");
    ayMust(await ayWriteSchema(classes, "ay schema"), "ay schema");
    ayMust(await api("POST", ay("branch/main", commit("ay documents")), documents), "ay documents");
    return ayHead();
  };
  const ayMigrate = (operations, { branch = "main", dryRun = false } = {}) =>
    api("POST", `/api/migration/admin/${MIGRATION_DB}/local/branch/${branch}${dryRun ? "?dry_run=true" : ""}`,
      { author: "operator@example", message: "Goal becomes Target", metadata: { armature: { operator: { tool: "migrate" } } }, operations });
  const ayAll = async (ref = "branch/main") => (await api("GET", ay(ref, "as_list=true"))).json ?? [];
  const aySay = (res) => (res.status === 200 ? "200" : `${res.status} ${res.json?.["system:witnesses"]?.[0]?.["vio:message"] ?? res.json?.["system:witnesses"]?.[0]?.["@type"] ?? errType(res)}`);
  // A read of one id as the adapter reads it: an id gone from a branch is a 200 carrying a 404 in its body (AC4).
  const ayGet = async (ref, id) => { const res = await api("GET", ay(ref, `id=${encodeURIComponent(id)}`)); return typeof res.json === "string" && /^Status: 404/.test(res.json) ? { status: 404 } : res; };
  const ayMove = { "@type": "MoveClass", from: "Goal", to: "Target" };
  const ayGoals = [{ "@type": "Goal", "@id": "Goal/g1", label: "one" }, { "@type": "Goal", "@id": "Goal/g2", label: "two" }];
  const ayIds = (documents) => documents.map((d) => d["@id"]).sort().join(", ");

  const ayHolder = (fields) => ({ "@type": "Class", "@id": "Holder", "@key": ayRandom, ...fields });
  await ayFresh([ayRoot, ayGoal("Goal"), ayHolder({ any: aySet("Root") })], [...ayGoals, { "@type": "Holder", "@id": "Holder/h", any: ["Goal/g1", "Goal/g2"] }]);
  r = await ayMigrate([ayMove]);
  let ayDocs = await ayAll();
  record("AY1", r.status === 200 && ayIds(ayDocs) === "Holder/h, Target/g1, Target/g2" && ayDocs.find((d) => d["@id"] === "Holder/h")?.any?.join() === "Target/g1,Target/g2" ? "PASS" : "FAIL",
    `MoveClass of a class no field names, referenced through its abstract parent: ${aySay(r)}; ids now ${ayIds(ayDocs)}; the references ${short(ayDocs.find((d) => d["@id"] === "Holder/h")?.any)}`);

  // One obstacle at a time: what a dry run says, what the migration does, and whether the branch moved.
  // `then`, where given, must also hold of the result: a 200 alone does not say the schema followed.
  const ayObstacle = async (id, what, classes, documents, operation = ayMove, then = async () => true) => {
    const before = await ayFresh(classes, documents);
    const dry = await ayMigrate([operation], { dryRun: true });
    const unmoved = (await ayHead()) === before;
    const real = await ayMigrate([operation]);
    const held = real.status === 200 && (await then());
    record(id, held ? "PASS" : "FAIL", `${what}: dry_run ${aySay(dry)}${unmoved ? "" : " (AND IT COMMITTED)"}; the migration ${aySay(real)}; the branch ${(await ayHead()) === before ? "unchanged" : `moved, the result ${held ? "as it should be" : "WRONG"}`}`);
  };
  await ayObstacle("AY2", "MoveClass of a class a field is typed to", [ayRoot, ayGoal("Goal"), ayHolder({ one: ayOpt("Goal") })], [...ayGoals, { "@type": "Holder", "@id": "Holder/h", one: "Goal/g1" }], ayMove,
    async () => (await api("GET", ay("branch/main", "graph_type=schema&id=Holder"))).json?.one?.["@class"] === "Target" && (await ayGet("branch/main", "Holder/h")).json?.one === "Target/g1");
  await ayObstacle("AY3", "MoveClass of a class whose document is in another's Hash key (the field typed to the parent, so AY2 is not met)",
    [ayRoot, ayGoal("Goal"), { "@type": "Class", "@id": "Sign", "@key": ayHash("subject"), subject: "Root" }], [...ayGoals, { "@type": "Sign", subject: "Goal/g1" }]);
  await ayObstacle("AY4", "any migration while an unrelated class has a Set with @min_cardinality and no maximum", [ayRoot, ayGoal("Goal"), ayHolder({ tags: aySet("xsd:string", 1) })], ayGoals);
  await ayObstacle("AY5", "UpcastClassProperty from a class to its parent, with an instance", [ayRoot, ayGoal("Goal"), ayHolder({ one: ayOpt("Goal") })], [...ayGoals, { "@type": "Holder", "@id": "Holder/h", one: "Goal/g1" }],
    { "@type": "UpcastClassProperty", class: "Holder", property: "one", type: ayOpt("Root") });

  // AY6: the same rename with every obstacle present, in three commits.
  const ayClasses = (goal, { wide = false } = {}) => {
    const range = wide ? "Root" : goal;
    return [
      ayRoot, ayGoal(goal), { "@type": "Class", "@id": "Other", "@inherits": "Root", "@key": ayRandom, label: "xsd:string" },
      { "@type": "Class", "@id": "Link", "@inherits": "Root", "@key": ayHash("a", "b"), a: range, b: "Other", note: ayOpt("xsd:string") },
      { "@type": "Class", "@id": "Sign", "@inherits": "Root", "@key": ayHash("subject"), subject: "Root" },
      { "@type": "Class", "@id": "Part", "@subdocument": [], "@key": ayRandom, partId: "xsd:string", about: ayOpt(range) },
      { "@type": "Class", "@id": "Holder", "@inherits": "Root", "@key": ayRandom, one: ayOpt(range), many: aySet(range, wide ? 0 : 1), any: aySet("Root"), parts: { "@type": "List", "@class": "Part" } },
    ];
  };
  const ayLinkId = (goal) => `Link/${aiHash([`${aiBase}${goal}/g1`, `${aiBase}Other/o1`])}`;
  const aySignId = (goal) => `Sign/${aiHash([`${aiBase}${ayLinkId(goal)}`])}`;
  const ayRecords = [
    ...ayGoals, { "@type": "Other", "@id": "Other/o1", label: "other" }, { "@type": "Link", a: "Goal/g1", b: "Other/o1", note: "kept" }, { "@type": "Sign", subject: ayLinkId("Goal") },
    { "@type": "Holder", "@id": "Holder/h", one: "Goal/g1", many: ["Goal/g1", "Goal/g2"], any: ["Goal/g2", "Other/o1"], parts: [{ "@type": "Part", partId: "p1", about: "Goal/g1" }] },
  ];
  const ayRekey = (cls, ...fields) => ({ "@type": "ChangeKey", class: cls, ...(fields.length ? { key: "Hash", fields } : { key: "Random" }) });
  // Link before Sign on the way back: Sign's key is over the Link's id.
  const ayRename = [ayRekey("Link"), ayRekey("Sign"), ayMove, ayRekey("Link", "a", "b"), ayRekey("Sign", "subject")];
  // What the rename should leave: every old name replaced, and the two Hash ids computed again.
  const ayExpect = (list) => JSON.parse(JSON.stringify(list).replaceAll(aySignId("Goal"), aySignId("Target")).replaceAll(ayLinkId("Goal"), ayLinkId("Target")).replaceAll('"Goal/', '"Target/').replaceAll('"Goal"', '"Target"'));
  // Documents compared by content, a Set's order and the nested ids left out.
  const aySorted = (list) => list.map((d) => `${d["@id"]} ${deepCanon(Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Array.isArray(v) && typeof v[0] === "string" ? [...v].sort() : v])))}`).sort().join("\n");
  await ayFresh(ayClasses("Goal"), ayRecords);
  const ayOneExpected = aySorted(ayExpect(await ayAll()));
  const ayOne = await ayMigrate(ayRename);
  const ayOneSchema = (await api("GET", ay("branch/main", "graph_type=schema&as_list=true"))).json ?? [];
  const ayOneHolds = ayOne.status === 200 && aySorted(await ayAll()) === ayOneExpected && !JSON.stringify(ayOneSchema).includes('"Goal"');
  record("AY6a", ayOneHolds ? "PASS" : "FAIL", `the whole rename as one migration, no schema write before or after it: ${aySay(ayOne)}${ayOne.status === 200 ? `, documents and schema ${ayOneHolds ? "as they should be" : "WRONG"}` : ""}`);

  const ayBefore = await ayFresh(ayClasses("Goal"), ayRecords);
  const ayDocsBefore = await ayAll();
  const ayWiden = await ayWriteSchema(ayClasses("Goal", { wide: true }), "ay widen");
  const ayMoved = await ayMigrate(ayRename);
  const ayMovedCommit = (await api("GET", `/api/log/admin/${MIGRATION_DB}/local/branch/main?count=1`)).json?.[0];
  const ayNarrow = await ayWriteSchema(ayClasses("Target"), "ay narrow");
  ayDocs = await ayAll();
  const ayExpected = ayExpect(ayDocsBefore);
  const ayUpsert = await api("PUT", ay("branch/main", `create=true&${commit("ay upsert by key")}`), [{ "@type": "Link", a: "Target/g1", b: "Other/o1", note: "edited" }]);
  const ayLinks = (await ayAll()).filter((d) => d["@type"] === "Link").length;
  record("AY6", [ayWiden, ayMoved, ayNarrow, ayUpsert].every((x) => x.status === 200) && aySorted(ayDocs) === aySorted(ayExpected) && ayLinks === 1 ? "PASS" : "FAIL",
    `widen by a schema write ${aySay(ayWiden)}; Hash to Random, MoveClass, Random to Hash in one migration ${aySay(ayMoved)}; narrow by a schema write ${aySay(ayNarrow)}; every document as the rename should leave it: ${aySorted(ayDocs) === aySorted(ayExpected)}; Goal/g1 keeps its key part (Target/g1: ${ayDocs.some((d) => d["@id"] === "Target/g1")}), the Link and the Sign about it do NOT: their ids are AI's formula over the new names (${ayDocs.some((d) => d["@id"] === ayLinkId("Target"))}, ${ayDocs.some((d) => d["@id"] === aySignId("Target"))}); an upsert by key then replaces (${ayLinks} Link)`);
  record("AY7", "INFO",
    `the migration's commit: author ${ayMovedCommit?.author}, message ${short(ayMovedCommit?.message)}, the metadata sent ${ayMovedCommit?.metadata ? "kept" : "DROPPED, so the operator's marker (ADR-0062, AF) is not on it"}; its own \`migration\` field ${ayMovedCommit?.migration ? "holds the operations: " + short(ayMovedCommit.migration).slice(0, 90) : "is absent"}`);

  // AZ: the commit before the migration, read after it.
  const azOld = await ayGet(`commit/${ayBefore}`, "Goal/g1"), azNew = await ayGet(`commit/${ayBefore}`, "Target/g1"), azGone = await ayGet("branch/main", "Goal/g1"), azLink = await ayGet(`commit/${ayBefore}`, ayLinkId("Goal"));
  record("AZ1", azOld.status === 200 && azOld.json?.["@type"] === "Goal" && azOld.dataVersion === `commit:${ayBefore}` && azLink.json?.a === "Goal/g1" && azNew.status === 404 && azGone.status === 404 ? "PASS" : "FAIL",
    `at the commit before the rename the old id is ${azOld.status} ${short(azOld.json)} from ${azOld.dataVersion}, the Hash-keyed Link under its old id names ${short(azLink.json?.a)}, and the new id is ${azNew.status}; at the head the old id is ${azGone.status}`);
  const azDocs = await ayAll(`commit/${ayBefore}`);
  const azSchema = (await api("GET", ay(`commit/${ayBefore}`, "graph_type=schema&as_list=true"))).json ?? [];
  const azQuery = await api("POST", ay(`commit/${ayBefore}`, ""), { type: "Goal", as_list: true, query: { label: "one" } }, { "X-HTTP-Method-Override": "GET" });
  record("AZ2", aySorted(azDocs) === aySorted(ayDocsBefore) && azSchema.some((e) => e["@id"] === "Goal") && !azSchema.some((e) => e["@id"] === "Target") && azQuery.json?.length === 1 ? "PASS" : "FAIL",
    `the whole state there is what it was before the migration: ${aySorted(azDocs) === aySorted(ayDocsBefore)}; its schema has Goal and not Target: ${azSchema.some((e) => e["@id"] === "Goal") && !azSchema.some((e) => e["@id"] === "Target")}; a template query by the old class finds ${azQuery.json?.length}`);
  const azHistory = async (id) => { const res = await api("GET", `/api/history/admin/${MIGRATION_DB}/local/branch/main?id=${encodeURIComponent(id)}`); return Array.isArray(res.json) ? res.json.map((e) => e.message) : `${res.status} ${errType(res)}`; };
  record("AZ3", "INFO", `a document's history does not cross the rename: under Goal/g1 ${short(await azHistory("Goal/g1"))}; under Target/g1 ${short(await azHistory("Target/g1"))}`);

  // AY8: branches migrated apart (decision 4: every branch in one run). One edit to a renamed record on each side.
  const ayApply = (base, source) => api("POST", `/api/apply/admin/${MIGRATION_DB}/local/branch/main`, { before_commit: base, after_commit: source, commit_info: { author: "merger@example", message: "ay merge" } });
  const ayDiverge = async (migrated) => {
    const base = await ayFresh([ayRoot, ayGoal("Goal")], ayGoals);
    for (const name of ["work", "base"]) ayMust(await api("POST", `/api/branch/admin/${MIGRATION_DB}/local/branch/${name}`, { origin: `admin/${MIGRATION_DB}/local/branch/main` }), `ay branch ${name}`);
    ayMust(await api("PUT", ay("branch/work", commit("ay work edits g1")), { "@type": "Goal", "@id": "Goal/g1", label: "one, on work" }), "ay work edit");
    ayMust(await api("PUT", ay("branch/main", commit("ay main edits g2")), { "@type": "Goal", "@id": "Goal/g2", label: "two, on main" }), "ay main edit");
    for (const branch of migrated) ayMust(await ayMigrate([ayMove], { branch }), `ay migrate ${branch}`);
    return base;
  };
  const ayLabels = async () => Object.fromEntries((await ayAll()).map((d) => [d["@id"], d.label]));
  let ayBase = await ayDiverge(["main", "work"]);
  const ayApart = await ayApply(ayBase, await ayHead("work"));
  ayBase = await ayDiverge(["main"]);
  const ayStale = await ayApply(ayBase, await ayHead("work"));
  const ayStaleLabels = await ayLabels();
  await ayDiverge(["main", "work", "base"]);
  const ayRebased = await ayApply(await ayHead("base"), await ayHead("work"));
  const ayRebasedLabels = await ayLabels();
  record("AY8", "INFO",
    `work edited g1 and main edited g2, then: both migrated and merged from their common ancestor ${ayApart.status} ${short((ayApart.json?.["api:witnesses"] ?? []).map((w) => `${w["@op"]} ${String(w["@id_already_exists"] ?? "").replace(aiBase, "")}`))}; only main migrated ${ayStale.status}, ${ayStaleLabels["Target/g1"] === "one, on work" ? "the edit kept" : `work's edit ${ayStale.status === 200 ? "LOST WITH NO CONFLICT" : "not merged"} (${short(ayStaleLabels)})`}; both migrated and merged from a copy of the ancestor migrated the same way ${ayRebased.status} ${short(ayRebasedLabels)}`);

  // AY9: the same for a branch with nothing unmerged when main is migrated; the edits come after.
  const ayCut = (name) => api("POST", `/api/branch/admin/${MIGRATION_DB}/local/branch/${name}`, { origin: `admin/${MIGRATION_DB}/local/branch/main` });
  const ayEdit = async (branch, id, label) => ayMust(await api("PUT", ay(`branch/${branch}`, commit(`ay ${branch} edits ${id}`)), { "@type": "Target", "@id": `Target/${id}`, label }), `ay ${branch} edit`);
  const ayOrigin = await ayFresh([ayRoot, ayGoal("Goal")], ayGoals);
  for (const name of ["beside", "left"]) ayMust(await ayCut(name), `ay branch ${name}`);
  for (const branch of ["main", "beside"]) ayMust(await ayMigrate([ayMove], { branch }), `ay migrate ${branch}`);
  const ayCrossed = await ayHead();
  ayMust(await ayCut("again"), "ay branch again");
  await ayEdit("beside", "g1", "one, beside");
  const ayBeside = await ayApply(ayOrigin, await ayHead("beside"));
  const ayLeft = await api("POST", `/api/apply/admin/${MIGRATION_DB}/local/branch/left`, { before_commit: ayOrigin, after_commit: ayCrossed, commit_info: { author: "merger@example", message: "ay main into left" } });
  await ayEdit("again", "g1", "one, again");
  await ayEdit("main", "g2", "two, on main");
  const ayAgain = await ayApply(ayCrossed, await ayHead("again"));
  const ayAgainLabels = await ayLabels();
  record("AY9", ayAgain.status === 200 && ayAgainLabels["Target/g1"] === "one, again" && ayAgainLabels["Target/g2"] === "two, on main" ? "PASS" : "FAIL",
    `a branch with nothing unmerged when main is migrated: cut again from the migrated main, both then edited, merged ${ayAgain.status} ${short(ayAgainLabels)}; migrated beside main instead, then edited, merged ${ayBeside.status} ${short((ayBeside.json?.["api:witnesses"] ?? []).map((w) => w["@op"]))}; left as it was, the migrated main applied to it ${aySay(ayLeft)}`);

  // BA: the renames ADR-0086 proposes, on a record shaped like DesignFinding: a required text field,
  // a required enum field, a Set of references to any record (no minimum here: AY4 is known), and a
  // sign-off Hash-keyed over a reference to any record, as an Attestation about one is.
  const baEnum = (name) => ({ "@type": "Enum", "@id": name, "@value": ["Open", "Addressed", "Dismissed"] });
  const baFinding = (cls = "Finding", { text = "finding", status = "FindingStatus" } = {}) =>
    ({ "@type": "Class", "@id": cls, "@inherits": "Root", "@key": ayRandom, [text]: "xsd:string", status, subject: aySet("Root") });
  const baSign = { "@type": "Class", "@id": "Sign", "@key": ayHash("subject"), subject: "Root" };
  const baClasses = [ayRoot, ayGoal("Goal"), baEnum("FindingStatus"), baFinding(), baSign];
  const baRecords = [ayGoals[0], { "@type": "Finding", "@id": "Finding/f1", finding: "one", status: "Open", subject: ["Goal/g1"] },
    { "@type": "Finding", "@id": "Finding/f2", finding: "two", status: "Dismissed", subject: [] }, { "@type": "Sign", subject: "Finding/f1" }];
  const baSchemaOf = async (id) => (await api("GET", ay("branch/main", `graph_type=schema&id=${id}`))).json;
  const baEnums = async () => (await api("GET", ay("branch/main", "graph_type=schema&as_list=true"))).json.filter((x) => x["@type"] === "Enum").map((x) => x["@id"]).sort().join(", ");
  const baValues = async (cls, field) => (await ayAll()).filter((d) => d["@type"] === cls).map((d) => `${d["@id"]} ${d[field]}`).sort().join(", ");

  await ayObstacle("BA1", "MoveClass of an enum a required field is typed to, with documents holding its values", baClasses, baRecords,
    { "@type": "MoveClass", from: "FindingStatus", to: "IssueStatus" },
    async () => (await baSchemaOf("Finding"))?.status === "IssueStatus" && (await baValues("Finding", "status")) === "Finding/f1 Open, Finding/f2 Dismissed");
  await ayObstacle("BA2", "MoveClassProperty of a required string field, with documents holding it", baClasses, baRecords,
    { "@type": "MoveClassProperty", class: "Finding", from: "finding", to: "issue" },
    async () => (await baSchemaOf("Finding"))?.issue === "xsd:string" && (await baValues("Finding", "issue")) === "Finding/f1 one, Finding/f2 two");

  // BA3: the enum renamed on 12.0.7 without MoveClass. A cast between enums, or from an enum to a
  // string, loses every value (instance_not_cardinality_one, with a default too), so the values are
  // copied by a write into a field typed to the new enum.
  await ayFresh(baClasses, baRecords);
  const ba3 = [];
  ba3.push(aySay(await ayMigrate([{ "@type": "CreateClass", class_document: baEnum("IssueStatus") },
    { "@type": "CreateClassProperty", class: "Finding", property: "status2", type: ayOpt("IssueStatus") }])));
  const ba3Copies = (await ayAll()).filter((d) => d["@type"] === "Finding").map((d) => ({ ...d, status2: d.status }));
  ba3.push(aySay(await api("PUT", ay("branch/main", commit("ba3 values copied")), ba3Copies)));
  ba3.push(aySay(await ayMigrate([{ "@type": "DeleteClassProperty", class: "Finding", property: "status" },
    { "@type": "MoveClassProperty", class: "Finding", from: "status2", to: "status" }, { "@type": "DeleteClass", class: "FindingStatus" }])));
  ba3.push(aySay(await ayWriteSchema([ayRoot, ayGoal("Goal"), baEnum("IssueStatus"), baFinding("Finding", { status: "IssueStatus" }), baSign], "ba3 the field required again")));
  const [ba3Enums, ba3Field, ba3Values] = [await baEnums(), (await baSchemaOf("Finding"))?.status, await baValues("Finding", "status")];
  record("BA3", ba3.every((s) => s === "200") && ba3Enums === "IssueStatus" && ba3Field === "IssueStatus" && ba3Values === "Finding/f1 Open, Finding/f2 Dismissed" ? "PASS" : "FAIL",
    `the enum renamed without MoveClass, in four commits: a migration adding IssueStatus and an Optional field typed to it ${ba3[0]}; each value copied by a write ${ba3[1]}; a migration deleting the old field, renaming the new one and deleting FindingStatus ${ba3[2]}; a schema write making it required ${ba3[3]}. Enums now ${ba3Enums}, the field typed ${ba3Field}, the values ${ba3Values}`);

  // BA4: the class and its text field renamed in one migration, the sign-off rekeyed around the move as AY6 does.
  await ayFresh(baClasses, baRecords);
  r = await ayMigrate([ayRekey("Sign"), { "@type": "MoveClass", from: "Finding", to: "Issue" },
    { "@type": "MoveClassProperty", class: "Issue", from: "finding", to: "issue" }, ayRekey("Sign", "subject")]);
  const ba4Docs = await ayAll(), ba4Sign = `Sign/${aiHash([`${aiBase}Issue/f1`])}`;
  record("BA4", r.status === 200 && ayIds(ba4Docs) === ["Goal/g1", "Issue/f1", "Issue/f2", ba4Sign].sort().join(", ") && (await baValues("Issue", "issue")) === "Issue/f1 one, Issue/f2 two" ? "PASS" : "FAIL",
    `MoveClass of the class (no field typed to it) and MoveClassProperty of its text field in one migration, the sign-off's key set to Random and back: ${aySay(r)}; ids now ${ayIds(ba4Docs)}, the sign-off's AI's formula over Issue/f1 (${ba4Docs.some((d) => d["@id"] === ba4Sign)}); text ${await baValues("Issue", "issue")}`);

  // BB: removal in place of an ending mark (ADR-0085 open questions 5 and 6). Unit is a design unit;
  // Place a placement Hash-keyed over its two ends (ADR-0080's SubunitLink); Note names any record in a
  // Set (DesignNote.subject), Opt one in an Optional field; Sign is a sign-off Hash-keyed over one
  // (Attestation). Three kinds of pointer name a record as it was at a commit (question 5), each beside
  // that commit in asOf: a field typed to a Foreign type (schema-reference-guide.md: "no referential
  // integrity checking") holding the record's own IRI, the same holding an IRI under another base, and
  // a string (Pinned, the note a removal carries, question 6).
  const bbWasBase = "terminusdb:///pc/was/";
  const bbClasses = [ayRoot, ayGoal("Unit"),
    { "@type": "Class", "@id": "Place", "@inherits": "Root", "@key": ayHash("parent", "child"), parent: "Unit", child: "Unit" },
    { "@type": "Class", "@id": "Note", "@inherits": "Root", "@key": ayRandom, text: "xsd:string", subject: aySet("Root") },
    { "@type": "Class", "@id": "Opt", "@key": ayRandom, maybe: ayOpt("Root") },
    { "@type": "Class", "@id": "Sign", "@key": ayHash("subject"), subject: "Root" },
    { "@type": "Foreign", "@id": "Was" },
    { "@type": "Class", "@id": "Pointer", "@key": ayRandom, was: "Was", asOf: "xsd:string" },
    { "@type": "Class", "@id": "Pinned", "@inherits": "Root", "@key": ayRandom, text: "xsd:string", wasId: "xsd:string", asOf: "xsd:string" }];
  const bbUnit = (n, label) => ({ "@type": "Unit", "@id": `Unit/${n}`, label });
  const bbRecords = [bbUnit("u1", "course"), bbUnit("u2", "two"), bbUnit("u3", "three"),
    { "@type": "Place", parent: "Unit/u1", child: "Unit/u2" }, { "@type": "Place", parent: "Unit/u1", child: "Unit/u3" },
    { "@type": "Note", "@id": "Note/n1", text: "why two and three", subject: ["Unit/u2", "Unit/u3"] },
    { "@type": "Sign", subject: "Unit/u2" }];
  const bbPath = (branch = "main") => `admin/${MIGRATION_DB}/local/branch/${branch}`;
  const bbLog = async (branch = "main") => (await api("GET", `/api/log/${bbPath(branch)}?count=100`)).json ?? [];
  // A DELETE that succeeds answers 204 (AC2); every other write 200.
  const bbMust = (res, what) => { if (res.status !== 200 && res.status !== 204) throw new Error(`${what}: ${res.status} ${short(res.json)}`); return res; };
  const bbHas = async (id, ref = "branch/main") => (await ayGet(ref, id)).status !== 404;
  const bbSay = (res) => {
    if (res.status === 200 || res.status === 204) return String(res.status);
    const said = [...(res.json?.["system:witnesses"] ?? []).map((w) => w["@type"]),
      ...(res.json?.["api:witnesses"] ?? res.json?.["api:error"]?.["api:conflicts"] ?? []).map((w) => w["@op"] ?? w["@type"] ?? Object.keys(w).join("/"))];
    return `${res.status} ${said.length ? said.join(",") : errType(res)}`;
  };
  const bbPatch = (patch, message, branch = "main", headers = {}) => api("POST", `/api/patch/${bbPath(branch)}`, { patch, author: "remover@example", message }, headers);
  const bbDel = (id) => ({ "@op": "Delete", "@delete": { "@id": id } });
  const bbDiff = async (from, to) => (await api("POST", `/api/diff/admin/${MIGRATION_DB}`, { before_data_version: from, after_data_version: to })).json;
  const bbOps = (diff) => (Array.isArray(diff) ? diff : []).map((e) => `${e["@op"] ?? "Patch"} ${(e["@id"] ?? e["@delete"]?.["@id"] ?? e["@delete"] ?? e["@insert"]?.["@id"] ?? "").replace(aiBase, "").replace(/\/[0-9a-f]{64}$/, "/<hash>")}`).sort();
  const bbNaming = async (ref = "branch/main") => {
    const all = await ayAll(ref);
    return { place: all.find((d) => d["@type"] === "Place" && d.child === "Unit/u2")?.["@id"], sign: all.find((d) => d["@type"] === "Sign" && d.subject === "Unit/u2")?.["@id"] };
  };
  // The removal by ordinary writes, as a hub's routes could make it today: the note rewritten, the unit
  // and what must go with it deleted, and the note saying why, which names the unit by a string.
  const bbRemoveOn = async (branch, asOf) => {
    const { place, sign } = await bbNaming(`branch/${branch}`);
    bbMust(await api("PUT", ay(`branch/${branch}`, commit("bb the note no longer names two")), { "@type": "Note", "@id": "Note/n1", text: "why two and three", subject: ["Unit/u3"] }), "bb note");
    bbMust(await api("DELETE", ay(`branch/${branch}`, commit("bb remove two")), ["Unit/u2", place, sign]), "bb remove");
    bbMust(await api("POST", ay(`branch/${branch}`, commit("bb why two went")), { "@type": "Pinned", "@id": "Pinned/p1", text: "two dropped: merged into three", wasId: "Unit/u2", asOf }), "bb pinned");
  };

  // BB1: a DELETE of several ids is checked as the state it leaves.
  await ayFresh(bbClasses, bbRecords);
  const bb1Names = await bbNaming(), bb1Commits = (await bbLog()).length;
  const bb1Partial = await api("DELETE", ay("branch/main", commit("bb1 unit and placement")), ["Unit/u2", bb1Names.place]);
  const bb1PartialLanded = (await bbLog()).length !== bb1Commits;
  bbMust(await api("DELETE", ay("branch/main", commit("bb1 the note naming two")), ["Note/n1"]), "bb1 drop n1");
  const bb1Before = (await bbLog()).length;
  const bb1All = await api("DELETE", ay("branch/main", commit("bb1 unit first, then what names it")), ["Unit/u2", bb1Names.place, bb1Names.sign]);
  const bb1Landed = (await bbLog()).length - bb1Before;
  const bb1Gone = !(await bbHas("Unit/u2")) && !(await bbHas(bb1Names.place)) && !(await bbHas(bb1Names.sign));
  record("BB1", bb1Partial.status !== 204 && !bb1PartialLanded && bb1All.status === 204 && bb1Landed === 1 && bb1Gone ? "PASS" : "FAIL",
    `DELETE [unit, its placement] while a note and a sign-off name the unit: ${bbSay(bb1Partial)}, ${bb1PartialLanded ? "a commit landed" : "nothing written"}; with the note gone, DELETE [unit, placement, sign-off] in that order: ${bbSay(bb1All)}, ${bb1Landed} commit, all three ${bb1Gone ? "gone" : "NOT all gone"}`);

  // BB2, BB4: one referrer of each kind naming Unit/u5, which is then deleted by DELETE (BB2) or by a patch (BB4).
  const bbKinds = [
    ["required", { "@type": "Sign", subject: "Unit/u5" }, (d) => d.subject],
    ["Optional", { "@type": "Opt", "@id": "Opt/o", maybe: "Unit/u5" }, (d) => d.maybe],
    ["Set", { "@type": "Note", "@id": "Note/n5", text: "t", subject: ["Unit/u5", "Unit/u1"] }, (d) => d.subject],
    ["Foreign, own IRI", { "@type": "Pointer", "@id": "Pointer/p", was: "Unit/u5", asOf: "x" }, (d) => d.was],
    ["Foreign, another base", { "@type": "Pointer", "@id": "Pointer/p", was: `${bbWasBase}Unit/u5`, asOf: "x" }, (d) => d.was],
    ["string", { "@type": "Pinned", "@id": "Pinned/p", text: "t", wasId: "Unit/u5", asOf: "x" }, (d) => d.wasId]];
  const bbKindRun = async (remove) => {
    const out = [];
    for (const [kind, doc, field] of bbKinds) {
      await ayFresh(bbClasses, [bbUnit("u1", "one"), bbUnit("u5", "five"), doc]);
      const res = await remove();
      const referrer = (await ayAll()).find((d) => d["@type"] === doc["@type"]);
      out.push({ kind, res, after: referrer ? field(referrer) : "(gone)", gone: !(await bbHas("Unit/u5")) });
    }
    return out;
  };
  const bb2 = await bbKindRun(() => api("DELETE", ay("branch/main", commit("bb2 delete five")), ["Unit/u5"]));
  const bb2Allowed = bb2.filter((x) => x.res.status === 204).map((x) => x.kind).join(", ");
  record("BB2", bb2Allowed === "Foreign, another base, string" ? "PASS" : "FAIL",
    `DELETE of a unit one record names, by the kind of field naming it: ${bb2.map((x) => `${x.kind} ${bbSay(x.res)}`).join("; ")}`);

  // BB3: the whole removal as one patch: the note's Set rewritten (ForceValue, as BB5 finds), the three
  // records deleted, and the note saying why inserted.
  let bbBase = await ayFresh(bbClasses, bbRecords);
  const bb3Names = await bbNaming(), bb3Before = (await bbLog()).length;
  const bb3 = await bbPatch([
    { "@id": "Note/n1", subject: { "@op": "ForceValue", "@after": ["Unit/u3"] } },
    bbDel(bb3Names.place), bbDel(bb3Names.sign), bbDel("Unit/u2"),
    { "@op": "Insert", "@insert": { "@id": "Pinned/p1", "@type": "Pinned", text: "two dropped: merged into three", wasId: "Unit/u2", asOf: bbBase } }],
  "Remove two: merged into three");
  const bb3Head = (await bbLog("main"))[0];
  const bb3Landed = (await bbLog()).length - bb3Before;
  const bb3Ids = ayIds(await ayAll());
  const bb3Note = (await ayGet("branch/main", "Note/n1")).json?.subject;
  record("BB3", bb3.status === 200 && bb3Landed === 1 && bb3Ids === ["Note/n1", "Pinned/p1", "Unit/u1", "Unit/u3", ...(await ayAll()).filter((d) => d["@type"] === "Place" && d.child === "Unit/u3").map((d) => d["@id"])].sort().join(", ") && short(bb3Note) === '["Unit/u3"]' ? "PASS" : "FAIL",
    `POST /api/patch with a ForceValue on the note's Set, three Deletes and an Insert: ${bbSay(bb3)}, ${bb3Landed} commit by ${bb3Head?.author}, message ${short(bb3Head?.message)}; ids now ${bb3Ids.replace(/[0-9a-f]{64}/g, "<hash>")}; the note's subject ${short(bb3Note)}`);

  // BB9 reads the history and the diff of that commit; BB7 the pointer it wrote.
  const bb9History = (await api("GET", `/api/history/${bbPath()}?id=${encodeURIComponent("Unit/u2")}&start=0&count=20&diff=true`)).json;
  const bb9Ops = bbOps(await bbDiff(bbBase, bb3Head?.identifier));
  const bb7Pinned = (await ayGet("branch/main", "Pinned/p1")).json;
  const bb7At = (await ayGet(`commit/${bb7Pinned?.asOf}`, bb7Pinned?.wasId ?? "Unit/u2")).json;

  // BB4: a patch's Delete does not refuse a referrer as DELETE does: it removes the reference from it.
  const bb4 = await bbKindRun(() => bbPatch([bbDel("Unit/u5")], "bb4 delete five"));
  const bb4Rewritten = bb4.filter((x) => x.res.status === 200 && x.kind !== "string" && x.kind !== "Foreign, another base");
  record("BB4", bb4Rewritten.length === 0 ? "PASS" : "FAIL",
    `a patch deleting a unit one record names, by the kind of field naming it (status; the referrer's field after): ${bb4.map((x) => `${x.kind} ${bbSay(x.res)}; ${short(x.after)}`).join(" | ")}. FAIL: the patch endpoint removes the edge from a referrer it was not given, a required Foreign field included, which leaves that record short of its schema`);

  // BB5: the diff endpoint's form of a Set change, sent back as a patch. The docs say a patch is in the
  // form the diff produces (patch-endpoint.md); BB3 uses ForceValue instead.
  let bb5Base = await ayFresh(bbClasses, bbRecords);
  ayMust(await api("POST", `/api/branch/${bbPath("draft")}`, { origin: bbPath() }), "bb5 draft");
  await bbRemoveOn("draft", bb5Base);
  const bb5Diff = await bbDiff(bb5Base, await ayHead("draft"));
  const bb5NotePatch = (Array.isArray(bb5Diff) ? bb5Diff : []).find((e) => e["@id"] === "Note/n1" || e["@id"] === `${aiBase}Note/n1`);
  const bb5Back = await bbPatch([bb5NotePatch], "bb5 the diff's Set patch");
  const bb5Swap = await bbPatch([{ "@id": "Note/n1", subject: { "@op": "SwapValue", "@before": ["Unit/u2", "Unit/u3"], "@after": ["Unit/u3"] } }], "bb5 SwapValue on the Set");
  const bb5Rest = (Array.isArray(bb5Diff) ? bb5Diff : []).filter((e) => e !== bb5NotePatch);
  const bb5Others = await bbPatch([{ "@id": "Note/n1", subject: { "@op": "ForceValue", "@after": ["Unit/u3"] } }, ...bb5Rest], "bb5 the rest of the diff");
  const bb5Same = JSON.stringify(await ayAll()) === JSON.stringify(await ayAll("branch/draft"));
  record("BB5", bb5Back.status === 200 ? "PASS" : "FAIL",
    `the draft's removal (four commits by PUT, DELETE, POST) read back as a diff: ${short(bbOps(bb5Diff))}; its Set change ${short(bb5NotePatch?.subject?.["@op"])} sent back as a patch: ${bbSay(bb5Back)}; a SwapValue of the whole Set: ${bbSay(bb5Swap)}; the diff's Deletes and Insert with a ForceValue for the Set: ${bbSay(bb5Others)}, main then ${bb5Same ? "equal to" : "DIFFERENT FROM"} the draft`);

  // BB6: whether /api/patch holds TerminusDB-Data-Version, as the document API does (check M).
  await ayFresh(bbClasses, [bbUnit("u1", "one"), bbUnit("u8", "eight"), bbUnit("u9", "nine")]);
  const bb6Token = (await api("GET", ay("branch/main", "as_list=true"))).dataVersion;
  ayMust(await api("PUT", ay("branch/main", commit("bb6 an unrelated write")), bbUnit("u1", "one, again")), "bb6 unrelated");
  const bb6Stale = await bbPatch([bbDel("Unit/u9")], "bb6 stale", "main", { "TerminusDB-Data-Version": bb6Token });
  const bb6Fresh = (await api("GET", ay("branch/main", "as_list=true"))).dataVersion;
  const bb6Current = await bbPatch([bbDel("Unit/u8")], "bb6 current", "main", { "TerminusDB-Data-Version": bb6Fresh });
  record("BB6", bb6Stale.status !== 200 ? "PASS" : "INFO",
    `a patch sent with a data version read before another write: ${bbSay(bb6Stale)}${bb6Stale.status === 200 ? ", applied: the endpoint does not hold the token, so a hub using it checks the head itself inside Store.exclusive" : ""}; with the current one: ${bbSay(bb6Current)}, the response's data version ${short(bb6Current.dataVersion)}`);

  // BB7: the string pointer BB3 wrote, a pointer to nothing, and a pointer field added with records present.
  const bb7Never = await api("POST", ay("branch/main", commit("bb7 a pointer to nothing")), [
    { "@type": "Pinned", "@id": "Pinned/p2", text: "never was", wasId: "Unit/never", asOf: "x" },
    { "@type": "Pointer", "@id": "Pointer/p2", was: "Unit/never", asOf: "x" }]);
  const bb7Schema = await ayWriteSchema(bbClasses.map((c) => (c["@id"] === "Note" ? { ...c, wasId: ayOpt("xsd:string"), was: ayOpt("Was") } : c)), "bb7 Note gains its pointer fields");
  const bb7Use = await api("POST", ay("branch/main", commit("bb7 a note naming a unit as it was")), { "@type": "Note", "@id": "Note/n9", text: "why", subject: ["Unit/u1"], wasId: "Unit/u9", was: `${bbWasBase}Unit/u9` });
  record("BB7", bb7Pinned?.wasId === "Unit/u2" && bb7At?.label === "two" && bb7Never.status === 200 && bb7Schema.status === 200 && bb7Use.status === 200 ? "PASS" : "FAIL",
    `after BB3 the note saying why names ${short(bb7Pinned?.wasId)}, and that id read at its asOf is ${short(bb7At?.label)}; a string and a Foreign pointer to an id that never existed: ${bbSay(bb7Never)}; a schema write adding an Optional string and an Optional Foreign field to Note with records present: ${bbSay(bb7Schema)}, then a record using both: ${bbSay(bb7Use)}`);

  // BB8: a removal merged with its pointer, by the kind of pointer.
  const bbApply = (base, source, target = "main") => api("POST", `/api/apply/${bbPath(target)}`, { before_commit: base, after_commit: source, commit_info: { author: "merger@example", message: "bb merge" } });
  const bb8 = [];
  for (const [kind, pointer] of [["Foreign, own IRI", { "@type": "Pointer", "@id": "Pointer/p", was: "Unit/u5", asOf: "x" }],
    ["Foreign, another base", { "@type": "Pointer", "@id": "Pointer/p", was: `${bbWasBase}Unit/u5`, asOf: "x" }],
    ["string", { "@type": "Pinned", "@id": "Pinned/p", text: "t", wasId: "Unit/u5", asOf: "x" }]]) {
    const base = await ayFresh(bbClasses, [bbUnit("u1", "one"), bbUnit("u5", "five")]);
    ayMust(await api("POST", `/api/branch/${bbPath("draft")}`, { origin: bbPath() }), "bb8 draft");
    bbMust(await api("DELETE", ay("branch/draft", commit("bb8 remove five")), ["Unit/u5"]), "bb8 remove");
    bbMust(await api("POST", ay("branch/draft", commit("bb8 the pointer")), pointer), "bb8 pointer");
    const res = await bbApply(base, await ayHead("draft"));
    bb8.push({ kind, res, gone: !(await bbHas("Unit/u5")) });
  }
  record("BB8", bb8.filter((x) => x.res.status === 200 && x.gone).map((x) => x.kind).join(", ") === "Foreign, another base, string" ? "PASS" : "FAIL",
    `a branch that removed a unit and wrote a pointer to it, merged into main: ${bb8.map((x) => `${x.kind} ${bbSay(x.res)}`).join("; ")} (a Foreign value equal to the removed id is a reference to apply, unchecked on insert as it is)`);

  record("BB9", Array.isArray(bb9History) && bb9History[0]?.message === "Remove two: merged into three" && bb9Ops.includes("Delete Unit/u2") ? "PASS" : "FAIL",
    `GET /api/history of the removed Unit/u2: ${Array.isArray(bb9History) ? `${bb9History.length} entries, newest ${short(bb9History[0]?.message)} with diff ${short(bb9History[0]?.diff)}` : short(bb9History)}; the diff across BB3's commit: ${short(bb9Ops)}`);

  // BB10 to BB13: merges. A removal on drop; on main nothing (BB10), an edit to the unit (BB11), a new
  // note naming it (BB13); and the reverse of BB11, an edit on a branch merged into a main that removed it (BB12).
  const bbFreshDrop = async () => {
    const base = await ayFresh(bbClasses, bbRecords);
    ayMust(await api("POST", `/api/branch/${bbPath("drop")}`, { origin: bbPath() }), "bb drop");
    await bbRemoveOn("drop", base);
    return base;
  };
  let bbB = await bbFreshDrop();
  const bb10 = await bbApply(bbB, await ayHead("drop"));
  const bb10Same = JSON.stringify(await ayAll()) === JSON.stringify(await ayAll("branch/drop"));
  record("BB10", bb10.status === 200 && bb10Same ? "PASS" : "FAIL", `a removal merged into an unchanged main: ${bbSay(bb10)}, main then ${bb10Same ? "equal to" : "DIFFERENT FROM"} the branch`);

  bbB = await bbFreshDrop();
  ayMust(await api("PUT", ay("branch/main", commit("bb11 two edited on main")), bbUnit("u2", "two, revised")), "bb11 edit");
  const bb11Head = await ayHead();
  const bb11 = await bbApply(bbB, await ayHead("drop"));
  const bb11Unit = await ayGet("branch/main", "Unit/u2");
  record("BB11", bb11.status !== 200 && (await ayHead()) === bb11Head ? "PASS" : "FAIL",
    `a removal merged into a main that edited the unit meanwhile: ${bbSay(bb11)}; main's unit then ${bb11Unit.status === 404 ? "GONE, the edit lost without a conflict" : short(bb11Unit.json?.label)}${bb11.status === 200 ? " (12.1.0-rc4 detects delete-versus-edit in squash apply, #2665: FAIL is the pinned release's known state)" : ""}`);

  bbB = await ayFresh(bbClasses, bbRecords);
  ayMust(await api("POST", `/api/branch/${bbPath("edit")}`, { origin: bbPath() }), "bb12 edit branch");
  ayMust(await api("PUT", ay("branch/edit", commit("bb12 two edited on a branch")), bbUnit("u2", "two, revised")), "bb12 edit");
  await bbRemoveOn("main", bbB);
  const bb12Head = await ayHead();
  const bb12 = await bbApply(bbB, await ayHead("edit"));
  const bb12Unit = await ayGet("branch/main", "Unit/u2");
  record("BB12", bb12.status !== 200 && (await ayHead()) === bb12Head ? "PASS" : "FAIL",
    `an edit merged into a main that removed the unit meanwhile: ${bbSay(bb12)}; main's unit then ${bb12Unit.status === 404 ? (bb12.status === 200 ? "still gone, the edit dropped without a conflict" : "still gone") : "BACK: " + short(bb12Unit.json)}${bb12.status === 200 ? " (#2665's case from the other side)" : ""}`);

  bbB = await bbFreshDrop();
  ayMust(await api("POST", ay("branch/main", commit("bb13 a new note naming two on main")), { "@type": "Note", "@id": "Note/n3", text: "two needs a second activity", subject: ["Unit/u2"] }), "bb13 note");
  const bb13Head = await ayHead();
  const bb13 = await bbApply(bbB, await ayHead("drop"));
  const bb13Note = (await ayGet("branch/main", "Note/n3")).json?.subject;
  const bb13Kept = Array.isArray(bb13Note) && bb13Note.includes("Unit/u2");
  record("BB13", bb13.status !== 200 && (await ayHead()) === bb13Head ? "PASS" : "FAIL",
    `a removal merged into a main where a new note names the unit: ${bbSay(bb13)}; the unit then ${(await bbHas("Unit/u2")) ? "there" : "gone"}, and main's note, which the branch never touched, names ${short(bb13Note)}${bb13.status === 200 && !bb13Kept ? ": apply removed the edge from it, as a patch's Delete does (BB4), so the merge edited a record it did not carry" : ""}`);

  // BC: BB13 by the kind of reference, both ways round. Req names a unit in a required field under a
  // Random key, as a child names its parent (ADR-0004: Assessment.module, Module.course); SignB in a
  // required field inside its Hash key, as a sign-off names its subject (Attestation); Opt in an
  // Optional field; Note in a Set. BC1: the removal is merged into a main where the new record was
  // written meanwhile (BB13's direction). BC2: the new record, written on a branch, is merged into a
  // main that removed the unit meanwhile. PASS is a refusal with main unchanged, every kind.
  const bcClasses = [...bbClasses,
    { "@type": "Class", "@id": "Req", "@key": ayRandom, subject: "Root" },
    { "@type": "Class", "@id": "SignB", "@key": ayHash("subject", "who"), subject: "Root", who: "xsd:string" }];
  const bcKinds = [
    ["required (a child's parent)", { "@type": "Req", "@id": "Req/r", subject: "Unit/u2" }, (d) => d.subject],
    ["required, in a Hash key (a sign-off)", { "@type": "SignB", subject: "Unit/u2", who: "late@example" }, (d) => d.subject],
    ["Optional", { "@type": "Opt", "@id": "Opt/o", maybe: "Unit/u2" }, (d) => d.maybe],
    ["Set", { "@type": "Note", "@id": "Note/n3", text: "two needs a second activity", subject: ["Unit/u2"] }, (d) => d.subject]];
  const bcOutcome = async (res, head, type, field) => {
    const referrer = (await ayAll()).find((d) => d["@type"] === type && (type !== "Note" || d["@id"] === "Note/n3"));
    const unit = await bbHas("Unit/u2");
    const value = referrer ? field(referrer) : undefined;
    const names = Array.isArray(value) ? value.includes("Unit/u2") : value === "Unit/u2";
    const what = res.status !== 200 ? ((await ayHead()) === head ? "main unchanged" : "MAIN MOVED")
      : !referrer ? "the new record GONE" : !unit && names ? "DANGLING: the record names the removed unit" : !unit ? `the edge STRIPPED (${short(value)})` : "the unit BACK";
    return { refused: res.status !== 200 && (await ayHead()) === head, said: `${bbSay(res)}, ${what}` };
  };
  const bc1 = [], bc2 = [];
  for (const [kind, doc, field] of bcKinds) {
    // BC1: removal on drop, the new record on main.
    let base = await ayFresh(bcClasses, bbRecords);
    ayMust(await api("POST", `/api/branch/${bbPath("drop")}`, { origin: bbPath() }), "bc1 drop");
    await bbRemoveOn("drop", base);
    bbMust(await api("POST", ay("branch/main", commit("bc1 a new record naming two on main")), doc), "bc1 new record");
    let head = await ayHead();
    bc1.push({ kind, ...(await bcOutcome(await bbApply(base, await ayHead("drop")), head, doc["@type"], field)) });
    // BC2: the new record on a branch, the removal on main.
    base = await ayFresh(bcClasses, bbRecords);
    ayMust(await api("POST", `/api/branch/${bbPath("late")}`, { origin: bbPath() }), "bc2 late");
    bbMust(await api("POST", ay("branch/late", commit("bc2 a new record naming two on a branch")), doc), "bc2 new record");
    await bbRemoveOn("main", base);
    head = await ayHead();
    bc2.push({ kind, ...(await bcOutcome(await bbApply(base, await ayHead("late")), head, doc["@type"], field)) });
  }
  record("BC1", bc1.every((x) => x.refused) ? "PASS" : "FAIL",
    `a removal merged into a main where a new record names the unit, by the kind of reference: ${bc1.map((x) => `${x.kind} ${x.said}`).join("; ")}`);
  record("BC2", bc2.every((x) => x.refused) ? "PASS" : "FAIL",
    `a new record naming the unit merged into a main that removed it, by the kind of reference: ${bc2.map((x) => `${x.kind} ${x.said}`).join("; ")}`);

  // BE: what a hub asking for a class meets on a store whose schema is older than the hub (ADR-0090).
  const beRead = (type) => api("POST", docs("as_list=true"), { type, query: {} }, { "X-HTTP-Method-Override": "GET" });
  const be1 = await beRead("NoSuchClass");
  record("BE1", be1.status === 400 && JSON.stringify(be1.json).includes("QueryTypeNotFound") ? "PASS" : "FAIL", `a typed read of a class the schema lacks: ${be1.status} ${short(be1.json?.["api:error"] ?? be1.json)}`);
  await api("POST", docs(`graph_type=schema&${commit("be a class with no document")}`), [{ "@type": "Class", "@id": "BeEmpty", "@key": { "@type": "Random" }, text: "xsd:string" }]);
  const be2 = await beRead("BeEmpty");
  record("BE2", be2.status === 200 && Array.isArray(be2.json) && be2.json.length === 0 ? "PASS" : "FAIL", `the same read once the class is there and holds nothing: ${be2.status} ${short(be2.json)}`);

  // BF: terminusdb/terminusdb#2675 on a record shaped like AssessmentItem (GitHub issue #277). A Random key, a
  // required stem part, a List of options, a plain field; every write a whole-document PUT, as the hub's are.
  // Each case starts from three options, changes the item one way on side x and another on side y, then applies
  // each side onto the other, on fresh branches per direction (bfApply's target is a branch, its source the other side's head). Run twice:
  // with option @ids left out, so the store draws new ones on every replace (J4), and with them echoed back
  // from a read, as a client that reads, edits and writes the item sends them. A merge is "merged" when the
  // result holds both sides' changes, "conflict" when apply refuses with witnesses (reported, so safe), and
  // "LOST" when apply answers success and the result lacks a side's change: the defect.
  await api("POST", docs(`graph_type=schema&${commit("bf an item shaped like AssessmentItem")}`), [
    { "@type": "Class", "@id": "BfText", "@subdocument": [], "@inherits": "Fragment", "@key": { "@type": "Random" } },
    { "@type": "Class", "@id": "BfItem", "@key": { "@type": "Random" }, "label": "xsd:string", "stem": "BfText",
      "options": { "@type": "List", "@class": "ItemOption" }, "status": "xsd:string" },
  ]);
  const bfOpt = (fragmentId, text) => ({ "@type": "ItemOption", fragmentId, kind: "option", text, isCorrect: fragmentId === "a" });
  const bfCanon = (doc) => canon({
    status: doc?.status, stem: doc?.stem?.text,
    options: (doc?.options ?? []).map(({ "@id": _id, ...o }) => o),
  });
  // Each edit takes the item as read and returns it changed; the expected result applies both to the base.
  const bfEdits = {
    stem: (d) => ({ ...d, stem: { ...d.stem, text: "Which of these biases?" } }),
    status: (d) => ({ ...d, status: "Approved" }),
    editB: (d) => ({ ...d, options: d.options.map((o) => (o.fragmentId === "b" ? { ...o, text: "Beta (revised)" } : o)) }),
    editA: (d) => ({ ...d, options: d.options.map((o) => (o.fragmentId === "a" ? { ...o, text: "Alpha (revised)" } : o)) }),
    stemOther: (d) => ({ ...d, stem: { ...d.stem, text: "Which kind of bias?" } }),
    addEnd: (d) => ({ ...d, options: [...d.options, bfOpt("d", "Delta")] }),
    addStart: (d) => ({ ...d, options: [bfOpt("d", "Delta"), ...d.options] }),
    removeC: (d) => ({ ...d, options: d.options.filter((o) => o.fragmentId !== "c") }),
  };
  // [name, the edit on bf-x, the edit on bf-y]; the first two are controls.
  const bfCases = [
    ["control: same length, stem against option a", "editA", "stem"],
    ["control: both sides change the stem", "stem", "stemOther"],
    ["an option added at the end against a stem edit", "addEnd", "stem"],
    ["an option added at the end against another option's edit", "addEnd", "editB"],
    ["an option added at the start against a stem edit", "addStart", "stem"],
    ["an option added at the end against a plain field", "addEnd", "status"],
    ["an option removed against a stem edit", "removeC", "stem"],
    ["an option removed against another option's edit", "removeC", "editB"],
  ];
  const bfBranch = (name) => `admin/${DB}/local/branch/${name}`;
  const bfRead = async (ref, id) => (await api("GET", at(ref, `id=${encodeURIComponent(id)}`))).json;
  const bfWrite = async (branch, doc, echo, message) => {
    const body = echo ? doc : { ...doc, stem: (({ "@id": _s, ...s }) => s)(doc.stem), options: doc.options.map(({ "@id": _o, ...o }) => o) };
    const w = await api("PUT", at(`branch/${branch}`, commit(message)), body);
    // A refused write is an outcome, not a failure of the check: the merge it would have fed is not tried.
    return w.status === 200 ? undefined : `write refused ${w.status} ${w.json?.["api:error"]?.["@type"] ?? short(w.json)}`;
  };
  const bfApply = (target, base, source) => api("POST", `/api/apply/${bfBranch(target)}`, { before_commit: base, after_commit: source, commit_info: { author: "merger@example", message: `bf ${source} onto ${target}` } });
  const bfOutcome = async (target, base, source, id, expected) => {
    const before = bfCanon(await bfRead(`branch/${target}`, id));
    const r = await bfApply(target, base, source);
    if (r.status !== 200) {
      const conflict = r.json?.["api:status"] === "api:conflict";
      return conflict ? "conflict" : `error ${r.status} ${short(r.json?.["api:message"] ?? r.json)}`;
    }
    const after = bfCanon(await bfRead(`branch/${target}`, id));
    // LOST (all): the target's item is as it was, none of the source's change landed; LOST (part): some did.
    return after === expected ? "merged" : after === before ? "LOST (all)" : "LOST (part)";
  };
  const bfFindings = [];
  let bfRun = 0;
  for (const echo of [false, true]) {
    for (const [name, onX, onY] of bfCases) {
      bfRun += 1;
      const base0 = { "@type": "BfItem", label: `bf-${bfRun}`, status: "Draft", stem: { "@type": "BfText", fragmentId: "stem", kind: "stem", text: "Which bias?" },
        options: [bfOpt("a", "Alpha"), bfOpt("b", "Beta"), bfOpt("c", "Gamma")] };
      const ins = await api("POST", at("branch/main", commit(`bf base ${bfRun}`)), base0);
      if (ins.status !== 200) throw new Error(`bf base: ${ins.status} ${short(ins.json)}`);
      const id = String(Array.isArray(ins.json) ? ins.json[0] : ins.json).replace(/^terminusdb:\/\/\/pc\/data\//, "");
      const base = await head("main");
      const asRead = await bfRead(`commit/${base}`, id);
      const expected = bfCanon(bfEdits[onY](bfEdits[onX](asRead)));
      const outcomes = [];
      for (const [target, source, edit, other] of [["x", "y", onX, onY], ["y", "x", onY, onX]]) {
        // Fresh branches per direction, so the first apply does not move the second's target.
        const [t, s] = [`bf-${bfRun}-${target}-onto`, `bf-${bfRun}-${source}-from`];
        let refused;
        for (const [branch, change] of [[t, edit], [s, other]]) {
          await api("POST", `/api/branch/${bfBranch(branch)}`, { origin: `admin/${DB}/local/commit/${base}` });
          refused ??= await bfWrite(branch, bfEdits[change](asRead), echo, `bf ${change}`);
        }
        outcomes.push(`${source} onto ${target} ${refused ?? (await bfOutcome(t, base, await head(s), id, expected))}`);
        for (const branch of [t, s]) await api("DELETE", `/api/branch/${bfBranch(branch)}`, {});
      }
      bfFindings.push({ echo, name, control: name.startsWith("control"), outcomes });
    }
  }
  const bfSay = (f) => `${f.name}: ${f.outcomes.join(", ")}`;
  for (const echo of [false, true]) {
    const mine = bfFindings.filter((f) => f.echo === echo);
    const tag = echo ? "BF2" : "BF1";
    const [sameLength, bothStem] = mine;
    // The controls prove the comparison sees a merge (both edits land) and sees a refusal (a conflict is reported).
    const controls = sameLength.outcomes.every((o) => o.endsWith("merged")) && bothStem.outcomes.every((o) => o.endsWith("conflict"));
    record(`${tag}a`, controls ? "PASS" : "FAIL", `controls, option @ids ${echo ? "echoed" : "left out"}: ${mine.filter((f) => f.control).map(bfSay).join("; ")}`);
    const lost = mine.filter((f) => !f.control && f.outcomes.some((o) => o.includes("LOST")));
    record(`${tag}b`, lost.length === 0 ? "PASS" : "FAIL",
      `options of a different length on each side, option @ids ${echo ? "echoed" : "left out"}, PASS when no edit is lost without a conflict: ${mine.filter((f) => !f.control).map(bfSay).join("; ")}`);
  }

  // BG: a branch made before a schema update (GitHub issue #278). v1 has one class; v2, the update, adds one,
  // loaded as the loader does (one full_replace of the whole schema). `old` is made under v1 and written to.
  const sgDoc = (ref, q) => `/api/document/admin/${SCHEMA_DB}/local/${ref}?${q}`;
  const sgBranch = (name) => `admin/${SCHEMA_DB}/local/branch/${name}`;
  const sgHead = async (name) => (await api("GET", `/api/log/admin/${SCHEMA_DB}/local/branch/${name}?count=1`)).json?.[0];
  const sgApply = (target, base, source) => api("POST", `/api/apply/${sgBranch(target)}`, { before_commit: base, after_commit: source, commit_info: { author: "merger@example", message: `bg into ${target}` } });
  const sgMust = (res, what) => { if (res.status !== 200) throw new Error(`bg ${what}: ${res.status} ${short(res.json)}`); return res; };
  const sgContext = { "@type": "@context", "@base": "terminusdb:///pc/data/", "@schema": "terminusdb:///pc/schema#" };
  const sgV1 = [sgContext, { "@type": "Class", "@id": "Thing", "@key": { "@type": "Random" }, label: "xsd:string" }];
  const sgV2 = [...sgV1, { "@type": "Class", "@id": "Added", "@key": { "@type": "Random" }, note: "xsd:string" }];
  await api("DELETE", `/api/db/admin/${SCHEMA_DB}`);
  sgMust(await api("POST", `/api/db/admin/${SCHEMA_DB}`, { label: "platform checks BG", comment: "scratch", schema: true }), "create");
  sgMust(await api("POST", sgDoc("branch/main", `graph_type=schema&full_replace=true&${commit("bg schema v1")}`), sgV1), "v1");
  sgMust(await api("POST", sgDoc("branch/main", commit("bg a thing on main")), { "@type": "Thing", "@id": "Thing/on-main", label: "main" }), "thing on main");
  const sgOrigin = (await sgHead("main")).identifier;
  for (const name of ["old", "old-early"]) {
    sgMust(await api("POST", `/api/branch/${sgBranch(name)}`, { origin: `admin/${SCHEMA_DB}/local/commit/${sgOrigin}` }), `branch ${name}`);
    sgMust(await api("POST", sgDoc(`branch/${name}`, commit(`bg work on ${name}`)), { "@type": "Thing", "@id": `Thing/on-${name}`, label: name }), `work on ${name}`);
  }
  sgMust(await api("POST", sgDoc("branch/main", `graph_type=schema&full_replace=true&${commit("bg schema v2, the update")}`), sgV2), "v2");
  sgMust(await api("PUT", sgDoc("branch/main", commit("bg an edit on main under v2")), { "@type": "Thing", "@id": "Thing/on-main", label: "main, edited" }), "edit on main");
  const sgClassOn = async (name) => (await api("GET", sgDoc(`branch/${name}`, "graph_type=schema&id=Added"))).status;
  const bg1 = await sgClassOn("old");
  record("BG1", bg1 !== 200 && (await sgClassOn("main")) === 200 ? "PASS" : "FAIL", `a branch made before the update keeps the older schema: the added class read on it ${bg1}, on main 200`);
  // BG2a: main updated, no record of the added class yet.
  const bg2a = await sgApply("old-early", sgOrigin, (await sgHead("main")).identifier);
  const earlyLabel = (await api("GET", sgDoc("branch/old-early", "id=Thing/on-main"))).json?.label;
  record("BG2a", bg2a.status === 200 && earlyLabel === "main, edited" ? "PASS" : "INFO", `taking in main before it holds a record of the added class: ${bg2a.status}, main's edit ${earlyLabel === "main, edited" ? "landed" : `not landed (${earlyLabel})`}`);
  sgMust(await api("POST", sgDoc("branch/main", commit("bg a record of the added class")), { "@type": "Added", "@id": "Added/one", note: "new" }), "added on main");
  const sgMain = (await sgHead("main")).identifier;
  const bg2b = await sgApply("old", sgOrigin, sgMain);
  record("BG2b", bg2b.status !== 200 ? "PASS" : "INFO", `taking in main once it holds one: ${bg2b.status} ${short(bg2b.json?.["api:error"]?.["@type"] ?? bg2b.json?.["api:message"] ?? bg2b.json)} (PASS records the refusal the deployment guide reports)`);
  // BG3: the update written on the branch, as a loader reaching every branch would.
  const sgBefore = (await sgHead("old")).identifier;
  const bg3 = await api("POST", sgDoc("branch/old", `graph_type=schema&full_replace=true&${commit("bg schema v2 on old")}`), sgV2);
  const kept = (await api("GET", sgDoc("branch/old", "id=Thing/on-old"))).json?.label;
  record("BG3", bg3.status === 200 && kept === "old" && (await sgClassOn("old")) === 200 ? "PASS" : "FAIL", `the same schema written on the branch: ${bg3.status}; its own record ${kept === "old" ? "kept" : `not kept (${kept})`}; the class now on it`);
  // BG4: the schema commit in the branch's log.
  const sgAfter = await sgHead("old");
  record("BG4", sgAfter?.identifier !== sgBefore ? "INFO" : "FAIL", `the schema write is a commit on the branch: ${sgAfter?.identifier !== sgBefore ? "yes" : "no"}; its log entry ${short({ author: sgAfter?.author, message: sgAfter?.message, keys: Object.keys(sgAfter ?? {}) })}`);
  // BG6: the data diff across the schema commit, which the hub's change reads and history are built on.
  const bg6 = await api("POST", `/api/diff/admin/${SCHEMA_DB}`, { before_data_version: sgBefore, after_data_version: sgAfter?.identifier });
  record("BG6", bg6.status === 200 && Array.isArray(bg6.json) && bg6.json.length === 0 ? "PASS" : "INFO", `the data diff across the schema commit: ${bg6.status} ${short(bg6.json)}`);
  // BG5: with the schema, the branch takes in main.
  const bg5 = await sgApply("old", sgOrigin, sgMain);
  const took = (await api("GET", sgDoc("branch/old", "id=Added/one"))).json?.note;
  record("BG5", bg5.status === 200 && took === "new" ? "PASS" : "FAIL", `taking in main after the schema was written on the branch: ${bg5.status} ${bg5.status === 200 ? "" : short(bg5.json)}; main's record of the added class ${took === "new" ? "landed" : "absent"}`);
  // BG7: the branch's work back into main: what old holds beyond what it took in.
  const bg7 = await sgApply("main", sgMain, (await sgHead("old")).identifier);
  const back = (await api("GET", sgDoc("branch/main", "id=Thing/on-old"))).json?.label;
  record("BG7", bg7.status === 200 && back === "old" ? "PASS" : "FAIL", `the branch merged back into main: ${bg7.status} ${bg7.status === 200 ? "" : short(bg7.json)}; its record ${back === "old" ? "on main" : "absent"}`);

  // BH: a reused connection (GitHub issue #439). The store writes a chunked answer's last chunk, five
  // bytes, on its own with Nagle on its socket, so it waits for the client's ACK of the body, which the
  // client's kernel delays about 40 ms once the connection is past its first exchanges; a fresh
  // connection acknowledges at once (the packet capture of 2027-01-01, docs/development-plan.md §9,
  // "Connections"). Raw sockets, each request one write with Nagle off on the client's side, so the
  // delay measured is the store's; fetch is measured too, as the adapter sends.
  const bhUrl = new globalThis.URL(URL);
  await api("PUT", at("branch/main", `${commit("BH")}&create=true`), { "@type": "Artifact", "@id": "Artifact/bh", label: "BH" });
  const bhListBody = JSON.stringify({ type: "Artifact", as_list: true });
  const bhRequest = {
    list: (conn) => `POST /api/document/admin/${DB}/local/branch/main HTTP/1.1\r\nHost: ${bhUrl.host}\r\nAuthorization: ${AUTH}\r\nContent-Type: application/json\r\nX-HTTP-Method-Override: GET\r\nContent-Length: ${Buffer.byteLength(bhListBody)}\r\nConnection: ${conn}\r\n\r\n${bhListBody}`,
    byId: (conn, id = "Artifact/bh") => `GET /api/document/admin/${DB}/local/branch/main?id=${id} HTTP/1.1\r\nHost: ${bhUrl.host}\r\nAuthorization: ${AUTH}\r\nConnection: ${conn}\r\n\r\n`,
    absent: (conn) => bhRequest.byId(conn, "Artifact/bh-absent"),
  };
  // `count` requests in sequence on one connection: each one's time to its whole answer, the answer's
  // framing, and whether the store closed the connection after it.
  const bhSocket = (request, count, conn = "keep-alive") => new Promise((resolve) => {
    const times = []; let framing; let buffer = Buffer.alloc(0); let started; let sent = 0; let closed = false;
    const socket = net.connect(Number(bhUrl.port || 80), bhUrl.hostname);
    socket.setNoDelay(true);
    const finish = () => { clearTimeout(guard); socket.destroy(); resolve({ times, framing, closed }); };
    const next = () => { if (sent++ === count) return finish(); buffer = Buffer.alloc(0); started = performance.now(); socket.write(request(conn)); };
    const guard = setTimeout(finish, 10000);
    socket.on("connect", next);
    socket.on("data", (chunk) => {
      buffer = Buffer.concat([buffer, chunk]);
      const end = buffer.indexOf("\r\n\r\n");
      if (end < 0) return;
      const length = /\r\ncontent-length: *(\d+)/i.exec(buffer.subarray(0, end).toString())?.[1];
      framing = length === undefined ? "chunked" : "Content-Length";
      const whole = length === undefined ? buffer.subarray(end).includes("\r\n0\r\n\r\n") : buffer.length - end - 4 >= Number(length);
      if (!whole) return;
      times.push(performance.now() - started);
      if (conn === "close") socket.once("end", () => { closed = true; finish(); }); else next();
    });
    socket.on("error", finish);
  });
  const bhMedian = (values) => values.length ? [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] : NaN;
  const bhMs = (value) => `${value.toFixed(1)} ms`;
  const bhFresh = async (request) => { const times = []; for (let i = 0; i < 5; i++) times.push(...(await bhSocket(request, 1)).times); return bhMedian(times); };
  const bhKept = async (request) => { const run = await bhSocket(request, 8); return { ...run, later: bhMedian(run.times.slice(1)) }; };
  const BH_LATE_MS = 25;
  let bh1Fresh;
  for (const [id, what, request] of [["BH1a", "a listing", bhRequest.list], ["BH1b", "a read by id", bhRequest.byId]]) {
    const kept = await bhKept(request); const fresh = await bhFresh(request);
    bh1Fresh ??= fresh;
    record(id, kept.framing === "chunked" && kept.later - fresh >= BH_LATE_MS ? "PASS" : "INFO",
      `${what}, framed ${kept.framing}, on one kept connection: the first ${bhMs(kept.times[0] ?? NaN)}, the later ones ${bhMs(kept.later)} (median of ${kept.times.length - 1}), on a fresh connection ${bhMs(fresh)}; PASS records the stall, INFO once the store sends its last chunk with the rest`);
  }
  const bh2 = await bhKept(bhRequest.absent); const bh2Fresh = await bhFresh(bhRequest.absent);
  record("BH2", bh2.framing === "Content-Length" && bh2.later - bh2Fresh < BH_LATE_MS ? "PASS" : "INFO",
    `the control, a refusal (a read of an id that does not exist), framed by ${bh2.framing}, on one kept connection: the later ones ${bhMs(bh2.later)}, fresh ${bhMs(bh2Fresh)}; PASS when it is not late`);
  const bhFetch = async (headers) => {
    const times = [];
    for (let i = 0; i < 8; i++) {
      const started = performance.now();
      const res = await fetch(`${URL}/api/document/admin/${DB}/local/branch/main`, { method: "POST", headers: { Authorization: AUTH, "Content-Type": "application/json", "X-HTTP-Method-Override": "GET", ...headers }, body: bhListBody });
      await res.text();
      times.push(performance.now() - started);
    }
    return times.slice(1);
  };
  const bh3Pooled = await bhFetch({}); const bh3Close = await bhFetch({ Connection: "close" });
  const bh3Late = (times) => times.filter((t) => t - bh1Fresh >= BH_LATE_MS).length;
  record("BH3", bh3Late(bh3Close) === 0 ? "PASS" : "FAIL",
    `the listing through fetch: pooled ${bhMs(bhMedian(bh3Pooled))}, ${bh3Late(bh3Pooled)} of ${bh3Pooled.length} late; with Connection: close ${bhMs(bhMedian(bh3Close))}, ${bh3Late(bh3Close)} late (late: ${BH_LATE_MS} ms past the fresh connection's ${bhMs(bh1Fresh)})`);
  const bh4 = await bhSocket(bhRequest.list, 1, "close");
  record("BH4", bh4.times.length === 1 && bh4.closed ? "PASS" : "FAIL",
    `a request saying Connection: close: ${bh4.times.length ? "answered" : "not answered"}, the connection ${bh4.closed ? "closed by the store after it" : "left open for 10 s"}`);

  console.log("\nSummary:");
  for (const x of results) console.log(`  ${x.verdict.padEnd(4)} ${x.id}`);
}

main()
  .catch((e) => { console.error("\nError:", e.message, e.cause?.code ?? "", e.cause?.message ?? ""); process.exitCode = 1; })
  .finally(async () => {
    if (KEEP) { console.log(`\nKept ${DB}, ${MIGRATION_DB} and ${SCHEMA_DB} (--keep)`); return; }
    await api("DELETE", `/api/db/admin/${MIGRATION_DB}`);
    await api("DELETE", `/api/db/admin/${SCHEMA_DB}`);
    const r = await api("DELETE", `/api/db/admin/${DB}`);
    console.log(`\nDeleted ${DB}: ${r.status}`);
  });
