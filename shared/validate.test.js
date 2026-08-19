import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  isNonEmptyString,
  isValidEmail,
  isValidPassword,
  normalizeLang,
  normalizeTheme,
  validateNote,
  validateProfile,
} from './validate.js';

test('isNonEmptyString', () => {
  assert.equal(isNonEmptyString('hi'), true);
  assert.equal(isNonEmptyString('  '), false);
  assert.equal(isNonEmptyString(''), false);
  assert.equal(isNonEmptyString(null), false);
});

test('isValidEmail', () => {
  assert.equal(isValidEmail('a@b.com'), true);
  assert.equal(isValidEmail('a@b'), false);
  assert.equal(isValidEmail('not-an-email'), false);
});

test('isValidPassword 至少 8 位', () => {
  assert.equal(isValidPassword('12345678'), true);
  assert.equal(isValidPassword('1234567'), false);
});

test('normalizeLang / normalizeTheme', () => {
  assert.equal(normalizeLang('zh-CN'), 'zh-CN');
  assert.equal(normalizeLang('fr'), null);
  assert.equal(normalizeTheme('dark'), 'dark');
  assert.equal(normalizeTheme('sepia'), null);
});

test('validateNote', () => {
  assert.equal(validateNote({ title: 'x', content: '' }).ok, true);
  assert.equal(validateNote({ title: '', content: '' }).ok, false);
  assert.equal(validateNote({ title: 'x', content: 123 }).errors.content, 'required');
});

test('validateProfile', () => {
  assert.equal(validateProfile({ name: 'Nova', email: '' }).ok, true);
  assert.equal(validateProfile({ name: '', email: '' }).ok, false);
  assert.equal(validateProfile({ name: 'Nova', email: 'bad' }).errors.email, 'invalid');
});
