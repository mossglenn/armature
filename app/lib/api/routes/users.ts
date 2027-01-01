import { Hono, type Context } from 'hono';
import { activeGrants, requirePermission, requireReadPermission } from '../authorization';
import { hubOf, storeFor } from '../config';
import { ApiError } from '../errors';
import { ifMatchFrom, readEnvelope, refFromQuery, requireCommit, setEtag, snapshot } from '../http';
import { commitMessage, findUserByExternalId, isAgentExternalId, mintUserId, registry, resolveUser, type UserDocument } from '../identity';
import { canonical } from '../fragments';
import { endRegistration, registrationAt, requireEnding, restoreRegistration, userAt, type GrantsAnswer } from '../registrations';
import { isRecord, StoreError } from '../store';
import { carriedCopies, twinOf } from '../userEdits';

/**
 * /api/v1/users (architecture decision record ADR-0032, decision 6).
 *
 *   GET  /?branch=|ref=&kind=  every User at a ref, or the agents or the persons; ETag (entity tag) is the commit
 *   GET  /me               the User the request resolved to (401 otherwise), with
 *                          the grants it holds (ADR-0068 decision 7)
 *   POST /                 { message, user }  register a User on main → 201; a person
 *                          by an administrator, an agent by any person (ADR-0068)
 *   PUT  /:id              { message, user }  correct a User's name, email and
 *                          institution on main; an administrator's (GitHub issue #279)
 *
 *   GET  /:id/registration whether the registration of this User is ended and, when
 *                          it is, the grants that were kept (ADR-0092 decision 3)
 *   POST /:id/end          { message }  ends it: the hub refuses them everything
 *   POST /:id/restore      { message, grants?: "affirm" | "remove", shown? }  takes
 *                          that back, with an answer about the kept grants; all
 *                          three an administrator's (../registrations.ts)
 *
 * Users are created and corrected on `main` only, the registry of record
 * (decision 2), so POST and PUT refuse branch= and ref=. One User by id is the
 * generic GET /documents/User/:id. No delete route: a registration is ended.
 */
export const users = new Hono();

const USER_FIELDS = new Set(['@id', '@type', 'displayName', 'externalId', 'email', 'institution', 'issuer']);

/** The fields a correction leaves as they are: they say who signs in as the person, and changing them is the operator's (docs/browser-repair-plan.md §7, question 4). */
const IDENTITY_FIELDS = ['externalId', 'issuer'] as const;

/** A body's `user`, an object of User's fields and nothing else, its `@type` User when given. */
function userInput(envelope: Record<string, unknown>): Record<string, unknown> {
  const input = envelope.user;
  if (!isRecord(input)) throw new ApiError(400, 'bad_request', 'user must be an object');
  for (const key of Object.keys(input)) {
    if (!USER_FIELDS.has(key)) throw new ApiError(400, 'unknown_field', `User has no field ${key}`);
  }
  if (input['@type'] !== undefined && input['@type'] !== 'User') {
    throw new ApiError(400, 'type_mismatch', `user @type ${String(input['@type'])} is not User`);
  }
  return input;
}

/** One text field of a body's `user`, trimmed; absent when the body leaves it out. */
function textOf(input: Record<string, unknown>, key: string, required: boolean): string | undefined {
  const value = input[key];
  if (value === undefined) {
    if (required) throw new ApiError(400, 'bad_request', `user.${key} is required`);
    return undefined;
  }
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(400, 'bad_request', `user.${key} must be a non-empty string`);
  }
  return value.trim();
}

const refuseBranch = (c: Context, what: string): void => {
  if (c.req.query('branch') || c.req.query('ref')) {
    throw new ApiError(400, 'users_live_on_main', `User documents are ${what} on main only (ADR-0032 decision 2)`);
  }
};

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
  refuseBranch(c, 'created');
  const envelope = await readEnvelope(c);
  const input = userInput(envelope);
  const text = (key: string, required: boolean) => textOf(input, key, required);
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

/**
 * Corrects a person's record, or an agent's (docs/browser-repair-plan.md §3.2; ADR-0062 decision 8,
 * note of 2027-01-01): the body is the whole `User` as it should be, so an optional field it leaves
 * out is cleared, as every replace is (ADR-0024). `externalId` and `issuer` are kept; a body may
 * repeat them, and a different value is refused, since they decide who signs in as the person. The
 * refusals the operator's `put` makes are made here too, by the same code (../userEdits.ts).
 */
