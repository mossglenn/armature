/**
 * The Access tab's own logic (./access.ts): grants in force by holder and by
 * branch, the branches with no owner, the records a change writes, and the
 * words for each refusal. No store and no hub: the refusals are built as the
 * client builds them from the hub's body, with the codes docs/api.md lists.
 */
import { describe, expect, it } from 'vitest';
import { HubError } from '@armatureproject/client';
import {
  accessNeedsReread,
  accessRefusalWords,
  branchFor,
  byBranch,
  byHolder,
  chosenBranch,
  EVERY_BRANCH,
  grantRecord,
  holdersFor,
  inForce,
  ownerlessBranches,
  requirementRecord,
  requirementWords,
  revokedGrant,
  rulesRecord,
  withdrawnRequirement,
  type GrantRecord,
  type RequirementForm,
  type RequirementRecord,
} from './access';
import type { Person } from './people';

const person = (id: string, displayName: string, externalId = `${id}@example.edu`): Person => ({ '@id': `User/${id}`, '@type': 'User', displayName, externalId }) as Person;
const grant = (id: string, user: string, role: GrantRecord['role'], branch?: string, extra: Partial<GrantRecord> = {}): GrantRecord =>
  ({ '@id': `Grant/${id}`, '@type': 'Grant', user, role, ...(branch ? { branch } : {}), status: 'Active', relayedUsers: [], ...extra }) as GrantRecord;
const refused = (status: number, code: string, details: Record<string, unknown> = {}) => new HubError(status, code, `the hub's own words for ${code}`, details);

const USERS = [person('ada', 'Ada'), person('sam', 'Sam'), person('bot', 'Lint bot', 'agent:lint/bot')];

describe('grants in force', () => {
  it('are the Active ones not past their expiry', () => {
    const now = Date.parse('2027-01-01T12:00:00Z');
    expect(inForce({ status: 'Active' }, now)).toBe(true);
    expect(inForce({ status: 'Revoked' }, now)).toBe(false);
    expect(inForce({ status: 'Active', expires: '2027-01-02T00:00:00Z' }, now)).toBe(true);
    expect(inForce({ status: 'Active', expires: '2027-01-01T00:00:00Z' }, now)).toBe(false);
  });
});

describe('by holder', () => {
  it('lists people before agents, each by name, their grants by role and then every branch first', () => {
    const held = byHolder(
      [grant('1', 'User/sam', 'Maintainer', 'unit-3'), grant('2', 'User/bot', 'Relay'), grant('3', 'User/sam', 'Maintainer'), grant('4', 'User/ada', 'Administrator'), grant('5', 'User/sam', 'Administrator')],
      USERS
    );
    expect(held.map((h) => h.name)).toEqual(['Ada', 'Sam', 'Lint bot']);
    expect(held[1].grants.map((g) => g['@id'])).toEqual(['Grant/5', 'Grant/3', 'Grant/1']);
    expect(held[2].agent).toBe(true);
  });

  it('shows a holder the registry does not list by their ID, so no grant is hidden', () => {
    expect(byHolder([grant('1', 'User/gone', 'Maintainer')], USERS)).toEqual([expect.objectContaining({ user: 'User/gone', name: 'User/gone' })]);
  });
});

describe('by branch', () => {
  it('puts every branch first, then main, then the rest, lists a branch with no grant, and marks one that is gone', () => {
    const on = byBranch([grant('1', 'User/sam', 'Maintainer', 'old-branch'), grant('2', 'User/ada', 'Administrator'), grant('3', 'User/sam', 'Owner', 'unit-3')], ['unit-4', 'main', 'unit-3']);
    expect(on.map((b) => b.branch)).toEqual([undefined, 'main', 'old-branch', 'unit-3', 'unit-4']);
    expect(on[0].grants.map((g) => g['@id'])).toEqual(['Grant/2']);
    expect(on.find((b) => b.branch === 'old-branch')?.gone).toBe(true);
    expect(on.find((b) => b.branch === 'unit-4')).toEqual({ branch: 'unit-4', grants: [], gone: false });
    expect(on[0].gone).toBe(false);
  });
});

