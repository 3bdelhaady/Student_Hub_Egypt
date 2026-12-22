import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readPendingVerification,
  rememberPendingVerification,
} from '../src/modules/identity/pending-verification';
const values = new Map<string, string>();
const scope = globalThis as { sessionStorage?: Storage };
scope.sessionStorage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => void values.set(key, value),
  removeItem: (key: string) => void values.delete(key),
  clear: () => values.clear(),
  key: (index: number) => [...values.keys()][index] ?? null,
  get length() {
    return values.size;
  },
} as Storage;
test('the registered address is carried to the verification screen', () => {
  assert.equal(readPendingVerification(), null);
  rememberPendingVerification({ email: 'person@example.test', callbackURL: '/registration' });
  assert.deepEqual(readPendingVerification(), {
    email: 'person@example.test',
    callbackURL: '/registration',
  });
  rememberPendingVerification({ email: 'student@example.test', callbackURL: '/account' });
  assert.deepEqual(readPendingVerification(), {
    email: 'student@example.test',
    callbackURL: '/account',
  });
});
test('a stored value cannot steer the redirect off this site', () => {
  rememberPendingVerification({
    email: 'person@example.test',
    callbackURL: 'https://evil.example',
  });
  assert.equal(readPendingVerification()?.callbackURL, '/account');
  rememberPendingVerification({ email: 'person@example.test', callbackURL: '//evil.example' });
  assert.equal(readPendingVerification()?.callbackURL, '/account');
});
test('an unusable record or missing storage falls back to asking for the address', () => {
  scope.sessionStorage!.setItem('studenthub.pending-verification', 'not json');
  assert.equal(readPendingVerification(), null);
  scope.sessionStorage!.setItem('studenthub.pending-verification', JSON.stringify({ email: '' }));
  assert.equal(readPendingVerification(), null);
  delete scope.sessionStorage;
  assert.equal(readPendingVerification(), null);
  assert.doesNotThrow(() =>
    rememberPendingVerification({ email: 'person@example.test', callbackURL: '/account' }),
  );
});
