import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LANGS, STRINGS, normalizeLang, dirOf, interpolate, t, tn, groupDigits, formatPrice, localized, pricesNote } from '../assets/js/lib/i18n.js';

test('every language has exactly the same keys as English', () => {
  const english = Object.keys(STRINGS.en).sort();
  for (const lang of Object.keys(LANGS)) {
    assert.deepEqual(Object.keys(STRINGS[lang]).sort(), english, lang);
    for (const [key, value] of Object.entries(STRINGS[lang])) {
      assert.ok(value.trim().length > 0, `${lang}.${key} is empty`);
    }
  }
});

test('placeholders match between languages', () => {
  const names = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const [key, value] of Object.entries(STRINGS.en)) {
    assert.deepEqual(names(STRINGS.ur[key]), names(value), key);
  }
});

test('normalizeLang accepts regional codes and falls back to English', () => {
  assert.equal(normalizeLang('ur'), 'ur');
  assert.equal(normalizeLang('UR-pk'), 'ur');
  assert.equal(normalizeLang('ur_PK'), 'ur');
  assert.equal(normalizeLang('en-GB'), 'en');
  assert.equal(normalizeLang('fr'), 'en');
  assert.equal(normalizeLang(''), 'en');
  assert.equal(normalizeLang(null), 'en');
  assert.equal(normalizeLang('constructor'), 'en');
});

test('Urdu is right to left and English left to right', () => {
  assert.equal(dirOf('ur'), 'rtl');
  assert.equal(dirOf('en'), 'ltr');
  assert.equal(dirOf('xx'), 'ltr');
});

test('interpolate fills known placeholders and keeps unknown ones', () => {
  assert.equal(interpolate('Table {table}', { table: 7 }), 'Table 7');
  assert.equal(interpolate('{a} and {b}', { a: 1 }), '1 and {b}');
  assert.equal(interpolate('{a}', { a: 0 }), '0');
});

test('t falls back to English and then to the key', () => {
  assert.equal(t('ur', 'tableBadge', { table: 5 }), 'ٹیبل 5');
  assert.equal(t('en', 'tableBadge', { table: 5 }), 'Table 5');
  assert.equal(t('de', 'close'), 'Close');
  assert.equal(t('en', 'no-such-key'), 'no-such-key');
});

test('tn picks the singular form for one', () => {
  assert.equal(tn('en', 'items', 1), '1 item');
  assert.equal(tn('en', 'items', 3), '3 items');
  assert.equal(tn('en', 'items', 0), '0 items');
  assert.equal(tn('ur', 'results', 1), '1 ڈش');
  assert.equal(tn('ur', 'results', 12), '12 ڈشز');
});

test('groupDigits groups thousands and rounds to whole rupees', () => {
  assert.equal(groupDigits(0), '0');
  assert.equal(groupDigits(60), '60');
  assert.equal(groupDigits(1250), '1,250');
  assert.equal(groupDigits(125000), '125,000');
  assert.equal(groupDigits(1499.6), '1,500');
  assert.equal(groupDigits(-2500), '-2,500');
  assert.equal(groupDigits('abc'), '0');
});

test('formatPrice writes rupees in each language', () => {
  assert.equal(formatPrice(1250, 'en'), 'Rs 1,250');
  assert.equal(formatPrice(1250, 'ur'), '1,250 روپے');
});

test('localized reads the Urdu field with an English fallback', () => {
  const item = { name: 'Chicken Tikka', nameUr: 'چکن تکہ', description: 'Grilled' };
  assert.equal(localized(item, 'name', 'ur'), 'چکن تکہ');
  assert.equal(localized(item, 'name', 'en'), 'Chicken Tikka');
  assert.equal(localized(item, 'description', 'ur'), 'Grilled');
  assert.equal(localized(null, 'name', 'en'), '');
});

test('pricesNote only says tax is included when no tax line is added', () => {
  assert.equal(pricesNote('en', 0), 'Prices are in Pakistani rupees and include tax.');
  assert.equal(pricesNote('en', undefined), pricesNote('en', 0));
  assert.equal(pricesNote('en', 16), 'Prices are in Pakistani rupees. 16% tax is added to the order.');
  assert.ok(pricesNote('ur', 16).includes('16٪'));
});
