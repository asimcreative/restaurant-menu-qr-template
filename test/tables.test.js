import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tableRange, MAX_CARDS } from '../assets/js/lib/tables.js';

test('tableRange lists every table between the bounds', () => {
  assert.deepEqual(tableRange('1', '4', 24), [1, 2, 3, 4]);
  assert.deepEqual(tableRange('7', '7', 24), [7]);
});

test('tableRange fixes swapped and missing bounds', () => {
  assert.deepEqual(tableRange('5', '3', 24), [3, 4, 5]);
  assert.deepEqual(tableRange('6', '', 24), [6]);
  assert.deepEqual(tableRange('', '', 24), [1]);
  assert.deepEqual(tableRange('abc', '2', 24), [1, 2]);
});

test('tableRange ignores numbers above the table count', () => {
  assert.deepEqual(tableRange('23', '99', 24), [23]);
});

test('tableRange is capped so a typo cannot print hundreds of cards', () => {
  const tables = tableRange('1', '500', 999);
  assert.equal(tables.length, MAX_CARDS);
  assert.equal(tables.at(-1), MAX_CARDS);
  assert.deepEqual(tableRange('1', '10', 999, 3), [1, 2, 3]);
});

