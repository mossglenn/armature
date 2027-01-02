/**
 * A stand-in sign-in provider and a stand-in hub under `oidc`, for the tests of
 * the browser sign-in (lib/browserSignIn.test.ts in-process, e2e/signIn.spec.ts
 * over HTTP through ./fakeSignInServer.ts). Web-standard Request and Response
 * only, so one handler serves both.
 *
 * The provider does what the flow needs of a real one and checks what a real one
 * checks: its metadata at the issuer's well-known address, an authorization
 * endpoint that "signs in" its one person at once and sends the browser back
 * with `code`, `state` and `iss` (RFC 9207), a token endpoint that holds the
 * code to its client, its redirect and its PKCE (Proof Key for Code Exchange)
 * challenge, once, and an end-session endpoint. The hub answers `GET /discover`
 * as a hub under `oidc` and `GET /users/me` for the tokens the provider issued,
 * with the CORS (cross-origin resource sharing) answers the real hub gives a
 * listed origin (lib/api/boundary.ts). Neither is ever anything but a test's.
 *
 * For the administrator's People tab on /me (e2e/signIn.spec.ts), the hub also
 * keeps a registry in memory and answers the routes of docs/api.md's "Users"
 * with the codes it lists there: GET /users, POST /users, PUT /users/:id,
 * GET /users/:id/registration, POST /users/:id/end and /restore, and the
 * RegistrationEnd documents. For the Access tab (GitHub issue #443) it keeps
 * the grants, check requirements and instance rule on `main` and answers
 * GET /branches, GET /documents/Grant, CheckRequirement and InstanceRule, and
 * POST /documents for those three, finding a record by its key as the hub
 * does, with the refusals of docs/api.md's "Grants" and "Check requirements"
 * that the page words (a role an agent cannot hold, an unlocked requirement
 * on a branch the administrator does not maintain, a stale If-Match). For the
 * Health tab (GitHub issue #444) it answers GET /branches/:name/violations,
 * judging the rules about the whole store on its own records as
 * lib/api/violations.ts does (a grant, a requirement, an open merge request
 * or an active workspace naming a branch it lacks, a branch with no owner),
 * beside findings it keeps as they are (two users under one identity, and a
 * rule a record breaks, on main and on unit-3); GET /documents/Workspace/:id;
 * and POST /merge-requests/:id/close, refused as docs/api.md says when the
 * request is decided. The
 * routes themselves are the contract suite's (lib/api/userCorrect.test.ts,
 * registrations.test.ts, authorization.test.ts); what this stand-in adds is
 * the page against their answers. Its person is the one administrator,
 * unless signed in as `reader` (the same person with no role, refused 403). `refuseNext` makes the next write refused
 * as the hub would refuse it, for what only the store's state could cause (a
 * branch holding a carried copy), `refuseNextReading` the next reading of a
 * branch's violations (a branch deleted since, a store that timed out),
 * `change` is another administrator's commit,
 * and `writes` records what the page sent.
 */
import { createHash, randomBytes } from 'node:crypto';

export const CLIENT_ID = 'armature-web';

export const PERSON = {
  '@id': 'User/designer',
  '@type': 'User',
  displayName: 'Demo Designer',
  externalId: 'sub-designer',
  email: 'designer@example.edu',
};

export const GRANTS = [
  { '@id': 'Grant/admin', '@type': 'Grant', user: PERSON['@id'], role: 'Administrator', status: 'Active', relayedUsers: [], rationale: 'Runs the rehearsal' },
  { '@id': 'Grant/main', '@type': 'Grant', user: PERSON['@id'], role: 'Maintainer', branch: 'main', status: 'Active', relayedUsers: [] },
];

/** The branches the hub has: unit-3 owned by the administrator, unit-4 by no one. unit-2, which records name, is gone. */
const BRANCHES = ['main', 'unit-3', 'unit-4'];

