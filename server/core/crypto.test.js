import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  hashPassword,
  verifyPassword,
  signToken,
  verifyToken,
  encryptSecret,
  decryptSecret,
  timingSafeEqualHex,
} from './crypto.js';

test('hashPassword / verifyPassword 往返', async () => {
  const hash = await hashPassword('secret-password');
  assert.match(hash, /^[0-9a-f]{32}:[0-9a-f]{64}$/);
  assert.equal(await verifyPassword('secret-password', hash), true);
  assert.equal(await verifyPassword('wrong', hash), false);
});

test('signToken / verifyToken 往返与过期', async () => {
  const hash = await hashPassword('secret-password');
  const future = Date.now() + 60_000;
  const past = Date.now() - 60_000;
  const token = await signToken(hash, future, 'abc');
  assert.equal(await verifyToken(hash, token), true);
  assert.equal(await verifyToken(hash, 'tampered'), false);

  const expired = await signToken(hash, past, 'abc');
  assert.equal(await verifyToken(hash, expired), false);
});

test('encryptSecret / decryptSecret 往返', async () => {
  const payload = await encryptSecret('hello@example.com', 'master-key');
  assert.match(payload, /^[A-Za-z0-9+/=]+:[A-Za-z0-9+/=]+$/);
  assert.equal(await decryptSecret(payload, 'master-key'), 'hello@example.com');
  await assert.rejects(() => decryptSecret(payload, 'wrong-key'));
});

test('timingSafeEqualHex', () => {
  assert.equal(timingSafeEqualHex('abcd', 'abcd'), true);
  assert.equal(timingSafeEqualHex('abcd', 'abce'), false);
});
