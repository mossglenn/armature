import { Hono } from 'hono';
import { ownerlessBranches, type OwnerlessBranches } from '../authorization';
import { hubOf, storeFor } from '../config';
import { normalizeSchema } from '../export/exporter';
import { refFromQuery, requireCommit, setEtag } from '../http';
import { REGISTRY_BRANCH } from '../identity';
import { keptFor } from '../kept';
import { LOCAL_TOKEN_HEADER } from '../localToken';
import { discovery } from '../version';

/**
 * What a tool can ask a hub about itself (ADR-0059 decision 6, ADR-0027
 * decision 4).
 *
 *   GET /discover               the hub's role, the revisions served, how to
 *                               authenticate, the connection profile, the
 *                               capabilities with their settings, and where
 *                               the schema is; no ref, no identity, the same
 *                               at every ref; on a workspace hub, to a request
 *                               carrying the pairing key, whether it is the
 *                               hub's and whom to send as Armature-User
 *                               (`pairing`, since 2026-12-01); on a remote
 *                               hub, whether a branch with no owner is open
 *                               (`ownerlessBranches`, read from `main` since
 *                               2026-12-12; ADR-0090), left out when the store
 *                               does not answer, since discovery always does
 *   GET /schema?branch=|ref=    the schema graph at a ref, in the form the
 *                               export carries and the store reloads (AE5),
 *                               with the commit in ETag
 */

/** How long the instance's rule is kept for discovery, which is open without a token (../kept.ts): a close is said within it. */
export const RULE_KEPT_MS = 2000;
/** How long discovery waits for the store before it answers without the rule. */
export const RULE_WAIT_MS = 2000;

/** The discovery routes of one app, which keeps its own last answer, as the health routes do. */
export function discoverRoutes(now: () => number = Date.now): Hono {
  const discover = new Hono();
  const kept = keptFor<OwnerlessBranches | undefined>(RULE_KEPT_MS, now);

  discover.get('/discover', async (c) => {
    const hub = hubOf(c);
    const rule =
      hub.role === 'remote'
        ? await within(
            RULE_WAIT_MS,
            // Inside the try, the store's own setup too: a hub with no store configured throws there, and discovery answers all the same.
            kept(async () => {
              try {
                return await ownerlessBranches(storeFor(c, { branch: REGISTRY_BRANCH }));
              } catch (err) {
                console.error('Discovery leaves ownerlessBranches out: the store did not answer', err instanceof Error ? err.message : err);
                return undefined;
              }
            })
          )
        : undefined;
    return c.json(await discovery(hub, new URL(c.req.url).hostname, c.req.header(LOCAL_TOKEN_HEADER)?.trim(), rule));
  });

  discover.get('/schema', async (c) => {
    const ref = refFromQuery(c);
    const store = storeFor(c, ref);
    if ('commit' in ref) await requireCommit(store, ref.commit);
    const { entries, commit } = await store.getSchema();
    setEtag(c, commit);
    return c.json({ ref: commit, schema: normalizeSchema(entries) });
  });

  return discover;
}

/** `answer`, or undefined when it takes longer than `ms`. */
async function within<T>(ms: number, answer: Promise<T>): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<undefined>((resolve) => {
    timer = setTimeout(() => resolve(undefined), ms);
  });
  try {
    return await Promise.race([answer, late]);
  } finally {
    clearTimeout(timer);
  }
}
