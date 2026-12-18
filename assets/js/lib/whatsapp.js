// Builds the WhatsApp order message and the wa.me link that opens it.
// Pure module: give it a priced cart (see priceCart in cart.js) and the guest details.

import { t, formatPrice, localized } from './i18n.js';

export const MAX_NAME = 60;
export const MAX_NOTES = 300;

// Accepts Pakistani numbers in the usual shapes and returns the digits wa.me wants:
// "0300 0000000", "+92 300 0000000", "0092-300-0000000", "+92 0300 0000000" -> "923000000000".
// Numbers from other countries are kept as given (digits only). Returns '' if unusable.
export function normalizeWhatsAppNumber(input) {
  let digits = String(input ?? '').replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  // "+92 0300 0000000": the trunk 0 is not dialled after the country code.
  if (/^9203\d{9}$/.test(digits)) digits = `92${digits.slice(3)}`;
  if (/^03\d{9}$/.test(digits)) digits = `92${digits.slice(1)}`;
  if (/^3\d{9}$/.test(digits)) digits = `92${digits}`;
  return digits.length >= 8 && digits.length <= 15 ? digits : '';
}

// Collapses whitespace and cuts long input so the message stays readable.
export function cleanText(value, max) {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

export function orderLine(line, lang) {
  const name = localized(line.item, 'name', lang);
  const option = line.optionData ? ` (${localized(line.optionData, 'name', lang)})` : '';
  return `${line.qty} x ${name}${option}: ${formatPrice(line.total, lang)}`;
}

// Returns the message as plain text with one line per dish.
export function buildOrderMessage(priced, { restaurant = {}, lang = 'en', table = '', name = '', notes = '' } = {}) {
  const out = [t(lang, 'msgGreeting', { restaurant: localized(restaurant, 'name', lang) }), ''];
  for (const line of priced.lines) out.push(orderLine(line, lang));
  out.push('');
  if (priced.tax > 0) {
    out.push(t(lang, 'msgSubtotal', { amount: formatPrice(priced.subtotal, lang) }));
    out.push(t(lang, 'msgTax', { rate: priced.taxPercent, amount: formatPrice(priced.tax, lang) }));
  }
  out.push(t(lang, 'msgTotal', { amount: formatPrice(priced.total, lang) }));
  out.push(table ? t(lang, 'msgTable', { table }) : t(lang, 'msgTakeaway'));
  const guest = cleanText(name, MAX_NAME);
  if (guest) out.push(t(lang, 'msgName', { name: guest }));
  const note = cleanText(notes, MAX_NOTES);
  if (note) out.push(t(lang, 'msgNotes', { notes: note }));
  return out.join('\n');
}

// https://wa.me/<number>?text=<message>. Without a number WhatsApp asks the
// guest to pick a chat, which is still better than a broken link.
export function whatsappUrl(number, message) {
  const digits = normalizeWhatsAppNumber(number);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
