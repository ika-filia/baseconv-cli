import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCli, run } from '../src/cli.ts';

function capture(argv: string[]): { code: number; out: string; err: string } {
  let out = '';
  let err = '';
  const code = run(argv, (text) => { out += text; }, (text) => { err += text; });
  return { code, out, err };
}

test('parses the documented invocation', () => {
  const parsed = parseCli(['255', '--from', '10', '--to', '16']);
  assert.equal(parsed.help, false);
  if (!parsed.help) {
    assert.equal(parsed.input, '255');
    assert.equal(parsed.options.from, 10);
    assert.equal(parsed.options.to, 16);
    assert.equal(parsed.options.group, 4);
  }
});

test('runs a conversion and writes one line', () => {
  const result = capture(['255', '--from', '10', '--to', '16']);
  assert.equal(result.code, 0);
  assert.equal(result.out, 'ff\n');
  assert.equal(result.err, '');
});

test('groups long output', () => {
  const result = capture(['3735928559', '--from', '10', '--to', '16', '--group', '4']);
  assert.equal(result.code, 0);
  assert.equal(result.out, 'dead beef\n');
});

test('honours no-group and uppercase flags', () => {
  const result = capture(['255', '-f', '10', '-t', '2', '--no-group', '--upper']);
  assert.equal(result.code, 0);
  assert.equal(result.out, '11111111\n');
});

test('returns help without an input number', () => {
  const result = capture(['--help']);
  assert.equal(result.code, 0);
  assert.match(result.out, /usage: baseconv/);
  assert.equal(result.err, '');
});

test('reports bad flags with exit code two', () => {
  const result = capture(['255', '--from', '1']);
  assert.equal(result.code, 2);
  assert.match(result.err, /baseconv: from must be from 2 to 36/);
  assert.equal(result.out, '');
});
