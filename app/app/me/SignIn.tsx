'use client';

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { HubError, createClient } from '@armatureproject/client';
import type { Grant, User } from '@armatureproject/types';
import { SignInError, beginSignIn, finishSignIn, isSignInAnswer, signOutAddress, type Session } from '@/lib/browserSignIn';
import type { SignInSetup } from '@/lib/signInSettings';
import { Administration } from './Administration';

/**
 * The sign-in and what the hub says of the person (./page.tsx). The token is
 * in this component's state and nowhere else: not in storage, not in the
 * address, not sent to the viewer's server (lib/browserSignIn.ts). A reload or
 * closing the tab forgets it. To whoever holds the Administrator role it also
 * shows the administrator's tabs (./Administration.tsx), which use the same
 * token; a refusal there that ends the sign-in comes back here.
 */

type Me = User & { grants: Grant[] };

type View =
  | { at: 'signed-out'; notice?: string }
  | { at: 'working'; doing: string }
  | { at: 'signed-in'; session: Session; me: Me };

const MUTED = 'text-zinc-600 dark:text-zinc-400';
const BUTTON =
  'inline-block rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300';

/** The page's own address, registered at the provider as this client's redirect and post-logout address. */
const here = () => `${window.location.origin}${window.location.pathname}`;

/** The hub's refusal in words for the person; the code is for whoever reads the console. */
function refusal(err: unknown): string {
  if (err instanceof HubError) {
    if (err.status === 401) return 'Your sign-in has ended. Sign in again.';
    if (err.code === 'not_registered') return 'The sign-in provider knows you, but this instance has not registered you. Ask your instance’s administrator to register you.';
    if (err.code === 'registration_ended') return 'Your registration on this instance has ended. Ask your instance’s administrator if that is a mistake.';
    return `The instance refused: ${err.message}`;
  }
  // A network failure, or the hub not listing this page's origin (ARMATURE_ALLOWED_ORIGINS), which a browser reports the same way.
  return 'The instance did not answer. Try again in a moment.';
}

