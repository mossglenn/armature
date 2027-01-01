import Link from 'next/link';
import { headers } from 'next/headers';
import { connection } from 'next/server';
import { decodeSetup, SETUP_HEADER } from '@/lib/signInSettings';
import { SignIn } from './SignIn';

/**
 * The page a person signs in on in a browser (docs/browser-repair-plan.md §6
 * step 4; GitHub issue #373): who the hub says they are and the roles they
 * hold, from `GET /users/me` with their own token. The sign-in runs in their
 * browser (lib/browserSignIn.ts, in ./SignIn.tsx); this server part only says
 * where to sign in and which hub to ask (lib/signInSettings.ts), as the proxy
 * read it for this request's policy, and never sees the person's token.
 *
 * Outside (design)/ because it shows nothing of the design, and published on
 * an instance that keeps its design private, beside the start page
 * (docker/caddy/viewer-0.caddy): what it shows comes from the hub only to the
 * person signed in. Rendered for each request, for its Content Security
 * Policy's nonce (../../proxy.ts), which is why the start page links here
 * with a plain link: a client-side navigation would keep the start page's
 * document, which has no such policy.
 *
 * The provider sends the browser back here with `code` and `state` in the
 * query, so they reach this server in the request: it only notes that an
 * answer is there, to render "Signing in…" rather than a button. The code is
 * of no use without the verifier, which never leaves the browser (PKCE).
 */
export const dynamic = 'force-dynamic';

export default async function MePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const setup = decodeSetup((await headers()).get(SETUP_HEADER));
  const query = await searchParams;
  const answering = setup.state === 'ready' && (query.code !== undefined || query.error !== undefined);
  return (
    <main className="mx-auto max-w-2xl px-4 py-10 font-sans">
      <p className="text-sm">
        <Link href="/" prefetch={false} className="text-zinc-600 underline underline-offset-2 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100">
          Start page
        </Link>
      </p>
      <SignIn setup={setup} answering={answering} />
    </main>
  );
}
