'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { createClient } from '@armatureproject/client';
import { Access } from './Access';
import { People } from './People';

/**
 * The administrator's tabs on /me (docs/browser-repair-plan.md §6 step 5;
 * GitHub issue #374), shown by ./SignIn.tsx to whoever holds the Administrator
 * role and to no one else. On /me rather than a page of their own (Amos,
 * 2027-01-01): the token lives in the page's memory only, so a second page
 * would sign the administrator in again, and its address would be one more the
 * instance registers at its sign-in provider and publishes in Caddy. The tab
 * is in the address's fragment, which reaches no server.
 *
 * The hub decides every action by the grants in force on `main` (ADR-0068);
 * the page only leaves out what it would be refused. People is GitHub issue
 * #442 and Access #443; Health, #444, joins them as a tab.
 */

const TABS = [
  { id: 'people', name: 'People' },
  { id: 'access', name: 'Access' },
] as const;
type Tab = (typeof TABS)[number]['id'];

const subscribeToHash = (change: () => void) => {
  window.addEventListener('hashchange', change);
  return () => window.removeEventListener('hashchange', change);
};
const tabOf = (hash: string): Tab => TABS.find((tab) => `#${tab.id}` === hash)?.id ?? TABS[0].id;

/** `issuer`: the administrator's own, the provider this instance resolves people by; a person registered here is registered with it. */
export function Administration({ hub, token, me, issuer, onSignInEnded }: { hub: string; token: string; me: string; issuer?: string; onSignInEnded: (notice: string) => void }) {
  const client = useMemo(() => createClient({ baseUrl: hub, token }), [hub, token]);
  const tab = useSyncExternalStore(subscribeToHash, () => tabOf(window.location.hash), () => TABS[0].id);
  return (
    <section className="mt-12" aria-labelledby="administration">
      <h2 id="administration" className="text-xl font-semibold tracking-tight">
        Administration
      </h2>
      <div role="tablist" aria-label="Administration" className="mt-4 flex gap-1 border-b border-zinc-200 dark:border-zinc-800">
        {TABS.map(({ id, name }) => (
          <a
            key={id}
            id={`tab-${id}`}
            href={`#${id}`}
            role="tab"
            aria-selected={tab === id}
            aria-controls={`panel-${id}`}
            className={`-mb-px border-b-2 px-3 py-2 text-sm font-medium ${tab === id ? 'border-zinc-900 dark:border-zinc-100' : 'border-transparent text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'}`}
          >
            {name}
          </a>
        ))}
      </div>
      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-6">
        {tab === 'people' && <People client={client} me={me} issuer={issuer} onSignInEnded={onSignInEnded} />}
        {tab === 'access' && <Access client={client} me={me} onSignInEnded={onSignInEnded} />}
      </div>
    </section>
  );
}
