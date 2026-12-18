import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeWhatsAppNumber, cleanText, orderLine, buildOrderMessage, whatsappUrl, MAX_NOTES } from '../assets/js/lib/whatsapp.js';
import { emptyCart, addToCart, priceCart } from '../assets/js/lib/cart.js';

const restaurant = { name: 'Dera Karahi & Grill', nameUr: 'ڈیرہ کڑاہی اینڈ گرل' };
const menu = {
  items: [
    { id: 'naan', name: 'Tandoori Naan', nameUr: 'تندوری نان', price: 60 },
    {
      id: 'karahi',
      name: 'Chicken Karahi',
      nameUr: 'چکن کڑاہی',
      options: [{ id: 'half', name: 'Half', nameUr: 'آدھی', price: 1450 }],
    },
  ],
};

function priced(taxPercent = 0) {
  let cart = addToCart(emptyCart(), { id: 'karahi', option: 'half', qty: 2 });
  cart = addToCart(cart, { id: 'naan', qty: 4 });
  return priceCart(cart, menu, { taxPercent });
}

test('normalizeWhatsAppNumber handles Pakistani formats', () => {
  assert.equal(normalizeWhatsAppNumber('0300 0000000'), '923000000000');
  assert.equal(normalizeWhatsAppNumber('+92 300 0000000'), '923000000000');
  assert.equal(normalizeWhatsAppNumber('0092-300-0000000'), '923000000000');
  assert.equal(normalizeWhatsAppNumber('300-0000000'), '923000000000');
  assert.equal(normalizeWhatsAppNumber('923000000000'), '923000000000');
  assert.equal(normalizeWhatsAppNumber('+92 0300 0000000'), '923000000000');
  assert.equal(normalizeWhatsAppNumber('0092 0300 0000000'), '923000000000');
  assert.equal(normalizeWhatsAppNumber('+44 20 0000 0000'), '442000000000');
  assert.equal(normalizeWhatsAppNumber('12345'), '');
  assert.equal(normalizeWhatsAppNumber(undefined), '');
});

test('cleanText collapses spaces and trims long text', () => {
  assert.equal(cleanText('  less   spicy\n\nplease ', 50), 'less spicy please');
  const long = cleanText('a'.repeat(400), MAX_NOTES);
  assert.equal(long.length, MAX_NOTES);
  assert.ok(long.endsWith('…'));
});

test('orderLine shows quantity, name, option and line total', () => {
  const [karahi, naan] = priced().lines;
  assert.equal(orderLine(karahi, 'en'), '2 x Chicken Karahi (Half): Rs 2,900');
  assert.equal(orderLine(naan, 'en'), '4 x Tandoori Naan: Rs 240');
  assert.equal(orderLine(karahi, 'ur'), '2 x چکن کڑاہی (آدھی): 2,900 روپے');
});

test('buildOrderMessage writes a dine-in order in English', () => {
  const message = buildOrderMessage(priced(), { restaurant, lang: 'en', table: '7', name: ' Ali ', notes: 'Less spicy' });
  assert.equal(message, [
    'Hello Dera Karahi & Grill, here is my order:',
    '',
    '2 x Chicken Karahi (Half): Rs 2,900',
    '4 x Tandoori Naan: Rs 240',
    '',
    'Total: Rs 3,140',
    'Table: 7',
    'Name: Ali',
    'Notes: Less spicy',
  ].join('\n'));
});

test('buildOrderMessage writes a takeaway order in Urdu with tax', () => {
  const message = buildOrderMessage(priced(16), { restaurant, lang: 'ur' });
  assert.equal(message, [
    'السلام علیکم ڈیرہ کڑاہی اینڈ گرل، میرا آرڈر یہ ہے:',
    '',
    '2 x چکن کڑاہی (آدھی): 2,900 روپے',
    '4 x تندوری نان: 240 روپے',
    '',
    'ذیلی کل: 3,140 روپے',
    'ٹیکس (16٪): 502 روپے',
    'کل رقم: 3,642 روپے',
    'آرڈر کی قسم: ٹیک اوے',
  ].join('\n'));
});

test('whatsappUrl encodes the message for wa.me', () => {
  const url = whatsappUrl('0300 0000000', 'Hello & salaam\nTable: 7');
  assert.equal(url, 'https://wa.me/923000000000?text=Hello%20%26%20salaam%0ATable%3A%207');
  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get('text'), 'Hello & salaam\nTable: 7');
  assert.equal(whatsappUrl('', 'Hi'), 'https://wa.me/?text=Hi');
});

test('whatsappUrl keeps Urdu text intact after decoding', () => {
  const text = buildOrderMessage(priced(), { restaurant, lang: 'ur', table: '3' });
  const url = new URL(whatsappUrl('923000000000', text));
  assert.equal(url.searchParams.get('text'), text);
});