/** What the check finds that the stand-in keeps as it is, by branch: what no page repairs. */
const KEPT_FINDINGS: Record<string, { code: string; id?: string; index: number; field?: string; message: string }[]> = {
  main: [
    {
      code: 'duplicate_user',
      id: 'User/former-again',
      index: 7,
      field: 'externalId',
      message: 'User/former-again and User/former are both registered as sub-former; one person is one User (ADR-0032 decision 2), and resolution finds only one of them',
    },
    { code: 'duplicate_sequence', id: 'ModuleObjective/m1-o3', index: 12, field: 'sequence', message: 'ModuleObjective/m1-o3 takes sequence 2 in Module/m1, which ModuleObjective/m1-o2 holds' },
  ],
  'unit-3': [{ code: 'rationale_required', id: 'PrerequisiteRecord/p1', index: 4, field: 'rationale', message: 'PrerequisiteRecord/p1 carries no rationale' }],
  'unit-4': [],
};

interface Code {
  clientId: string;
  redirectUri: string;
  challenge: string;
}

/** The registry the hub starts with: its administrator, a person with no role, an agent, and someone whose registration is ended and who held a role. */
function startingRegistry() {
  const users = new Map<string, Record<string, unknown>>([
    [PERSON['@id'], { ...PERSON }],
    ['User/reviewer', { '@id': 'User/reviewer', '@type': 'User', displayName: 'Demo Reviewer', externalId: 'sub-reviewer', email: 'reviewer@example.edu' }],
    ['User/drafter', { '@id': 'User/drafter', '@type': 'User', displayName: 'Quiver drafter', externalId: 'agent:quiver/drafter' }],
    ['User/former', { '@id': 'User/former', '@type': 'User', displayName: 'Former Colleague', externalId: 'sub-former', institution: 'Example University' }],
  ]);
  const ended = new Set(['User/former']);
  // Every grant on main, in force or not, as GET /documents/Grant lists them.
  const grants: Record<string, unknown>[] = [
    ...GRANTS.map((grant) => ({ ...grant })),
    { '@id': 'Grant/designer-unit-3', '@type': 'Grant', user: PERSON['@id'], role: 'Owner', branch: 'unit-3', status: 'Active', relayedUsers: [] },
    { '@id': 'Grant/former-unit-3', '@type': 'Grant', user: 'User/former', role: 'Maintainer', branch: 'unit-3', status: 'Active', relayedUsers: [] },
    { '@id': 'Grant/reviewer-main', '@type': 'Grant', user: 'User/reviewer', role: 'Maintainer', branch: 'main', status: 'Revoked', relayedUsers: [], rationale: 'The review is over' },
    { '@id': 'Grant/drafter-relay', '@type': 'Grant', user: 'User/drafter', role: 'Relay', status: 'Active', relayedUsers: ['User/reviewer'], expires: '2099-01-01T00:00:00Z', rationale: 'Delivers the drafts' },
    // unit-2 is gone, and the grant was left in force: the Health tab's finding.
    { '@id': 'Grant/designer-unit-2', '@type': 'Grant', user: PERSON['@id'], role: 'Owner', branch: 'unit-2', status: 'Active', relayedUsers: [] },
  ];
  const requirements: Record<string, unknown>[] = [
    { '@id': 'CheckRequirement/lint-main', '@type': 'CheckRequirement', check: 'lint/team', reporter: 'User/drafter', level: 'Required', locked: false, params: { rules: ['objective-assessed'] }, status: 'Active', rationale: 'Lint before main' },
    { '@id': 'CheckRequirement/old', '@type': 'CheckRequirement', check: 'lint/old', reporter: 'User/drafter', level: 'Advisory', locked: false, params: {}, status: 'Revoked' },
    { '@id': 'CheckRequirement/lint-unit-2', '@type': 'CheckRequirement', check: 'lint/unit', branch: 'unit-2', reporter: 'User/drafter', level: 'Required', locked: false, params: {}, status: 'Active' },
  ];
  const rules: Record<string, unknown>[] = [];
  const requests: Record<string, unknown>[] = [
    { '@id': 'MergeRequest/stale', '@type': 'MergeRequest', source: 'unit-2', target: 'main', status: 'Open', openedBy: PERSON['@id'], openedAt: '2026-12-20T00:00:00Z' },
  ];
  const workspaces: Record<string, unknown>[] = [
    { '@id': 'Workspace/w1', '@type': 'Workspace', branch: 'sub-former_draft', owner: 'User/former', parent: 'main', link: 'installation-1', linkedAt: '2026-12-01T00:00:00Z', linkLabel: "Former's laptop", status: 'Active' },
  ];
  return { users, ended, grants, requirements, rules, requests, workspaces, commits: 0 };
}

