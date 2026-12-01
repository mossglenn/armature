import { Hono } from 'hono';
import { hubOf, storeFor } from '../config';
import { normalizeSchema } from '../export/exporter';
import { refFromQuery, requireCommit, setEtag } from '../http';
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
 *                               (`pairing`, since 2026-12-01)
 *   GET /schema?branch=|ref=    the schema graph at a ref, in the form the
 *                               export carries and the store reloads (AE5),
 *                               with the commit in ETag
 */
export const discover = new Hono();

discover.get('/discover', async (c) => c.json(await discovery(hubOf(c), new URL(c.req.url).hostname, c.req.header(LOCAL_TOKEN_HEADER)?.trim())));

discover.get('/schema', async (c) => {
  const ref = refFromQuery(c);
  const store = storeFor(c, ref);
  if ('commit' in ref) await requireCommit(store, ref.commit);
  const { entries, commit } = await store.getSchema();
  setEtag(c, commit);
  return c.json({ ref: commit, schema: normalizeSchema(entries) });
});
