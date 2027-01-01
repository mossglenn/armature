import { readdirSync, readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import type { AddressInfo, Socket } from 'node:net';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isUnknownRef, StoreError, TerminusStore, STORE_TIMEOUT_MS } from './store';

// The adapter's connections, over a server of the test's own: each call on a
// fresh one (check BH), so none is dropped by the store's idle close (check
// AG) and nothing is sent twice. Over a stubbed fetch, the store's error names
// reach callers as kinds. Then the seam itself: the rest of the API sees the
// interfaces, never the class.

const store = new TerminusStore({ url: 'http://store.test', user: 'u', pass: 'p', org: 'admin', db: 'db' }, { branch: 'main' });

const socketError = (code: string, message: string) => Object.assign(new Error(message), { code });
const dropped = () => new TypeError('fetch failed', { cause: socketError('UND_ERR_SOCKET', 'other side closed') });
const logEntry = { identifier: 'c1', author: 'a', message: 'm', timestamp: 1 };

function stubFetch(...outcomes: Array<Error | (() => Response)>) {
  const queue = [...outcomes];
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async () => {
    const next = queue.shift();
    if (!next) throw new Error('fetch called more often than the test expected');
    if (next instanceof Error) throw next;
    return next();
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the connection to the store', () => {
  it('is a fresh one for every call, a read or a write (check BH)', async () => {
    const sockets = new Set<Socket>();
    const said: Array<string | undefined> = [];
    const server = createServer((req, res) => {
      sockets.add(req.socket);
      said.push(req.headers.connection);
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('TerminusDB-Data-Version', 'branch:c1');
      res.end(JSON.stringify(req.method === 'GET' ? [logEntry] : ['Module/m1']));
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const { port } = server.address() as AddressInfo;
    const local = new TerminusStore({ url: `http://127.0.0.1:${port}`, user: 'u', pass: 'p', org: 'admin', db: 'db' }, { branch: 'main' });
    try {
      await local.log({ count: 1 });
      await local.log({ count: 1 });
      await local.putDocument({ '@id': 'Module/m1', '@type': 'Module' }, { author: 'a', message: 'm' });
      // A kept connection would have carried all three on one socket.
      expect(sockets.size).toBe(3);
      expect(said).toEqual(['close', 'close', 'close']);
    } finally {
      server.closeAllConnections();
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('that drops fails the call, a read included: nothing is sent twice', async () => {
    const fetch = stubFetch(dropped());
    await expect(store.log({ count: 1 })).rejects.toThrow('fetch failed');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});

describe('a refusal from the store', () => {
  const refusal = (status: number, type: string) => () =>
    new Response(JSON.stringify({ 'api:error': { '@type': type } }), { status, headers: { 'Content-Type': 'application/json' } });
  const refused = async (status: number, type: string): Promise<StoreError> => {
    stubFetch(refusal(status, type));
    return store.getDocument('Module/m1').then(
      () => expect.fail('the read should have been refused'),
      (err: unknown) => err as StoreError
    );
  };

  it('carries a kind mapped from the store\'s error name, and keeps the name', async () => {
    const err = await refused(404, 'api:DocumentNotFound');
    expect(err).toBeInstanceOf(StoreError);
    expect(err.kind).toBe('not_found');
    expect(err.type).toBe('api:DocumentNotFound');
    expect((await refused(412, 'api:DataVersionMismatch')).kind).toBe('version_mismatch');
    expect((await refused(400, 'api:BranchExistsError')).kind).toBe('exists');
    expect((await refused(400, 'api:SubmittedIdDoesNotMatchGeneratedId')).kind).toBe('id_mismatch');
  });

  it('is an unknown ref for a missing branch or commit, or any 404', async () => {
    const missing = await refused(400, 'api:UnresolvableAbsoluteDescriptor');
    expect(missing.kind).toBe('unknown_ref');
    expect(isUnknownRef(missing)).toBe(true);
    expect(isUnknownRef(await refused(404, 'api:SomethingElse'))).toBe(true);
  });

  it('is other for a name the adapter does not map', async () => {
    const err = await refused(400, 'api:SomethingElse');
    expect(err.kind).toBe('other');
    expect(isUnknownRef(err)).toBe(false);
  });
});

describe('the adapter stays behind its interfaces (workspace hub plan §13)', () => {
  const root = __dirname;
  const sources = readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts') && f !== 'store.ts')
    .map((f) => ({ file: f, text: readFileSync(join(root, f), 'utf8') }));

  it('no module of the API but the adapter names the class', () => {
    expect(sources.filter((s) => /\bTerminusStore\b/.test(s.text)).map((s) => s.file)).toEqual([]);
  });

  // Three exceptions, each bounded in its own module: a workspace hub's clone
  // reproduces its remote's export in its own store, its snapshots the
  // remote's export at an older commit, and its bring-in the remote's merge
  // of main (ADR-0062 and ADR-0031, notes of 2026-11-01 and 2026-11-02). The
  // file-backed store implements the interface (ADR-0066), it does not call it.
  // The bring-in's write is in merged.ts since 2026-11-11, so that a push can
  // finish a bring-in that did not: the same second use, not a fourth. Since
  // 2026-11-20 requests.ts takes the workspace's queue and deletes the local
  // branch after a merge that removes the workspace, as bringIn.ts's removal
  // does (ADR-0072 decision 7): it writes no document outside the pipeline.
  it('no module of the API reaches the operator-side methods but the clone, the snapshots and the bring-in (ADR-0062)', () => {
    expect(sources.filter((s) => /\b(createOperatorStore|OperatorStore)\b/.test(s.text)).map((s) => s.file).sort()).toEqual([
      join('filestore', 'store.ts'),
      join('workspace', 'bringIn.ts'),
      join('workspace', 'clone.ts'),
      join('workspace', 'merged.ts'),
      join('workspace', 'requests.ts'),
      join('workspace', 'snapshots.ts'),
    ]);
  });

  // Two hubs in one process differ only if every setting comes from the
  // request's configuration (config.ts), never from the environment directly.
  it('no module of the API but the configuration reads the environment', () => {
    expect(sources.filter((s) => s.file !== 'config.ts' && /\bprocess\.env\b/.test(s.text)).map((s) => s.file)).toEqual([]);
  });

  it('no module of the API makes a store but through the request\'s hub', () => {
    expect(sources.filter((s) => s.file !== 'config.ts' && /\bcreateStore\(/.test(s.text)).map((s) => s.file)).toEqual([]);
  });
});

describe('the deadline on every call (the deep review\'s H7)', () => {
  /** A fetch that never answers, failing only when its signal aborts, as fetch does. */
  const stalled = () =>
    vi.spyOn(globalThis, 'fetch').mockImplementation(
      (_input, init) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason));
        })
    );

  it('fails a call the store does not answer in time as a timeout', async () => {
    stalled();
    const quick = new TerminusStore({ url: 'http://store.test', user: 'u', pass: 'p', org: 'admin', db: 'db', timeoutMs: 20 }, { branch: 'main' });
    const err = await quick.getDocument('Module/m1').catch((e: unknown) => e);
    expect(err).toBeInstanceOf(StoreError);
    expect((err as StoreError).kind).toBe('timeout');
  });

  it('is thirty seconds unless a store is given another', () => {
    expect(STORE_TIMEOUT_MS).toBe(30_000);
  });
});
