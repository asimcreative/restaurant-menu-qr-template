import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { normalizeText, tokenize, matchesQuery, matchesFilters, isFiltering, filterItems, groupByCategory } from '../assets/js/lib/search.js';

const menu = JSON.parse(readFileSync(new URL('../data/menu.json', import.meta.url), 'utf8'));
const ids = (items) => items.map((item) => item.id);
const search = (query, extra = {}) => ids(filterItems(menu.items, { query, ...extra }, menu.categories));

test('normalizeText removes case, accents and Urdu vowel marks', () => {
  assert.equal(normalizeText('  Crème BRÛLÉE '), 'creme brulee');
  assert.equal(normalizeText('کَباب'), 'کباب');
  assert.equal(normalizeText('Seekh-Kabab!'), 'seekh kabab');
  assert.equal(normalizeText(null), '');
});

test('normalizeText unifies Arabic and Urdu letter forms and digits', () => {
  assert.equal(normalizeText('كباب'), normalizeText('کباب'));
  assert.equal(normalizeText('چاي'), normalizeText('چای'));
  assert.equal(normalizeText('حلوه'), normalizeText('حلوہ'));
  assert.equal(normalizeText('۱۲'), '12');
  assert.equal(normalizeText('١٢'), '12');
});

test('tokenize splits a query into words', () => {
  assert.deepEqual(tokenize('Chicken  karahi'), ['chicken', 'karahi']);
  assert.deepEqual(tokenize('   '), []);
});

test('search finds dishes by English name', () => {
  assert.deepEqual(search('tikka'), ['chicken-tikka', 'paneer-tikka']);
  assert.deepEqual(search('KARAHI pepper'), ['mutton-karahi', 'white-karahi']);
});

test('search finds dishes by Urdu name, even with Arabic letters typed', () => {
  assert.deepEqual(search('مٹن کڑاہی'), ['mutton-karahi']);
  assert.deepEqual(search('وائٹ'), ['white-karahi']);
  assert.deepEqual(search('بریانی'), ['chicken-biryani']);
  assert.ok(search('كباب').includes('seekh-kabab'), 'Arabic kaf matches Urdu keheh');
});

test('search finds dishes by Roman Urdu keywords and category', () => {
  assert.ok(search('murgh').includes('chicken-karahi'));
  assert.deepEqual(search('biriyani'), ['chicken-biryani']);
  assert.deepEqual(search('chai'), ['doodh-patti']);
  assert.ok(search('drinks').includes('lassi'));
});

test('search with no match returns nothing', () => {
  assert.deepEqual(search('pizza'), []);
});

test('filters for vegetarian, spicy and popular dishes', () => {
  const veg = filterItems(menu.items, { veg: true });
  assert.ok(veg.length > 0 && veg.every((item) => item.veg));
  const spicy = filterItems(menu.items, { spicy: true });
  assert.ok(spicy.length > 0 && spicy.every((item) => item.spicy >= 2));
  assert.deepEqual(search('', { veg: true, spicy: true }), []);
  assert.deepEqual(search('naan', { popular: true }), ['garlic-naan']);
});

test('matchesQuery and matchesFilters accept an empty query and no filters', () => {
  assert.equal(matchesQuery(menu.items[0], ''), true);
  assert.equal(matchesFilters(menu.items[0]), true);
  assert.equal(matchesFilters({ spicy: 1 }, { spicy: true }), false);
});

test('isFiltering is true only when something is active', () => {
  assert.equal(isFiltering({}), false);
  assert.equal(isFiltering({ query: '  ' }), false);
  assert.equal(isFiltering({ query: 'naan' }), true);
  assert.equal(isFiltering({ veg: true }), true);
});

test('groupByCategory keeps menu order and drops empty categories', () => {
  const groups = groupByCategory(menu.categories, filterItems(menu.items, { query: 'naan' }));
  assert.deepEqual(groups.map((g) => g.category.id), ['breads']);
  const all = groupByCategory(menu.categories, menu.items);
  assert.deepEqual(all.map((g) => g.category.id), menu.categories.map((c) => c.id));
});
