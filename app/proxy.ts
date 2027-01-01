import { NextResponse, type NextRequest } from 'next/server';
import { contentSecurityPolicy, encodeSetup, SETUP_HEADER, signInSetup } from '@/lib/signInSettings';

/**
 * The headers of the page a person signs in on (app/me/; GitHub issue #373),
 * the first of the viewer's pages to hold a token that can write
 * (docs/browser-repair-plan.md §5, its cons: "its scripts, headers and sign-out
 * matter").
 *
 * - A Content Security Policy with a nonce drawn for each request, Next.js's
 *   own pattern (its guide "Content Security Policy"): Next.js puts the nonce
 *   of the policy sent back to the browser on its scripts (a wrong nonce in the
 *   request's copy, set here as the guide does, changed nothing; 2026-12-31),
 *   so only they run, and the page may connect only to the viewer, the hub and the sign-in provider
 *   (lib/signInSettings.ts). The page is rendered for each request, as a nonce
 *   needs.
 * - The setup the policy was built from, handed to the page in SETUP_HEADER,
 *   so the page offers only the sign-in its policy allows: one read of the
 *   hub's discovery for each request, not one here and another in the page.
 * - `Referrer-Policy: no-referrer`, so the provider's `code` in the address the
 *   browser comes back to is sent to nobody before the page clears it.
 * - `Cache-Control: no-store`, so no copy of the signed-in page is kept.
 *
 * Only this page: the design's pages hold no person's token, and their policy
 * is a decision of its own. A page added for administrators (GitHub issue
 * #374) is added to the matcher.
 */
export async function proxy(request: NextRequest) {
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString('base64');
  const setup = await signInSetup();
  const policy = contentSecurityPolicy(nonce, setup, process.env.NODE_ENV === 'development');

  // To the page only: request headers set here are not sent back to the browser.
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('Content-Security-Policy', policy);
  requestHeaders.set(SETUP_HEADER, encodeSetup(setup));
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', policy);
  response.headers.set('Referrer-Policy', 'no-referrer');
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  return response;
}

export const config = { matcher: ['/me'] };