describe('branches with no owner', () => {
  it('are those with no Owner in force, main never among them', () => {
    const grants = [grant('1', 'User/sam', 'Owner', 'unit-3'), grant('2', 'User/sam', 'Maintainer', 'unit-4')];
    expect(ownerlessBranches(['main', 'unit-4', 'unit-3', 'early'], grants)).toEqual(['early', 'unit-4']);
  });
});

describe('holders and branches the form offers', () => {
  it('offers persons only, for every role it grants', () => {
    expect(holdersFor(USERS).map((u) => u.displayName)).toEqual(['Ada', 'Sam']);
  });
  it('reads "Every branch" as no branch, and a branch by its name', () => {
    expect(EVERY_BRANCH).not.toBe('');
    expect(chosenBranch(EVERY_BRANCH)).toBeUndefined();
    expect(chosenBranch('')).toBeUndefined();
    expect(chosenBranch('unit-3')).toBe('unit-3');
  });
  it('asks a branch of an Owner, none of an Administrator, and either of a Maintainer', () => {
    expect([branchFor('Owner'), branchFor('Administrator'), branchFor('Maintainer')]).toEqual(['one', 'every', 'either']);
  });
});

describe('the records a change writes', () => {
  it('writes a grant with no @id, so the hub finds one held by its key, and an Administrator on every branch', () => {
    expect(grantRecord({ user: 'User/sam', role: 'Maintainer', branch: 'unit-3', reason: 'Leads unit 3' })).toEqual({
      '@type': 'Grant',
      user: 'User/sam',
      role: 'Maintainer',
      branch: 'unit-3',
      status: 'Active',
      rationale: 'Leads unit 3',
    });
    expect(grantRecord({ user: 'User/sam', role: 'Administrator', branch: 'unit-3', reason: 'r' })).not.toHaveProperty('branch');
    expect(grantRecord({ user: 'User/sam', role: 'Maintainer', reason: 'r' })).not.toHaveProperty('branch');
  });

  it('revokes a grant as read, a Relay grant keeping its people and expiry', () => {
    const relay = grant('r', 'User/bot', 'Relay', undefined, { relayedUsers: ['User/sam'], expires: '2027-06-01T00:00:00Z', rationale: 'Delivers the spring drafts' });
    expect(revokedGrant(relay, 'The drafts are in')).toEqual({ ...relay, status: 'Revoked', rationale: 'The drafts are in' });
  });

  it('withdraws a requirement as read, its settings untouched', () => {
    const required = { '@id': 'CheckRequirement/x', '@type': 'CheckRequirement', check: 'lint/team', reporter: 'User/bot', level: 'Required', locked: false, params: { a: [1] }, status: 'Active' } as RequirementRecord;
    expect(withdrawnRequirement(required, 'Replaced')).toEqual({ ...required, status: 'Revoked', rationale: 'Replaced' });
  });

  it('closes branches with no owner with the one rule there is', () => {
    expect(rulesRecord('Every branch has an owner now')).toEqual({ '@type': 'InstanceRule', rule: 'BranchesNeedOwners', rationale: 'Every branch has an owner now' });
  });
});

