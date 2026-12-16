import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BaseError,
  convert,
  formatInBase,
  groupDigits,
  parseInBase,
} from '../src/baseconv.ts';

test('parses decimal and hexadecimal values', () => {
  assert.equal(parseInBase('255', 10), 255n);
  assert.equal(parseInBase('ff', 16), 255n);
  assert.equal(parseInBase('1010', 2), 10n);
});

test('accepts signs and separators', () => {
  assert.equal(parseInBase('-1 0000', 2), -16n);
  assert.equal(parseInBase('+dead_beef', 16), 3735928559n);
});

test('formats values in requested bases', () => {
  assert.equal(formatInBase(255n, 16), 'ff');
  assert.equal(formatInBase(255n, 2), '11111111');
  assert.equal(formatInBase(255n, 36), '73');
  assert.equal(formatInBase(-255n, 16), '-ff');
});

test('formats zero and uppercase', () => {
  assert.equal(formatInBase(0n, 2), '0');
  assert.equal(formatInBase(255n, 16, true), 'FF');
});

test('groups digits from the right', () => {
  assert.equal(groupDigits('11111111', 4), '1111 1111');
  assert.equal(groupDigits('deadbeef', 4), 'dead beef');
  assert.equal(groupDigits('-11111111', 4, ':'), '-1111:1111');
  assert.equal(groupDigits('101', 4), '101');
  assert.equal(groupDigits('101', 0), '101');
});

test('convert combines parsing, formatting, and grouping', () => {
  assert.equal(convert('255', 10, 16), 'ff');
  assert.equal(convert('255', 10, 2, { group: 4 }), '1111 1111');
  assert.equal(convert('3735928559', 10, 16, { group: 4 }), 'dead beef');
  assert.equal(convert('255', 10, 16, { upper: true }), 'FF');
});

test('handles base 36 and custom separators', () => {
  assert.equal(convert('zz', 36, 10), '1295');
  assert.equal(convert('255', 10, 16, { group: 2, separator: ':' }), 'ff');
  assert.equal(convert('65535', 10, 16, { group: 2, separator: ':' }), 'ff:ff');
});

test('rejects invalid bases and digits', () => {
  assert.throws(() => parseInBase('2', 2), BaseError);
  assert.throws(() => parseInBase('', 10), BaseError);
  assert.throws(() => parseInBase('-', 10), BaseError);
  assert.throws(() => formatInBase(10n, 1), BaseError);
  assert.throws(() => formatInBase(10n, 37), BaseError);
});