users.put('/:id', async (c) => {
  refuseBranch(c, 'corrected');
  const { id: param } = c.req.param();
  const id = param.startsWith('User/') ? param : `User/${param}`;
  const envelope = await readEnvelope(c);
  onlyKeys(envelope, ['user'], 'Correcting a User');
  const input = userInput(envelope);
  if (input['@id'] !== undefined && input['@id'] !== id) throw new ApiError(400, 'bad_id', `user @id ${String(input['@id'])} is not ${id}, the User this path names`);
  const displayName = textOf(input, 'displayName', true) as string;
  const email = textOf(input, 'email', false);
  const institution = textOf(input, 'institution', false);

  const who = await resolveUser(c);
  await requirePermission(c, who, { permission: 'correct_user', user: id });
  const main = registry(c);
  const ifMatch = ifMatchFrom(c);

  return main.exclusive(async () => {
    // Two passes, as in the registration above, for a commit by a second hub or the operator
    // between the read and the write; a pass that finds the person changed meanwhile is refused,
    // never written over (ADR-0025 decision 7, note).
    let first: string | undefined;
    for (let attempt = 0; attempt < 2; attempt++) {
      const { at, commit: head } = await snapshot(main);
      if (ifMatch && ifMatch !== head) {
        throw new ApiError(412, 'precondition_failed', `main has moved since commit ${ifMatch}`, { expected: ifMatch, current: head });
      }
      const before = await userAt(at, id);
      if (first !== undefined && canonical(before) !== first) {
        throw new ApiError(409, 'document_moved', `${id} was changed by a commit on main while this correction waited; read it again`, { id });
      }
      first = canonical(before);
      for (const key of IDENTITY_FIELDS) {
        if (input[key] !== undefined && input[key] !== before[key]) {
          throw new ApiError(400, 'identity_fields', `user.${key} decides who signs in as ${id}, so it is kept as it is; the operator's put, on the server, changes it`, { field: key });
        }
      }
      const after: UserDocument = {
        '@id': id,
        '@type': 'User',
        displayName,
        externalId: before.externalId,
        ...(email ? { email } : {}),
        ...(institution ? { institution } : {}),
        ...(typeof before.issuer === 'string' ? { issuer: before.issuer } : {}),
      };
      // Nothing to correct writes nothing and gives the same answer, so a request sent again after its
      // answer was lost is told what it asked, as ending a registration is.
      if (canonical(after) === first) {
        if (head) setEtag(c, head);
        return c.json({ id });
      }
      const twin = twinOf(after, (await at.queryDocuments('User', {})).documents);
      if (twin) throw new ApiError(409, 'user_exists', `${twin} is registered under the same identity as ${id}; one person is one User on main (ADR-0032 decision 2), so the two are put right by the operator first`, { id: twin });
      const carried = await carriedCopies(main, [id]);
      if (carried.length) {
        const branches = carried.map(({ branch }) => branch);
        throw new ApiError(
          409,
          'user_carried',
          `${branches.length === 1 ? 'Branch' : 'Branches'} ${branches.join(', ')} ${branches.length === 1 ? 'holds' : 'hold'} a copy of ${id} carried there after ${branches.length === 1 ? 'it was' : 'they were'} cut from main, so a correction here would conflict at every merge of ${branches.length === 1 ? 'it' : 'them'}; merge or delete ${branches.length === 1 ? 'it' : 'them'} first (ADR-0032 decision 6)`,
          { id, branches }
        );
      }
      try {
        const { commit } = await main.putDocument(after, { author: who.id, message: commitMessage(who, envelope.message), ifMatch: ifMatch ?? head });
        setEtag(c, commit);
        return c.json({ id, commit });
      } catch (err) {
        if (err instanceof StoreError && err.kind === 'version_mismatch') {
          if (ifMatch) {
            const current = await main.head();
            throw new ApiError(412, 'precondition_failed', `main has moved since commit ${ifMatch}`, { expected: ifMatch, current: current?.id });
          }
          continue;
        }
        throw err;
      }
    }
    throw new ApiError(409, 'document_moved', `main kept moving while ${id} was corrected; read it again`, { id });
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
