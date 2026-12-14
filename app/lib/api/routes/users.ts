import { Hono } from 'hono';
import { activeGrants, requirePermission, requireReadPermission } from '../authorization';
import { hubOf, storeFor } from '../config';
import { ApiError } from '../errors';
import { ifMatchFrom, readEnvelope, refFromQuery, requireCommit, setEtag, snapshot } from '../http';
import { commitMessage, findUserByExternalId, isAgentExternalId, mintUserId, registry, resolveUser, type UserDocument } from '../identity';
import { endRegistration, registrationAt, requireEnding, restoreRegistration, type GrantsAnswer } from '../registrations';
import { isRecord, StoreError } from '../store';

/**
 * /api/v1/users (architecture decision record ADR-0032, decision 6).
 *
 *   GET  /?branch=|ref=&kind=  every User at a ref, or the agents or the persons; ETag (entity tag) is the commit
 *   GET  /me               the User the request resolved to (401 otherwise), with
 *                          the grants it holds (ADR-0068 decision 7)
 *   POST /                 { message, user }  register a User on main → 201; a person
 *                          by an administrator, an agent by any person (ADR-0068)
 *
 *   GET  /:id/registration whether the registration of this User is ended and, when
 *                          it is, the grants that were kept (ADR-0092 decision 3)
 *   POST /:id/end          { message }  ends it: the hub refuses them everything
 *   POST /:id/restore      { message, grants?: "affirm" | "remove", shown? }  takes
 *                          that back, with an answer about the kept grants; all
 *                          three an administrator's (../registrations.ts)
 *
 * Users are created on `main` only, the registry of record (decision 2), so
 * POST refuses branch= and ref=. One User by id is the generic
 * GET /documents/User/:id. No edit or delete route.
 */
export const users = new Hono();

const USER_FIELDS = new Set(['@id', '@type', 'displayName', 'externalId', 'email', 'institution', 'issuer']);

users.get('/', async (c) => {
  // `kind=agent` lists the tools, which anyone may see; the persons, or everyone, is the
  // registry, under `oidc` a maintainer's of main or an administrator's (ADR-0068 decision 4,
  // notes of 2026-10-30 and 2026-11-05); under `header` all of it is open.
  const kind = c.req.query('kind');
  if (kind !== undefined && kind !== 'agent' && kind !== 'person') throw new ApiError(400, 'bad_query', 'kind is agent or person');
  if (kind !== 'agent') await requireReadPermission(c, { permission: 'list_users' });
  const ref = refFromQuery(c);
  const store = storeFor(c, ref);
  if ('commit' in ref) await requireCommit(store, ref.commit);
  const { documents, commit } = await store.queryDocuments('User', {});
  setEtag(c, commit);
  return c.json(kind ? documents.filter((u) => isAgentExternalId(u.externalId) === (kind === 'agent')) : documents);
});

users.get('/me', async (c) => {
  const who = await resolveUser(c);
  const grants = (await activeGrants(c)).filter((grant) => grant.user === who.id);
  // Under a relay the answer is the person the service writes as, and who carries it (ADR-0067 decision 5).
  return c.json({ ...who.user, grants, ...(who.relayedBy ? { relayedBy: who.relayedBy.user.externalId } : {}) });
});

