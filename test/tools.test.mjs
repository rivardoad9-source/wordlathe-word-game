import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOOLS, applyTool, toolResults } from '../game/src/tools.js';

test('FLIP reads the word backwards', () => {
  assert.equal(applyTool('stop', { kind: 'flip' }), 'pots');
});

test('SPIN moves the first letter to the end', () => {
  assert.equal(applyTool('ate', { kind: 'spin' }), 'tea');
});

test('CUT removes the letter at the chosen position', () => {
  assert.equal(applyTool('plane', { kind: 'cut' }, 0), 'lane');
  assert.equal(applyTool('plane', { kind: 'cut' }, 4), 'plan');
});

test('ADD inserts its own letter at the chosen gap', () => {
  assert.equal(applyTool('pot', { kind: 'add', letter: 's' }, 0), 'spot');
  assert.equal(applyTool('pot', { kind: 'add', letter: 's' }, 3), 'pots');
});

test('SWAP exchanges two neighbouring letters', () => {
  assert.equal(applyTool('form', { kind: 'swap' }, 1), 'from');
});

test('VOWEL turns the chosen vowel into the next vowel, a e i o u a', () => {
  assert.equal(applyTool('bat', { kind: 'vowel' }, 1), 'bet');
  assert.equal(applyTool('cub', { kind: 'vowel' }, 1), 'cab');
});

test('a tool given a position it cannot use returns null', () => {
  assert.equal(applyTool('bat', { kind: 'vowel' }, 0), null);
  assert.equal(applyTool('at', { kind: 'cut' }, 5), null);
  assert.equal(applyTool('a', { kind: 'cut' }, 0), null);
});

test('toolResults lists every distinct result with the position that makes it', () => {
  const results = toolResults('pot', { kind: 'add', letter: 's' });
  assert.deepEqual(results.map((r) => r.word), ['spot', 'psot', 'post', 'pots']);
  assert.equal(results[2].at, 2);
});

test('every tool has a name, a one-line rule and says whether it needs a position', () => {
  for (const kind of ['flip', 'spin', 'cut', 'add', 'swap', 'vowel']) {
    const t = TOOLS[kind];
    assert.ok(t.name && t.rule, kind);
    assert.equal(typeof t.picks, 'string');
  }
});

test('STAMP prints its letter over the chosen letter', () => {
  assert.equal(applyTool('cat', { kind: 'stamp', letter: 'h' }, 0), 'hat');
  assert.equal(applyTool('cat', { kind: 'stamp', letter: 'r' }, 2), 'car');
});

test('SHUNT moves the last letter to the front', () => {
  assert.equal(applyTool('tea', { kind: 'shunt' }), 'ate');
  assert.equal(applyTool('a', { kind: 'shunt' }), null);
});

test('there are eight tools, each in its own file with a name and a rule', () => {
  assert.deepEqual(Object.keys(TOOLS).sort(), ['add', 'cut', 'flip', 'shunt', 'spin', 'stamp', 'swap', 'vowel']);
  for (const t of Object.values(TOOLS)) assert.ok(t.name && t.rule && typeof t.apply === 'function');
});

test('STAMP card label carries its letter, as STAMP H', async () => {
  const { cardLabel } = await import('../game/src/tools.js');
  assert.equal(cardLabel({ kind: 'stamp', letter: 'h' }), 'STAMP H');
});
