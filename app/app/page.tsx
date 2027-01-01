import { headers } from 'next/headers';
import Link from 'next/link';
import { startTools, type StartTool } from '@/lib/startTools';
import { connectLink, hubPublicUrl, hubUrl, viewerHub } from '@/lib/viewer';

/**
 * The start page, at the instance's web address: where a person working on the
 * project finds its tools (decided 2026-12-12; docs/deployment.md, "The start
 * page"). An instance shows it to anyone, whether or not it publishes its
 * design (ADR-0092 decision 8), so it holds nothing of the design: the
 * instance's details, which `GET /discover` tells anyone, and the list of tools
 * the operator wrote for it (lib/startTools.ts). No key is on it, and no field
 * for one: a pairing key is made on the person's own computer and stays there.
 *
 * Caddy says when the design is not published (docker/caddy/viewer-0.caddy),
 * and the page then leaves out the links to it. That hides links that would be
 * refused; the refusal is Caddy's. Without Caddy, on loopback, the links are
 * there.
 *
 * At the foot, the release the instance runs and the newest API revision it
 * serves, from the same `GET /discover` (ADR-0094 decision 7), for a person
 * to read and to quote; left out while the hub cannot be read.
 */
export const dynamic = 'force-dynamic';

const MUTED = 'text-zinc-600 dark:text-zinc-400';
const LINK = 'underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100';

function Tools({ tools, get }: { tools: StartTool[]; get?: boolean }) {
  return (
    <ul className="mt-3 divide-y divide-zinc-200 border-y border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {tools.map((t, i) => (
        <li key={i} className="py-3">
          {get ? (
            <p className="font-medium">
              {t.name}{' '}
              <a href={t.link} className={`ml-2 text-sm font-normal ${MUTED} ${LINK}`} aria-label={`Get ${t.name}`}>Get it</a>
            </p>
          ) : (
            <a href={t.link} className="font-medium underline underline-offset-2">{t.name}</a>
          )}
          <p className={`mt-1 text-sm ${MUTED}`}>{t.about}</p>
        </li>
      ))}
    </ul>
  );
}

export default async function StartPage() {
  const unpublished = (await headers()).get('armature-design-published') === '0';
  const { tools, problems } = await startTools();
  const web = tools.filter((t) => t.where === 'web');
  const computer = tools.filter((t) => t.where === 'computer');
  // The tools are still worth showing while the hub cannot be read.
  const profile = await viewerHub().discover().then(({ data }) => data, () => undefined);
  const remote = profile && (profile.instance?.api ?? hubPublicUrl());
  const releases = profile?.instance?.program.releases;
  // A hub given no name takes the host it is called by, which from here can be `hub`, its name inside the compose network.
  const named = profile?.instance?.name;
  const name = named && named !== new URL(hubUrl()).hostname ? named : 'Armature';

  return (
    <>
      <main className="mx-auto max-w-2xl px-4 py-10 font-sans">
        <h1 className="text-2xl font-semibold tracking-tight">{name}</h1>
        <p className={`mt-2 text-sm ${MUTED}`}>The tools for working on this project&apos;s design.</p>

        {web.length > 0 && (
          <section className="mt-10" aria-labelledby="web">
            <h2 id="web" className="text-lg font-semibold">On the web</h2>
            <Tools tools={web} />
          </section>
        )}

        <section className="mt-10" aria-labelledby="computer">
          <h2 id="computer" className="text-lg font-semibold">Work from your own computer</h2>
          <p className={`mt-2 text-sm ${MUTED}`}>
            Armature Desktop, the desktop app, keeps a workspace of this instance on your computer. You work there, online or offline,
            and push your commits here when they are ready.
          </p>
          {remote ? (
            <>
              <p className="mt-4">
                <a
                  href={connectLink(remote)}
                  className="inline-block rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
                >
                  Open in Armature Desktop
                </a>
                {releases && <a className={`ml-4 text-sm ${MUTED} ${LINK}`} href={releases}>Get the app</a>}
              </p>
              <p className={`mt-3 text-sm ${MUTED}`}>
                The button works once the app is installed. The app connects only after you confirm the instance details it shows you.
                The address it opens is <span className="break-all font-mono">{remote}</span>.
              </p>
            </>
          ) : (
            <p className={`mt-4 text-sm ${MUTED}`}>
              {profile
                ? 'This instance gives no address for the app. Ask whoever runs it for its address.'
                : 'This instance cannot be reached right now. Try again in a few minutes.'}
              {releases && <> <a className={LINK} href={releases}>Get the app</a></>}
            </p>
          )}
          {computer.length > 0 && (
            <>
              <h3 className="mt-8 font-semibold">Tools that run on your computer</h3>
              <p className={`mt-1 text-sm ${MUTED}`}>
                These work with the app. A tool may ask for your pairing key: copy it from Pairing in the app. No one will send you a key, and
                no web page shows it.
              </p>
              <Tools tools={computer} get />
            </>
          )}
        </section>

        {!unpublished && (
          <section className="mt-10" aria-labelledby="design">
            <h2 id="design" className="text-lg font-semibold">Look at the design</h2>
            <p className={`mt-2 flex gap-5 text-sm ${MUTED}`}>
              <Link className={LINK} href="/graph" prefetch={false}>Design Graph</Link>
              <Link className={LINK} href="/modules" prefetch={false}>Modules</Link>
              <Link className={LINK} href="/history" prefetch={false}>History</Link>
            </p>
          </section>
        )}

        {/* A plain link: the page it opens is rendered for each request, for its Content Security Policy (app/proxy.ts). */}
        {profile?.identity.resolver === 'oidc' && (
          <section className="mt-10" aria-labelledby="you">
            <h2 id="you" className="text-lg font-semibold">You on this instance</h2>
            <p className={`mt-2 text-sm ${MUTED}`}>
              <a className={LINK} href="/me">Sign in</a> to see who this instance says you are and the roles you hold.
            </p>
          </section>
        )}

        {problems.length > 0 && (
          <p className={`mt-10 text-sm ${MUTED}`}>Some of this project&apos;s tools could not be listed. Tell whoever runs this instance.</p>
        )}
      </main>
      {/* Beside the main content, not in it, so it is the page's footer (the contentinfo landmark). */}
      {profile && (
        <footer className={`mx-auto max-w-2xl px-4 pb-10 font-sans text-xs ${MUTED}`}>
          <p className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            {profile.release && <>{profile.release.product} {profile.release.version} · </>}API revision {profile.versions[0]}
          </p>
        </footer>
      )}
    </>
  );
}