/** `answering`: the server saw the provider's answer in the address, so the page starts as signing in, as it will be in the browser. */
export function SignIn({ setup, answering }: { setup: SignInSetup; answering: boolean }) {
  const [view, setView] = useState<View>(answering ? { at: 'working', doing: 'Signing in…' } : { at: 'signed-out' });
  // False in the server's rendering and until the page's scripts run, so the button is not pressed before it does anything.
  const live = useSyncExternalStore(noSubscription, () => true, () => false);
  // One function for the page's life, so the administrator's tabs do not read the hub again each time this renders.
  const signInEnded = useCallback((notice: string) => setView({ at: 'signed-out', notice }), []);

  // The way back from the provider: the address carries its answer, taken once and cleared at once,
  // so the code is in no history entry, no bookmark and no later request.
  useEffect(() => {
    if (setup.state !== 'ready') return;
    const answer = new URL(window.location.href);
    if (!isSignInAnswer(answer)) return;
    window.history.replaceState(null, '', window.location.pathname);
    (async () => {
      let session: Session;
      try {
        session = await finishSignIn(setup, answer, { store: window.sessionStorage });
      } catch (err) {
        console.error('Sign-in failed', err instanceof SignInError ? err.reason : err);
        setView({ at: 'signed-out', notice: err instanceof SignInError ? err.message : 'The sign-in did not go through. Try again.' });
        return;
      }
      try {
        const { data } = await createClient({ baseUrl: setup.hub, token: session.accessToken }).users.me();
        setView({ at: 'signed-in', session, me: data as Me });
      } catch (err) {
        console.error('GET /users/me failed', err instanceof HubError ? `${err.status} ${err.code}` : err);
        setView({ at: 'signed-out', notice: refusal(err) });
      }
    })();
  }, [setup]);

  // The token lives as long as the provider said; the page then forgets it and says so.
  const expiresAt = view.at === 'signed-in' ? view.session.expiresAt : undefined;
  useEffect(() => {
    if (expiresAt === undefined) return;
    const timer = window.setTimeout(() => setView({ at: 'signed-out', notice: 'Your sign-in has ended. Sign in again.' }), Math.max(0, expiresAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [expiresAt]);

  if (setup.state === 'no-sign-in') {
    return (
      <>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">No sign-in (for testing only)</h1>
        <p className={`mt-2 text-sm ${MUTED}`}>This instance trusts whoever a request says it is, so there is nothing to sign in to here.</p>
      </>
    );
  }
  if (setup.state === 'unavailable') {
    return (
      <>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className="mt-2">Signing in on the web is not set up on this instance. Tell whoever runs it.</p>
        <p className={`mt-2 text-sm ${MUTED}`}>For them: {setup.problem}</p>
      </>
    );
  }

  const signIn = async () => {
    // PKCE needs the browser's Web Crypto, which it offers only to a page at https (or on this computer).
    if (!window.isSecureContext) {
      setView({ at: 'signed-out', notice: 'Signing in needs this page at an https address. Tell whoever runs this instance.' });
      return;
    }
    setView({ at: 'working', doing: 'Going to the sign-in provider…' });
    try {
      window.location.assign((await beginSignIn(setup, here(), { store: window.sessionStorage })).href);
    } catch (err) {
      console.error('Sign-in failed', err instanceof SignInError ? err.reason : err);
      setView({ at: 'signed-out', notice: err instanceof SignInError ? err.message : 'The sign-in did not go through. Try again.' });
    }
  };

  const signOut = (session: Session) => {
    // Forgotten first; then the provider ends its own session too, so the next sign-in on a shared computer asks again.
    setView({ at: 'signed-out', notice: 'You are signed out.' });
    const away = signOutAddress(setup, session, here());
    if (away) window.location.assign(away.href);
  };

  if (view.at !== 'signed-in') {
    return (
      <>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">Sign in</h1>
        <p className={`mt-2 text-sm ${MUTED}`}>See who this instance says you are and the roles you hold, after signing in at your sign-in provider.</p>
        {view.at === 'signed-out' && view.notice && (
          <p role="status" className="mt-4">
            {view.notice}
          </p>
        )}
        <p className="mt-6">
          <button type="button" className={BUTTON} disabled={!live || view.at === 'working'} onClick={signIn}>
            {view.at === 'working' ? view.doing : 'Sign in'}
          </button>
        </p>
      </>
    );
  }

  const { me, session } = view;
  // A role that ends, or a registration, is found out by the hub's refusal (ADR-0068); the tabs only follow what /users/me said.
  const administrator = me.grants.some((grant) => grant.role === 'Administrator');
  return (
    <>
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">{me.displayName}</h1>
      <p className={`mt-2 text-sm ${MUTED}`}>
        Signed in{me.email ? <> as <span className="break-all">{me.email}</span></> : null}.
      </p>
      <section className="mt-10" aria-labelledby="roles">
        <h2 id="roles" className="text-lg font-semibold">Your roles</h2>
        {me.grants.length === 0 ? (
          <p className={`mt-2 text-sm ${MUTED}`}>
            You hold no role here. Anyone registered may read and make branches of their own. For more, ask your instance’s administrator.
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
            {me.grants.map((grant) => (
              <li key={grant['@id']} className="py-3">
                <p className="font-medium">{roleName(grant)}</p>
                <p className={`mt-1 text-sm ${MUTED}`}>
                  {ROLE_MEANS[grant.role]}
                  {grant.expires && <> Until {new Date(grant.expires).toLocaleDateString()}.</>}
                </p>
                {grant.rationale && <p className={`mt-1 text-sm ${MUTED}`}>“{grant.rationale}”</p>}
              </li>
            ))}
          </ul>
        )}
      </section>
      {administrator && setup.state === 'ready' && (
        <Administration hub={setup.hub} token={session.accessToken} me={me['@id'] ?? ''} externalId={me.externalId} issuer={me.issuer} onSignInEnded={signInEnded} />
      )}
      <p className="mt-10">
        <button type="button" className={BUTTON} onClick={() => signOut(session)}>
          Sign out
        </button>
      </p>
    </>
  );
}

const noSubscription = () => () => {};

/** A grant as a person reads it: the role, and the branch it is for (docs/naming-vocabulary.md, §9's rows). */
function roleName(grant: Grant): string {
  if (grant.role === 'Administrator') return 'Administrator';
  const branch = grant.branch === undefined ? 'every branch' : grant.branch;
  return `${grant.role} of ${branch}`;
}

/** What each role lets its holder do, as lib/api/authorization.ts's table has it (ADR-0068 decision 4). */
const ROLE_MEANS: Record<Grant['role'], string> = {
  // A branch deleted on the instance, which the word is kept for. vocabulary-allow: delete
  Owner: 'You made this branch: you may write to it, merge into it, delete it and make others its maintainers.',
  Maintainer: 'You may write to and merge into it, as its owner may.',
  Administrator: 'You may register people and give and take away roles on this instance.',
  Relay: 'A service writing for named people.',
};
