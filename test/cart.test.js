import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_QTY, emptyCart, lineKey, clampQty, unitPrice, startingPrice, addToCart, setQuantity,
  removeLine, itemCount, computeTax, priceCart, sanitizeCart, parseTable, isUnknownTable,
} from '../assets/js/lib/cart.js';

const menu = {
  items: [
    { id: 'naan', name: 'Naan', price: 60 },
    {
      id: 'karahi',
      name: 'Chicken Karahi',
      options: [
        { id: 'half', name: 'Half', price: 1450 },
        { id: 'full', name: 'Full', price: 2700 },
      ],
    },
  ],
};

test('lineKey separates options of the same dish', () => {
  assert.equal(lineKey('naan'), 'naan');
  assert.equal(lineKey('karahi', 'half'), 'karahi:half');
});

test('clampQty keeps quantities between 0 and the maximum', () => {
  assert.equal(clampQty(3), 3);
  assert.equal(clampQty(2.9), 2);
  assert.equal(clampQty(-4), 0);
  assert.equal(clampQty('7'), 7);
  assert.equal(clampQty('x'), 0);
  assert.equal(clampQty(500), MAX_QTY);
});

test('unitPrice reads the option price or the item price', () => {
  assert.equal(unitPrice(menu.items[0]), 60);
  assert.equal(unitPrice(menu.items[1], 'full'), 2700);
  assert.equal(unitPrice(menu.items[1], 'quarter'), null);
  assert.equal(unitPrice(menu.items[1]), null);
  assert.equal(unitPrice(undefined), null);
});

test('startingPrice is the cheapest option', () => {
  assert.equal(startingPrice(menu.items[1]), 1450);
  assert.equal(startingPrice(menu.items[0]), 60);
});

test('addToCart merges the same dish and option', () => {
  let cart = emptyCart();
  cart = addToCart(cart, { id: 'naan', qty: 2 });
  cart = addToCart(cart, { id: 'karahi', option: 'half' });
  cart = addToCart(cart, { id: 'naan', qty: 3 });
  cart = addToCart(cart, { id: 'karahi', option: 'full' });
  assert.deepEqual(cart.lines, [
    { id: 'naan', option: null, qty: 5 },
    { id: 'karahi', option: 'half', qty: 1 },
    { id: 'karahi', option: 'full', qty: 1 },
  ]);
  assert.equal(itemCount(cart), 7);
});

test('addToCart does not change the original cart and ignores zero', () => {
  const cart = emptyCart();
  const next = addToCart(cart, { id: 'naan' });
  assert.equal(cart.lines.length, 0);
  assert.equal(next.lines.length, 1);
  assert.equal(addToCart(next, { id: 'naan', qty: 0 }), next);
  assert.equal(addToCart(next, { id: '', qty: 1 }), next);
});

test('addToCart caps a line at the maximum quantity', () => {
  let cart = addToCart(emptyCart(), { id: 'naan', qty: 15 });
  cart = addToCart(cart, { id: 'naan', qty: 15 });
  assert.equal(cart.lines[0].qty, MAX_QTY);
});

test('setQuantity updates a line and removes it at zero', () => {
  let cart = addToCart(emptyCart(), { id: 'karahi', option: 'half' });
  cart = setQuantity(cart, 'karahi:half', 4);
  assert.equal(cart.lines[0].qty, 4);
  cart = setQuantity(cart, 'karahi:half', 0);
  assert.equal(cart.lines.length, 0);
});

test('removeLine removes only the matching line', () => {
  let cart = addToCart(emptyCart(), { id: 'karahi', option: 'half' });
  cart = addToCart(cart, { id: 'karahi', option: 'full' });
  cart = removeLine(cart, 'karahi:half');
  assert.deepEqual(cart.lines, [{ id: 'karahi', option: 'full', qty: 1 }]);
});

test('computeTax rounds to whole rupees', () => {
  assert.equal(computeTax(1000, 0), 0);
  assert.equal(computeTax(1000, 16), 160);
  assert.equal(computeTax(1450, 13), 189);
  assert.equal(computeTax(1000, -5), 0);
  assert.equal(computeTax(1000, undefined), 0);
});

test('priceCart totals lines from menu prices', () => {
  let cart = addToCart(emptyCart(), { id: 'naan', qty: 4 });
  cart = addToCart(cart, { id: 'karahi', option: 'full' });
  const priced = priceCart(cart, menu);
  assert.equal(priced.lines.length, 2);
  assert.equal(priced.lines[0].total, 240);
  assert.equal(priced.lines[1].unitPrice, 2700);
  assert.equal(priced.lines[1].optionData.name, 'Full');
  assert.equal(priced.subtotal, 2940);
  assert.equal(priced.tax, 0);
  assert.equal(priced.total, 2940);
  assert.equal(priced.count, 5);
});

test('priceCart adds tax when a rate is set', () => {
  const cart = addToCart(emptyCart(), { id: 'karahi', option: 'half', qty: 2 });
  const priced = priceCart(cart, menu, { taxPercent: 16 });
  assert.equal(priced.subtotal, 2900);
  assert.equal(priced.tax, 464);
  assert.equal(priced.total, 3364);
});

test('priceCart skips dishes that left the menu', () => {
  const cart = { lines: [{ id: 'gone', option: null, qty: 2 }, { id: 'naan', option: null, qty: 1 }] };
  const priced = priceCart(cart, menu);
  assert.deepEqual(priced.lines.map((l) => l.id), ['naan']);
  assert.equal(priced.total, 60);
});

test('sanitizeCart cleans stored data', () => {
  const stored = {
    lines: [
      { id: 'naan', qty: 3, price: 1 },
      { id: 'naan', qty: 2 },
      { id: 'karahi', option: 'quarter', qty: 1 },
      { id: 'karahi', option: 'full', qty: 99 },
      { id: 'unknown', qty: 1 },
      { id: 42, qty: 1 },
      null,
    ],
  };
  assert.deepEqual(sanitizeCart(stored, menu).lines, [
    { id: 'naan', option: null, qty: 5 },
    { id: 'karahi', option: 'full', qty: MAX_QTY },
  ]);
  assert.deepEqual(sanitizeCart(null, menu), emptyCart());
  assert.deepEqual(sanitizeCart({ lines: 'nope' }, menu), emptyCart());
});

test('parseTable accepts table numbers in range, including Urdu digits', () => {
  assert.equal(parseTable('7', 24), '7');
  assert.equal(parseTable(' 07 ', 24), '7');
  assert.equal(parseTable('۱۲', 24), '12');
  assert.equal(parseTable('١٢', 24), '12', 'Arabic-Indic digits, as on an Arabic keyboard');
  assert.equal(isUnknownTable('٧', 24), false);
  assert.equal(parseTable('0', 24), '');
  assert.equal(parseTable('25', 24), '');
  assert.equal(parseTable('7a', 24), '');
  assert.equal(parseTable('', 24), '');
  assert.equal(parseTable(null), '');
  assert.equal(parseTable('-3'), '');
});

test('isUnknownTable flags typed numbers that are not a table, but not an empty field', () => {
  assert.equal(isUnknownTable('30', 24), true);
  assert.equal(isUnknownTable('0', 24), true);
  assert.equal(isUnknownTable('A4', 24), true);
  assert.equal(isUnknownTable('24', 24), false);
  assert.equal(isUnknownTable('۱۲', 24), false);
  assert.equal(isUnknownTable('  ', 24), false);
  assert.equal(isUnknownTable(undefined, 24), false);
});
