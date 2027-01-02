/**
 * ARMATURE_OIDC_SCOPE as the viewer reads it (./oidcScope.ts; GitHub issue
 * #436). Its use in each request is tested beside the request:
 * ./browserSignIn.test.ts and ./viewerToken.test.ts. Needs no store.
 */
import { describe, expect, it } from 'vitest';
import { hubScope } from './oidcScope';

describe('the scope that asks the provider for a token for the hub', () => {
  it('is nothing when unset or empty, so a provider that needs none is asked as before', () => {
    expect(hubScope(undefined)).toBeUndefined();
    expect(hubScope('')).toBeUndefined();
    expect(hubScope('  ')).toBeUndefined();
  });

  it('is the tokens given, spaced once', () => {
    expect(hubScope(' api://7f3c1e2a-0000-4000-8000-000000000001/.default ')).toBe('api://7f3c1e2a-0000-4000-8000-000000000001/.default');
    expect(hubScope('urn:zitadel:iam:org:project:id:123:aud\t armature.read')).toBe('urn:zitadel:iam:org:project:id:123:aud armature.read');
  });

  it('names a value that is not a scope, rather than send it', () => {
    expect(() => hubScope('api://hub/"default"')).toThrow(/ARMATURE_OIDC_SCOPE holds "api:\/\/hub\/\\"default\\"", which is not a scope/);
    expect(() => hubScope('a\\b')).toThrow(/ARMATURE_OIDC_SCOPE/);
    expect(() => hubScope('café')).toThrow(/ARMATURE_OIDC_SCOPE/);
  });
});