/** A refusal the hub would give, as its body and status. */
export interface Refusal {
  status: number;
  error: string;
  message: string;
  [detail: string]: unknown;
}

export interface FakeSignIn {
  /** The provider's issuer, `<providerOrigin>/realms/test`. */
  issuer: string;
  /** The writes the page sent the hub's registry, in order, with their bodies and any If-Match. */
  writes: { method: string; path: string; body: unknown; headers?: Record<string, string> }[];
  /** The refusal the next write to the registry meets, once. */
  refuseNext?: Refusal;
  /** The refusal the next `GET /branches/:name/violations` meets, once: apart from `refuseNext`, so a reading never takes a write's. */
  refuseNextReading?: Refusal;
  /** Puts the registry back as it started, and forgets the writes. */
  reset(): void;
  /** Another administrator's change to a user, a commit on `main` the page did not make. */
  change(id: string, fields: Record<string, unknown>): void;
  /** Answers a request to either origin. */
  handle(request: Request): Promise<Response>;
  /** The tokens issued so far, for a test to see what the page holds. */
  issued: string[];
  /** The answer the authorization endpoint gives next: a sign-in, the same person holding no role, or the person cancelling. */
  next: 'sign-in' | 'reader' | 'deny';
}

const json = (body: unknown, init: ResponseInit & { headers?: Record<string, string> } = {}) =>
  new Response(JSON.stringify(body), { ...init, headers: { 'Content-Type': 'application/json', ...init.headers } });

const s256 = (verifier: string) => createHash('sha256').update(verifier).digest('base64url');

/**
 * The provider at `providerOrigin` and the hub at `hubOrigin`; `pageOrigin` is
 * the viewer's, the one origin the hub answers with CORS.
 */