describe('a new requirement', () => {
  const form: RequirementForm = { check: ' lint/team ', branch: '', fromPrefix: '', reporter: 'User/bot', level: 'Required', locked: false, params: '', reason: ' Lint before main ' };

  it('binds main when no branch is named, with {} for no settings', () => {
    expect(requirementRecord(form)).toEqual({
      record: { '@type': 'CheckRequirement', check: 'lint/team', reporter: 'User/bot', level: 'Required', locked: false, params: {}, status: 'Active', rationale: 'Lint before main' },
    });
    expect(requirementRecord({ ...form, branch: 'main' })).toEqual(requirementRecord(form));
  });

  it('names a branch and a source prefix when given, and takes any JSON value but null as settings', () => {
    const result = requirementRecord({ ...form, branch: 'unit-3', fromPrefix: 'coqui-', params: '["strict"]' });
    expect(result).toMatchObject({ record: { branch: 'unit-3', fromPrefix: 'coqui-', params: ['strict'] } });
    expect(requirementRecord({ ...form, params: '0' })).toMatchObject({ record: { params: 0 } });
  });

  it('says what is wrong with settings that are not JSON, or null', () => {
    expect(requirementRecord({ ...form, params: '{rules:' })).toEqual({ problem: expect.stringContaining('not JSON') });
    expect(requirementRecord({ ...form, params: 'null' })).toEqual({ problem: expect.stringContaining('but null') });
  });

  it('reads as the merges it binds', () => {
    expect(requirementWords({ level: 'Required', locked: false })).toBe('Required for merges into main');
    expect(requirementWords({ level: 'Advisory', branch: 'unit-3', fromPrefix: 'coqui-', locked: false })).toBe('Advisory for merges into unit-3 from branches starting coqui-');
    expect(requirementWords({ level: 'Required', branch: 'unit-3', locked: true })).toBe('Required for merges into every branch, locked');
  });
});

describe('the refusals, in words', () => {
  it('says an unlocked requirement is a maintainer’s, even for an administrator, naming the branch', () => {
    expect(accessRefusalWords(refused(403, 'forbidden', { permission: 'write_requirement', branch: 'main', locked: false }), 'require')).toBe(
      'Requiring a check of merges into main needs Maintainer of main or of every branch, even for an administrator. Give yourself that role first, or lock the requirement.'
    );
    expect(accessRefusalWords(refused(403, 'forbidden', { permission: 'write_requirement', branch: 'unit-3', locked: false }), 'require')).toContain('or its owner');
  });

  it('words a withdrawal refused on its own, with no advice to lock', () => {
    const words = accessRefusalWords(refused(403, 'forbidden', { permission: 'write_requirement', branch: 'unit-4', locked: false }), 'withdraw');
    expect(words).toBe('Withdrawing the check of merges into unit-4 needs Maintainer of unit-4 or of every branch, or its owner, even for an administrator. Give yourself that role first.');
    expect(words).not.toContain('lock');
  });

  it('says the role is gone for any other refusal of permission', () => {
    for (const details of [{ permission: 'grant' }, { permission: 'write_rule' }, { permission: 'write_requirement', locked: true }]) {
      expect(accessRefusalWords(refused(403, 'forbidden', details), 'grant')).toContain('you no longer hold the role');
    }
  });

  it('names the rule a write broke', () => {
    const broke = (code: string) => refused(422, 'invariant_violation', { violations: [{ code, index: 0, message: '…' }] });
    expect(accessRefusalWords(broke('grant_holder_kind'), 'grant')).toContain('An agent cannot hold that role');
    expect(accessRefusalWords(broke('reporter_not_agent'), 'require')).toContain('must be an agent');
    expect(accessRefusalWords(broke('unknown_reference'), 'require')).toContain('reporter is no longer registered');
    expect(accessRefusalWords(broke('unknown_reference'), 'grant')).toContain('person is no longer registered');
    expect(accessRefusalWords(broke('something_new'), 'grant')).toBe("The instance refused: the hub's own words for invariant_violation");
  });

  it('asks for a read again when the lists moved, and for nothing else', () => {
    for (const code of ['precondition_failed', 'document_moved']) {
      expect(accessRefusalWords(refused(code === 'precondition_failed' ? 412 : 409, code), 'revoke')).toContain('in the meantime');
    }
    expect(accessNeedsReread(refused(412, 'precondition_failed'))).toBe(true);
    expect(accessNeedsReread(refused(504, 'store_timeout'))).toBe(true);
    expect(accessNeedsReread(refused(403, 'forbidden'))).toBe(false);
    expect(accessNeedsReread(new Error('offline'))).toBe(false);
  });

  it('says an ended sign-in, and a hub that did not answer, plainly', () => {
    expect(accessRefusalWords(refused(401, 'invalid_token'), 'list')).toBe('Your sign-in has ended. Sign in again.');
    expect(accessRefusalWords(new TypeError('Failed to fetch'), 'list')).toBe('The instance did not answer. Try again in a moment.');
  });
});
