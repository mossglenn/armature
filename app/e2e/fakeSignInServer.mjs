/**
 * The stand-in sign-in provider and hub of ./fakeSignIn.ts over HTTP, for
 * e2e/signIn.spec.ts (started by playwright.config.ts): the provider on one
 * port and the hub on another, so the page's Content Security Policy is tested
 * naming two origins as it does on an instance. Node runs the TypeScript it
 * imports as it is (Node 22.18 or later, as CI's).
 *
 * Two addresses of the provider's are the test's own, never a real provider's:
 * `GET /test/issued`, the tokens issued, so the test can look for them where
 * none should be; and `POST /test/next?answer=deny|sign-in`, how the next
 * sign-in ends.
 *
 *   SIGN_IN_PROVIDER_PORT   default 3102
 *   SIGN_IN_HUB_PORT        default 3103
 *   SIGN_IN_PAGE_ORIGIN     the viewer's, default http://localhost:3002
 */
import { createServer } from 'node:http';
import { fakeSignIn } from './fakeSignIn.ts';

const providerPort = Number(process.env.SIGN_IN_PROVIDER_PORT ?? 3102);
const hubPort = Number(process.env.SIGN_IN_HUB_PORT ?? 3103);
const providerOrigin = `http://localhost:${providerPort}`;
const hubOrigin = `http://localhost:${hubPort}`;
const fake = fakeSignIn({ providerOrigin, hubOrigin, pageOrigin: process.env.SIGN_IN_PAGE_ORIGIN ?? 'http://localhost:3002' });

function serve(origin) {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', origin);
    let response;
    if (origin === providerOrigin && url.pathname === '/test/issued') {
      response = Response.json(fake.issued);
    } else if (origin === providerOrigin && url.pathname === '/test/next' && req.method === 'POST') {
      fake.next = url.searchParams.get('answer') === 'deny' ? 'deny' : 'sign-in';
      response = new Response(null, { status: 204 });
    } else {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      const body = chunks.length ? Buffer.concat(chunks) : undefined;
      const headers = new Headers();
      for (const [name, value] of Object.entries(req.headers)) if (typeof value === 'string') headers.set(name, value);
      response = await fake.handle(new Request(url, { method: req.method, headers, ...(body && req.method !== 'GET' && req.method !== 'HEAD' ? { body } : {}) }));
    }
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  });
}

serve(providerOrigin).listen(providerPort, '127.0.0.1');
serve(hubOrigin).listen(hubPort, '127.0.0.1');
console.log(`Stand-in sign-in provider at ${fake.issuer}, hub at ${hubOrigin}`);