export function fakeSignIn({ providerOrigin, hubOrigin, pageOrigin }: { providerOrigin: string; hubOrigin: string; pageOrigin: string }): FakeSignIn {
  const issuer = `${providerOrigin}/realms/test`;
  const codes = new Map<string, Code>();
  const tokens = new Set<string>();
  /** The tokens of a sign-in as `reader`: the same person, holding no role, whom the registry's routes refuse. */
  const readers = new Set<string>();
  const readerCodes = new Set<string>();
  let registry = startingRegistry();
  const fake: FakeSignIn = {
    issuer,
    handle,
    issued: [],
    next: 'sign-in',
    writes: [],
    reset: () => {
      registry = startingRegistry();
      fake.writes = [];
      fake.refuseNext = undefined;
      fake.refuseNextReading = undefined;
    },
    change: (id, fields) => {
      registry.users.set(id, { ...registry.users.get(id), ...fields });
      registry.commits += 1;
    },
  };
  const providerCors = { 'Access-Control-Allow-Origin': '*' };
  const hubCors = { 'Access-Control-Allow-Origin': pageOrigin, 'Access-Control-Expose-Headers': 'ETag, Armature-Version', Vary: 'Origin' };

  async function handle(request: Request): Promise<Response> {
    const url = new URL(request.url);
    if (url.origin === providerOrigin) return provider(request, url);
    if (url.origin === hubOrigin) return hub(request, url);
    return new Response('not found', { status: 404 });
  }

  async function provider(request: Request, url: URL): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: { ...providerCors, 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'GET, POST' } });
    }
    switch (url.pathname) {
      case '/realms/test/.well-known/openid-configuration':
        return json(
          {
            issuer,
            authorization_endpoint: `${issuer}/auth`,
            token_endpoint: `${issuer}/token`,
            end_session_endpoint: `${issuer}/logout`,
            response_types_supported: ['code'],
            code_challenge_methods_supported: ['S256'],
            authorization_response_iss_parameter_supported: true,
          },
          { headers: providerCors }
        );
      case '/realms/test/auth': {
        const q = url.searchParams;
        const redirectUri = q.get('redirect_uri') ?? '';
        if (q.get('client_id') !== CLIENT_ID || !redirectUri.startsWith(pageOrigin)) return new Response('unknown client or redirect', { status: 400 });
        const back = new URL(redirectUri);
        back.searchParams.set('state', q.get('state') ?? '');
        back.searchParams.set('iss', issuer);
        if (fake.next === 'deny') {
          back.searchParams.set('error', 'access_denied');
        } else {
          if (q.get('code_challenge_method') !== 'S256' || !q.get('code_challenge')) return new Response('PKCE required', { status: 400 });
          const code = randomBytes(16).toString('base64url');
          codes.set(code, { clientId: CLIENT_ID, redirectUri, challenge: q.get('code_challenge') as string });
          if (fake.next === 'reader') readerCodes.add(code);
          back.searchParams.set('code', code);
        }
        return new Response(null, { status: 302, headers: { Location: back.href } });
      }
      case '/realms/test/token': {
        const form = new URLSearchParams(await request.text());
        const code = codes.get(form.get('code') ?? '');
        codes.delete(form.get('code') ?? '');
        const ok =
          request.method === 'POST' &&
          form.get('grant_type') === 'authorization_code' &&
          code !== undefined &&
          form.get('client_id') === code.clientId &&
          form.get('redirect_uri') === code.redirectUri &&
          s256(form.get('code_verifier') ?? '') === code.challenge;
        if (!ok) return json({ error: 'invalid_grant', error_description: 'Code not valid' }, { status: 400, headers: providerCors });
        const token = `token-${randomBytes(12).toString('hex')}`;
        tokens.add(token);
        if (readerCodes.delete(form.get('code') ?? '')) readers.add(token);
        fake.issued.push(token);
        return json({ access_token: token, token_type: 'Bearer', expires_in: 300 }, { headers: { ...providerCors, 'Cache-Control': 'no-store' } });
      }
      case '/realms/test/logout': {
        const to = url.searchParams.get('post_logout_redirect_uri');
        if (url.searchParams.get('client_id') !== CLIENT_ID || !to?.startsWith(pageOrigin)) return new Response('unknown client or address', { status: 400 });
        return new Response(null, { status: 302, headers: { Location: to } });
      }
    }
    return new Response('not found', { status: 404 });
  }

  async function hub(request: Request, url: URL): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: { ...hubCors, 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE', 'Access-Control-Allow-Headers': 'Content-Type, Authorization, If-Match, Armature-User, Armature-Agent, Armature-Local-Token, Armature-Version, Armature-Capabilities' },
      });
    }
    if (url.pathname === '/api/v1/discover') {
      return json({
        role: 'remote',
        versions: ['2026-12-23'],
        identity: { resolver: 'oidc', issuer, audience: 'armature-hub' },
        instance: { name: 'Sign-in test', api: hubOrigin, program: { releases: 'https://example.org/install-desktop.html' } },
      });
    }
    if (url.pathname === '/api/v1/users/me') {
      const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
      if (!token) return json({ error: 'identity_required', message: 'A bearer token is required' }, { status: 401, headers: hubCors });
      if (!tokens.has(token)) return json({ error: 'invalid_token', message: 'The token is not valid' }, { status: 401, headers: hubCors });
      const held = registry.grants.filter((grant) => grant.user === PERSON['@id'] && grant.status === 'Active');
      return json({ ...registry.users.get(PERSON['@id']), issuer, grants: readers.has(token) ? [] : held }, { headers: { ...hubCors, ETag: '"c1"', 'Armature-Version': '2026-12-23' } });
    }
    if (
      url.pathname === '/api/v1/users' ||
      url.pathname.startsWith('/api/v1/users/') ||
      url.pathname.startsWith('/api/v1/documents') ||
      url.pathname === '/api/v1/branches' ||
      url.pathname.startsWith('/api/v1/branches/') ||
      url.pathname.startsWith('/api/v1/merge-requests/')
    ) {
      const token = request.headers.get('Authorization')?.replace(/^Bearer /, '');
      if (!token || !tokens.has(token)) return json({ error: 'invalid_token', message: 'The token is not valid' }, { status: 401, headers: hubCors });
      if (readers.has(token)) return json({ error: 'forbidden', message: 'Only an administrator may', permission: 'register' }, { status: 403, headers: hubCors });
      return people(request, url);
    }
    return json({ error: 'not_found' }, { status: 404, headers: hubCors });
  }

  /** The registry's routes, as docs/api.md's "Users" and "Ending a registration" give them. */
  async function people(request: Request, url: URL): Promise<Response> {
    // main's head, as ETag, on every answer, as the hub gives it on a read and a write of main.
    const head = () => `commit${registry.commits}`;
    const answer = (body: unknown, status = 200) => json(body, { status, headers: { ...hubCors, 'Armature-Version': '2026-12-23', ETag: `"${head()}"` } });
    const refuse = ({ status, ...body }: Refusal) => answer(body, status);
    const commit = () => {
      registry.commits += 1;
      return `commit${registry.commits}`;
    };
    const { users, ended, grants } = registry;
    const heldBy = (who: string) => grants.filter((grant) => grant.user === who && grant.status === 'Active');
    if (request.method === 'GET' && url.pathname === '/api/v1/users') return answer([...users.values()]);
    if (request.method === 'GET' && url.pathname === '/api/v1/branches') return answer(BRANCHES.map((name) => ({ name, head: { id: `${name}-head` } })));
    if (request.method === 'GET' && url.pathname === '/api/v1/documents/Grant') return answer(grants);
    if (request.method === 'GET' && url.pathname === '/api/v1/documents/CheckRequirement') return answer(registry.requirements);
    if (request.method === 'GET' && url.pathname === '/api/v1/documents/InstanceRule') return answer(registry.rules);
    const violations = /^\/api\/v1\/branches\/([^/]+)\/violations$/.exec(url.pathname);
    if (request.method === 'GET' && violations) {
      const branch = decodeURIComponent(violations[1]);
      const refusal = fake.refuseNextReading;
      fake.refuseNextReading = undefined;
      if (refusal) return refuse(refusal);
      if (!BRANCHES.includes(branch)) return refuse({ status: 404, error: 'unknown_ref', message: `No branch ${branch}` });
      const found = [...(branch === 'main' ? storeFindings() : []), ...KEPT_FINDINGS[branch]];
      return answer({
        branch,
        commit: head(),
        documents: 72,
        violations: found,
        skipped: [
          { code: 'attester_not_caller', reason: 'constraint 15, the attester is the caller: a check has no caller' },
          { code: 'subject_in_same_write', reason: "constraint 13's same-request clause: a check's batch is the whole branch" },
        ],
      });
    }
    const workspace = /^\/api\/v1\/documents\/Workspace\/([^/]+)$/.exec(url.pathname);
    if (request.method === 'GET' && workspace) {
      const record = registry.workspaces.find((held) => held['@id'] === `Workspace/${decodeURIComponent(workspace[1])}`);
      return record ? answer(record) : refuse({ status: 404, error: 'not_found', message: 'No such Workspace' });
    }
    const close = /^\/api\/v1\/merge-requests\/([^/]+)\/close$/.exec(url.pathname);
    if (request.method === 'POST' && close) {
      fake.writes.push({ method: 'POST', path: url.pathname, body: null });
      const refusal = fake.refuseNext;
      fake.refuseNext = undefined;
      if (refusal) return refuse(refusal);
      const held = registry.requests.find((r) => r['@id'] === `MergeRequest/${decodeURIComponent(close[1])}`);
      if (!held) return refuse({ status: 404, error: 'not_found', message: 'No such merge request' });
      if (held.status !== 'Open') return refuse({ status: 409, error: 'request_decided', message: `${String(held['@id'])} is ${String(held.status)}` });
      Object.assign(held, { status: 'Closed', decidedBy: PERSON['@id'], decidedAt: new Date().toISOString() });
      commit();
      return answer({ request: held });
    }
    if (request.method === 'GET' && url.pathname === '/api/v1/documents/RegistrationEnd') {
      return answer([...users.keys()].filter((id) => ended.has(id)).map((id) => ({ '@id': `RegistrationEnd/${id.slice(5)}`, '@type': 'RegistrationEnd', user: id, status: 'Active' })));
    }
    const [, idPart, action] = /^\/api\/v1\/users\/([^/]+)(?:\/(registration|end|restore))?$/.exec(url.pathname) ?? [];
    const id = idPart ? `User/${decodeURIComponent(idPart)}` : undefined;
    const registration = (who: string) => {
      const user = users.get(who)!;
      if (!ended.has(who)) return { user: who, externalId: user.externalId, ended: false };
      const held = heldBy(who);
      return { user: who, externalId: user.externalId, ended: true, grants: held, shown: held.map((g) => g['@id']).join(',') || 'none', services: [] };
    };
    if (request.method === 'GET' && id && action === 'registration') {
      return users.has(id) ? answer(registration(id)) : refuse({ status: 404, error: 'not_found', message: `No User ${id}` });
    }
    if (request.method !== 'POST' && request.method !== 'PUT') return refuse({ status: 404, error: 'not_found', message: 'not found' });

    const body = (await request.json()) as { message?: string; user?: Record<string, unknown>; grants?: string; shown?: string; documents?: Record<string, unknown>[] };
    const ifMatch = request.headers.get('If-Match');
    fake.writes.push({ method: request.method, path: url.pathname, body, ...(ifMatch ? { headers: { 'if-match': ifMatch } } : {}) });
    const refusal = fake.refuseNext;
    fake.refuseNext = undefined;
    if (refusal) return refuse(refusal);
    if (!body.message?.trim()) return refuse({ status: 400, error: 'message_required', message: 'A write carries a message' });

    if (request.method === 'POST' && url.pathname === '/api/v1/documents') return documents(request, body.documents ?? [], { answer, refuse, commit, head });
    if (request.method === 'POST' && url.pathname === '/api/v1/users') {
      const user = body.user ?? {};
      const externalId = String(user.externalId ?? '');
      const taken = [...users.values()].find((u) => u.externalId === externalId);
      if (taken) return refuse({ status: 409, error: 'user_exists', message: `${externalId} is registered already`, id: taken['@id'] });
      if (externalId.startsWith('agent:') && user.issuer !== undefined) return refuse({ status: 400, error: 'bad_request', message: 'An agent carries no issuer' });
      const newId = `User/${randomBytes(6).toString('hex')}`;
      users.set(newId, { '@id': newId, '@type': 'User', ...user });
      return answer({ id: newId, commit: commit() }, 201);
    }
    if (!id || !users.has(id)) return refuse({ status: 404, error: 'not_found', message: `No User ${id}` });
    const before = users.get(id)!;

    if (request.method === 'PUT' && !action) {
      const pinned = request.headers.get('If-Match')?.replace(/"/g, '');
      if (pinned && pinned !== head()) return refuse({ status: 412, error: 'precondition_failed', message: `main has moved since commit ${pinned}`, expected: pinned, current: head() });
      const user = body.user ?? {};
      for (const field of ['externalId', 'issuer'] as const) {
        if (user[field] !== undefined && user[field] !== before[field]) return refuse({ status: 400, error: 'identity_fields', message: `user.${field} is kept as it is`, field });
      }
      const after: Record<string, unknown> = { '@id': id, '@type': 'User', externalId: before.externalId, ...(before.issuer ? { issuer: before.issuer } : {}) };
      for (const field of ['displayName', 'email', 'institution'] as const) if (user[field] !== undefined) after[field] = user[field];
      if (JSON.stringify(Object.entries(after).sort()) === JSON.stringify(Object.entries(before).sort())) return answer({ id });
      users.set(id, after);
      return answer({ id, commit: commit() });
    }
    if (request.method === 'POST' && action === 'end') {
      if (id === PERSON['@id']) return refuse({ status: 409, error: 'own_registration', message: 'No one ends their own registration' });
      if (ended.has(id)) return answer(registration(id));
      ended.add(id);
      return answer({ ...registration(id), commit: commit() });
    }
    if (request.method === 'POST' && action === 'restore') {
      if (!ended.has(id)) return refuse({ status: 409, error: 'registration_not_ended', message: `${id}'s registration is in force` });
      const now = registration(id) as { shown: string; grants: unknown[] };
      if (body.grants === 'affirm' && body.shown !== now.shown) return refuse({ status: 409, error: 'grants_changed', message: 'The grants changed', ...now });
      if (body.grants === undefined && now.grants.length) return refuse({ status: 409, error: 'grants_unconfirmed', message: 'Say what becomes of the grants', ...now });
      const removed = body.grants === 'remove' ? heldBy(id).map((g) => g['@id']) : [];
      if (body.grants === 'remove') for (const grant of heldBy(id)) grant.status = 'Revoked';
      ended.delete(id);
      return answer({ user: id, externalId: before.externalId, ended: false, grants: heldBy(id), removed, commit: commit() });
    }
    return refuse({ status: 404, error: 'not_found', message: 'not found' });
  }

  /** The rules about the whole store on main's records and the branches there are, as lib/api/violations.ts judges them. */
  function storeFindings() {
    const out: { code: string; id?: string; index: number; field: string; message: string }[] = [];
    const active = registry.grants.filter((grant) => grant.status === 'Active');
    for (const grant of active) {
      if (typeof grant.branch === 'string' && !BRANCHES.includes(grant.branch)) {
        out.push({ code: 'grant_without_branch', id: String(grant['@id']), index: 1, field: 'branch', message: `${String(grant['@id'])} grants ${String(grant.role)} on branch ${grant.branch}, which the store does not have; revoke it (ADR-0068 decision 3)` });
      }
    }
    for (const requirement of registry.requirements) {
      if (requirement.status === 'Active' && typeof requirement.branch === 'string' && !BRANCHES.includes(requirement.branch)) {
        out.push({ code: 'requirement_without_branch', id: String(requirement['@id']), index: 2, field: 'branch', message: `${String(requirement['@id'])} requires ${String(requirement.check)} of merges into branch ${requirement.branch}, which the store does not have; revoke it (ADR-0070 decision 5)` });
      }
    }
    for (const record of registry.workspaces) {
      if (record.status === 'Active' && !BRANCHES.includes(String(record.branch))) {
        out.push({ code: 'workspace_without_branch', id: String(record['@id']), index: 3, field: 'branch', message: `${String(record['@id'])} makes ${String(record.branch)} a workspace, and the store has no such branch; close the record (ADR-0072 decision 2)` });
      }
    }
    for (const record of registry.requests) {
      if (record.status !== 'Open') continue;
      for (const field of ['source', 'target']) {
        if (!BRANCHES.includes(String(record[field]))) {
          out.push({ code: 'request_without_branch', id: String(record['@id']), index: 4, field, message: `${String(record['@id'])} is Open and names ${String(record[field])} as its ${field}, which the store does not have; close the request (ADR-0072 decision 5)` });
        }
      }
    }
    const open = !registry.rules.some((rule) => rule.rule === 'BranchesNeedOwners');
    for (const name of BRANCHES) {
      if (name !== 'main' && !active.some((grant) => grant.role === 'Owner' && grant.branch === name)) {
        out.push({ code: 'branch_without_owner', index: -1, field: 'branch', message: `Branch ${name} has no Owner grant in force; an administrator assigns one, and ${open ? 'until then any registered person may change it' : 'until then only a maintainer of every branch may change it'} (ADR-0068 decision 3, ADR-0090)` });
      }
    }
    return out;
  }

  /**
   * POST /documents for the three records the Access tab writes, one commit for
   * the batch: the permission check, If-Match, then each record found by its
   * key (the Hash key of docs/api.md, or `rule`) and replaced, or added.
   */
  function documents(
    request: Request,
    docs: Record<string, unknown>[],
    { answer, refuse, commit, head }: { answer: (body: unknown, status?: number) => Response; refuse: (refusal: Refusal) => Response; commit: () => string; head: () => string }
  ): Response {
    const mine = registry.grants.filter((grant) => grant.user === PERSON['@id'] && grant.status === 'Active');
    const has = (role: string, branch?: string) => mine.some((grant) => grant.role === role && grant.branch === branch);
    const admin = mine.some((grant) => grant.role === 'Administrator');
    const maintains = (branch: string) => has('Maintainer', branch) || has('Maintainer');
    for (const doc of docs) {
      const type = doc['@type'];
      if (type === 'CheckRequirement') {
        const branch = (doc.branch as string | undefined) ?? 'main';
        const allowed = doc.locked ? admin : branch === 'main' ? maintains('main') : has('Owner', branch) || maintains(branch);
        if (!allowed) return refuse({ status: 403, error: 'forbidden', message: `may not require a check of merges into ${branch}`, permission: 'write_requirement', branch, locked: doc.locked === true });
      } else if (type === 'Grant' || type === 'InstanceRule') {
        if (!admin) return refuse({ status: 403, error: 'forbidden', message: 'needs an Administrator', permission: type === 'Grant' ? 'grant' : 'write_rule' });
      } else {
        return refuse({ status: 400, error: 'invalid_type', message: `The stand-in writes no ${String(type)}` });
      }
    }
    const pinned = request.headers.get('If-Match')?.replace(/"/g, '');
    if (pinned && pinned !== head()) return refuse({ status: 412, error: 'precondition_failed', message: `main has moved since commit ${pinned}`, expected: pinned, current: head() });
    const violations: { code: string; index: number; message: string }[] = [];
    docs.forEach((doc, index) => {
      const holder = registry.users.get(String(doc.user ?? doc.reporter));
      const agent = String(holder?.externalId ?? '').startsWith('agent:');
      if (doc['@type'] === 'Grant' && ['Maintainer', 'Administrator'].includes(String(doc.role)) && agent) violations.push({ code: 'grant_holder_kind', index, message: `${String(doc.role)} is held by persons only` });
      if (doc['@type'] === 'CheckRequirement' && !agent) violations.push({ code: 'reporter_not_agent', index, message: 'The reporter is an agent' });
    });
    if (violations.length) return refuse({ status: 422, error: 'invariant_violation', message: `${violations.length} violation(s)`, violations });
    const ids = docs.map((doc) => {
      const [list, key] =
        doc['@type'] === 'Grant'
          ? [registry.grants, ['user', 'role', 'branch']]
          : doc['@type'] === 'CheckRequirement'
            ? [registry.requirements, ['check', 'branch', 'fromPrefix']]
            : [registry.rules, ['rule']];
      const at = list.findIndex((held) => (doc['@id'] ? held['@id'] === doc['@id'] : key.every((field) => held[field] === doc[field])));
      const id = at >= 0 ? String(list[at]['@id']) : `${String(doc['@type'])}/${randomBytes(6).toString('hex')}`;
      const record = { relayedUsers: [], ...doc, '@id': id };
      if (doc['@type'] !== 'Grant') delete (record as Record<string, unknown>).relayedUsers;
      if (at >= 0) list[at] = record;
      else list.push(record);
      return id;
    });
    return answer({ commit: commit(), ids });
  }

  return fake;
}
