/**
 * The People tab's own logic (./people.ts): who is ended, the order of the
 * list, roles in words, and the words for each refusal of the registry's
 * routes. No store and no hub: the refusals are built as the client builds
 * them from the hub's body, with the codes docs/api.md's "Users" lists.
 */
import { describe, expect, it } from 'vitest';
import { HubError } from '@armatureproject/client';
import type { RegistrationEnd } from '@armatureproject/types';
import { byKindAndName, endedUsers, endsSignIn, isAgent, needsReread, optional, refusalWords, roleName, type Person } from './people';

const person = (id: string, displayName: string, externalId = `${id}@example.edu`): Person => ({ '@id': `User/${id}`, '@type': 'User', displayName, externalId }) as Person;
const refused = (status: number, code: string, details: Record<string, unknown> = {}) => new HubError(status, code, `the hub's own words for ${code}`, details);

describe('who is ended', () => {
  it('is whoever an end in force names; an end taken back names no one', () => {
    const ends = [
      { '@type': 'RegistrationEnd', user: 'User/a', status: 'Active' },
      { '@type': 'RegistrationEnd', user: 'User/b', status: 'Revoked' },
    ] as RegistrationEnd[];
    expect([...endedUsers(ends)]).toEqual(['User/a']);
    expect(endedUsers([]).size).toBe(0);
  });
});

describe('the list', () => {
  it('puts people before agents, each by name, and keeps one order for equal names', () => {
    const list = byKindAndName([person('z', 'Drafter', 'agent:quiver/drafter'), person('b', 'Sam'), person('a', 'Sam'), person('c', 'Ada')]);
    expect(list.map((u) => u['@id'])).toEqual(['User/c', 'User/a', 'User/b', 'User/z']);
    expect(isAgent(list[3])).toBe(true);
  });

  it('names a role with its branch, and an administrator alone', () => {
    expect(roleName({ role: 'Administrator' })).toBe('Administrator');
    expect(roleName({ role: 'Maintainer' })).toBe('Maintainer of every branch');
    expect(roleName({ role: 'Owner', branch: 'unit-3' })).toBe('Owner of unit-3');
  });

  it('leaves an empty field out, as the routes take an absent one', () => {
    expect(optional('  ')).toBeUndefined();
    expect(optional(' Test U ')).toBe('Test U');
  });
});

describe('the words for a refusal', () => {
  it('names every branch holding a carried copy, in one or many', () => {
    expect(refusalWords(refused(409, 'user_carried', { id: 'User/a', branches: ['unit-3'] }), 'correct')).toMatch(/^Branch unit-3 holds a copy .* Merge or delete that branch first/);
    expect(refusalWords(refused(409, 'user_carried', { id: 'User/a', branches: ['unit-3', 'unit-4'] }), 'correct')).toMatch(/^Branches unit-3, unit-4 hold a copy .* those branches first/);
  });

  it('tells an ID taken at a registration from two records sharing one at a correction', () => {
    expect(refusalWords(refused(409, 'user_exists', { id: 'User/b' }), 'register')).toBe('Someone is already registered with that ID.');
    expect(refusalWords(refused(409, 'user_exists', { id: 'User/b' }), 'correct')).toMatch(/same ID, so neither can be corrected here/);
  });

  it('says what to do for each refusal of an end and a restore, and reads again where the state moved', () => {
    expect(refusalWords(refused(409, 'own_registration'), 'end')).toMatch(/Another administrator/);
    for (const code of ['grants_changed', 'grants_unconfirmed', 'registration_not_ended', 'document_moved']) {
      expect(needsReread(refused(409, code)), code).toBe(true);
      expect(refusalWords(refused(409, code), 'restore'), code).not.toMatch(/The instance refused/);
    }
    expect(needsReread(refused(412, 'precondition_failed'))).toBe(true);
    expect(needsReread(refused(409, 'user_carried'))).toBe(false);
  });

  it('ends the sign-in on 401 and on an ended registration of one’s own, and on nothing else', () => {
    expect(endsSignIn(refused(401, 'unauthorized'))).toBe(true);
    expect(endsSignIn(refused(403, 'registration_ended'))).toBe(true);
    expect(endsSignIn(refused(403, 'forbidden'))).toBe(false);
    expect(refusalWords(refused(401, 'unauthorized'), 'list')).toBe('Your sign-in has ended. Sign in again.');
  });

  it('shows an unknown refusal as the hub worded it, and a network failure as no answer', () => {
    expect(refusalWords(refused(400, 'something_new'), 'register')).toBe("The instance refused: the hub's own words for something_new");
    expect(refusalWords(new TypeError('fetch failed'), 'list')).toBe('The instance did not answer. Try again in a moment.');
  });
});