users.post('/', async (c) => {
  if (c.req.query('branch') || c.req.query('ref')) {
    throw new ApiError(400, 'users_live_on_main', 'User documents are created on main only (ADR-0032 decision 2)');
  }
  const envelope = await readEnvelope(c);
  const input = envelope.user;
  if (!isRecord(input)) throw new ApiError(400, 'bad_request', 'user must be an object');
  for (const key of Object.keys(input)) {
    if (!USER_FIELDS.has(key)) throw new ApiError(400, 'unknown_field', `User has no field ${key}`);
  }
  if (input['@type'] !== undefined && input['@type'] !== 'User') {
    throw new ApiError(400, 'type_mismatch', `user @type ${String(input['@type'])} is not User`);
  }
  const text = (key: string, required: boolean): string | undefined => {
    const value = input[key];
    if (value === undefined) {
      if (required) throw new ApiError(400, 'bad_request', `user.${key} is required`);
      return undefined;
    }
    if (typeof value !== 'string' || !value.trim()) {
      throw new ApiError(400, 'bad_request', `user.${key} must be a non-empty string`);
    }
    return value.trim();
  };
  const displayName = text('displayName', true) as string;
  const externalId = text('externalId', true) as string;
  const email = text('email', false);
  const institution = text('institution', false);
  // The provider a person will sign in with (ADR-0067 decision 1, note): a token resolves by
  // (issuer, sub), so a person registered ahead of their first encounter names it here.
  const named = text('issuer', false);
  if (named && isAgentExternalId(externalId)) throw new ApiError(400, 'bad_request', 'user.issuer names the provider a person signs in with; an agent has none');
  // Under `oidc` an instance has one issuer, and a person registered without one would be matched by
  // no token, then registered a second time by their first admitted sign-in; so the hub's own issuer
  // is the default (decision 1, note of 2026-11-12; the 2026-11-09 review's A6).
  const issuer = named ?? (isAgentExternalId(externalId) ? undefined : hubOf(c).oidc?.issuer);
  let id: string | undefined;
  if (input['@id'] !== undefined) {
    if (typeof input['@id'] !== 'string' || !/^User\/[^\s/]+$/.test(input['@id'])) {
      throw new ApiError(400, 'bad_id', 'user @id must be User/<id>');
    }
    id = input['@id'];
  }

  const who = await resolveUser(c);
  await requirePermission(c, who, { permission: 'register', agent: isAgentExternalId(externalId) });
  const author = who.id;
  const main = registry(c);
  const ifMatch = ifMatchFrom(c);

  return main.exclusive(async () => {
    // Two passes, as in resolveUser: a registration that loses a race on the
    // main head re-reads and reports the winner as user_exists. In main's write
    // queue, since nothing in the store settles an externalId among concurrent
    // writers (check AO) and one person must stay one User; the second pass is
    // left for a second hub.
    for (let attempt = 0; attempt < 2; attempt++) {
      const { user: taken, commit: head } = await findUserByExternalId(main, externalId);
      if (taken) {
        throw new ApiError(409, 'user_exists', `${externalId} is already registered as ${taken['@id']}`, { id: taken['@id'] });
      }
      if (id) {
        try {
          const held = (await main.getDocument(id)).document;
          const type = held['@type'];
          throw new ApiError(409, type === 'User' ? 'user_exists' : 'type_conflict', `${id} already exists as ${type}`);
        } catch (err) {
          if (!(err instanceof StoreError && err.kind === 'not_found')) throw err;
        }
      }
      const document: UserDocument = {
        '@id': id ?? mintUserId(),
        '@type': 'User',
        displayName,
        externalId,
        ...(email ? { email } : {}),
        ...(institution ? { institution } : {}),
        ...(issuer ? { issuer } : {}),
      };
      try {
        const { commit } = await main.insertDocument(document, {
          author,
          message: commitMessage(who, envelope.message),
          ifMatch: ifMatch ?? (head || undefined),
        });
        setEtag(c, commit);
        return c.json({ id: document['@id'], commit }, 201);
      } catch (err) {
        if (err instanceof StoreError && err.kind === 'version_mismatch') {
          if (ifMatch) {
            const current = await main.head();
            throw new ApiError(412, 'precondition_failed', `main has moved since commit ${ifMatch}`, {
              expected: ifMatch,
              current: current?.id,
            });
          }
          continue;
        }
        throw err;
      }
    }
    throw new ApiError(409, 'registration_conflict', `Could not register ${externalId}; retry`);
  });
});

/** A body's keys beside `message`, refused when it has any other: a misspelled answer about someone's grants must not pass as none. */
function onlyKeys(envelope: Record<string, unknown>, allowed: string[], what: string): void {
  const other = Object.keys(envelope).find((key) => key !== 'message' && !allowed.includes(key));
  if (other) throw new ApiError(400, 'bad_request', `${what} takes ${['message', ...allowed].join(', ')}; ${other} is ${allowed.length ? 'none of them' : 'not it'}`);
}

users.get('/:id/registration', async (c) => {
  const { id } = c.req.param();
  await requireEnding(c, await resolveUser(c), id);
  const { at, commit } = await snapshot(registry(c));
  setEtag(c, commit);
  return c.json(await registrationAt(at, id));
});

users.post('/:id/end', async (c) => {
  const { id } = c.req.param();
  const envelope = await readEnvelope(c);
  onlyKeys(envelope, [], 'Ending a registration');
  const who = await resolveUser(c);
  await requireEnding(c, who, id);
  const { registration, commit } = await endRegistration(c, who, id, envelope.message);
  setEtag(c, commit);
  return c.json({ ...registration, ...(commit ? { commit } : {}) });
});

/** The administrator's answer about the kept grants, as a restore's body gives it. */
function grantsAnswer(envelope: Record<string, unknown>): GrantsAnswer {
  const { grants, shown } = envelope;
  if (grants !== undefined && grants !== 'affirm' && grants !== 'remove') throw new ApiError(400, 'bad_request', 'grants is "affirm" or "remove"');
  if (grants === 'affirm') {
    if (typeof shown !== 'string' || !shown) throw new ApiError(400, 'bad_request', 'grants: "affirm" needs shown, the value that came with the list being affirmed');
    return { grants, shown };
  }
  if (shown !== undefined) throw new ApiError(400, 'bad_request', 'shown goes with grants: "affirm" alone');
  return { grants };
}

users.post('/:id/restore', async (c) => {
  const { id } = c.req.param();
  const envelope = await readEnvelope(c);
  onlyKeys(envelope, ['grants', 'shown'], 'Restoring a registration');
  const answer = grantsAnswer(envelope);
  const who = await resolveUser(c);
  await requireEnding(c, who, id);
  const { commit, ...restored } = await restoreRegistration(c, who, id, envelope.message, answer);
  setEtag(c, commit);
  return c.json({ ...restored, ended: false, commit });
});
