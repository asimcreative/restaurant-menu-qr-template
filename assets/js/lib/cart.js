// Order (cart) logic. Pure functions that return new objects, so the page can
// keep one state value and re-render. Prices are whole rupees (integers) and are
// always read from the menu, never from what was saved in the browser.

export const MAX_QTY = 20;

export function emptyCart() {
  return { lines: [] };
}

export function lineKey(id, option) {
  return option ? `${id}:${option}` : String(id);
}

export function clampQty(value) {
  const qty = Math.floor(Number(value));
  if (!Number.isFinite(qty) || qty < 0) return 0;
  return Math.min(qty, MAX_QTY);
}

// Builds a lookup once per render instead of searching the item list per line.
export function indexMenu(menu) {
  return new Map((menu?.items || []).map((item) => [item.id, item]));
}

export function hasOptions(item) {
  return Array.isArray(item?.options) && item.options.length > 0;
}

// Price of one unit. Items with options need a valid option id.
// Returns null when the item or option does not exist.
export function unitPrice(item, optionId) {
  if (!item) return null;
  if (hasOptions(item)) {
    const option = item.options.find((o) => o.id === optionId);
    return option ? option.price : null;
  }
  return Number.isInteger(item.price) ? item.price : null;
}

// Lowest price an item can be ordered at, for "from Rs 1,450" labels.
export function startingPrice(item) {
  if (hasOptions(item)) return Math.min(...item.options.map((o) => o.price));
  return item?.price ?? 0;
}

export function addToCart(cart, { id, option = null, qty = 1 }) {
  const amount = clampQty(qty);
  if (!id || amount === 0) return cart;
  const key = lineKey(id, option);
  const existing = cart.lines.find((line) => lineKey(line.id, line.option) === key);
  if (existing) {
    return {
      ...cart,
      lines: cart.lines.map((line) => (line === existing ? { ...line, qty: clampQty(line.qty + amount) } : line)),
    };
  }
  return { ...cart, lines: [...cart.lines, { id, option: option || null, qty: amount }] };
}

// Sets the quantity of one line. Zero or less removes it.
export function setQuantity(cart, key, qty) {
  const amount = clampQty(qty);
  if (amount === 0) return removeLine(cart, key);
  return { ...cart, lines: cart.lines.map((line) => (lineKey(line.id, line.option) === key ? { ...line, qty: amount } : line)) };
}

export function removeLine(cart, key) {
  return { ...cart, lines: cart.lines.filter((line) => lineKey(line.id, line.option) !== key) };
}

export function itemCount(cart) {
  return cart.lines.reduce((sum, line) => sum + line.qty, 0);
}

export function computeTax(subtotal, percent) {
  const rate = Number(percent) || 0;
  if (rate <= 0) return 0;
  return Math.round((subtotal * rate) / 100);
}

// Joins the cart with the menu: names, unit prices, line totals and the order total.
// Lines whose item or option no longer exists on the menu are skipped.
export function priceCart(cart, menu, { taxPercent = 0 } = {}) {
  const items = indexMenu(menu);
  const lines = [];
  for (const line of cart.lines) {
    const item = items.get(line.id);
    const price = unitPrice(item, line.option);
    if (price === null) continue;
    const option = hasOptions(item) ? item.options.find((o) => o.id === line.option) : null;
    lines.push({
      key: lineKey(line.id, line.option),
      id: line.id,
      option: line.option,
      qty: line.qty,
      item,
      optionData: option,
      unitPrice: price,
      total: price * line.qty,
    });
  }
  const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
  const tax = computeTax(subtotal, taxPercent);
  return { lines, subtotal, tax, taxPercent: Number(taxPercent) || 0, total: subtotal + tax, count: lines.reduce((sum, l) => sum + l.qty, 0) };
}

// Turns whatever was stored in localStorage into a valid cart for this menu.
// Unknown items, bad options and silly quantities are dropped or clamped.
export function sanitizeCart(raw, menu) {
  const items = indexMenu(menu);
  let cart = emptyCart();
  const lines = raw && Array.isArray(raw.lines) ? raw.lines : [];
  for (const line of lines) {
    if (!line || typeof line.id !== 'string') continue;
    const item = items.get(line.id);
    const option = hasOptions(item) ? line.option : null;
    if (unitPrice(item, option) === null) continue;
    cart = addToCart(cart, { id: line.id, option, qty: line.qty });
  }
  return cart;
}

// Table numbers come from the QR code URL (?table=7) or the order form.
// Returns the number as a string, or '' when it is missing or out of range.
export function parseTable(value, maxTables = 999) {
  const text = String(value ?? '')
    .trim()
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  if (!/^\d{1,3}$/.test(text)) return '';
  const number = Number(text);
  if (number < 1 || number > maxTables) return '';
  return String(number);
}

// True when the guest typed something that is not one of the restaurant's tables.
// Empty is fine: it means takeaway.
export function isUnknownTable(value, maxTables) {
  return String(value ?? '').trim() !== '' && parseTable(value, maxTables) === '';
}
