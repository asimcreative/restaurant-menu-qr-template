// Works out which table cards to print from the form on qr-card.html.
// Pure module, tested in Node.

import { parseTable } from './cart.js';

export const MAX_CARDS = 60;

// tableRange('1', '8', 24) -> [1, 2, ... 8]. Swapped bounds are fixed,
// numbers are kept inside 1..maxTables and the list is capped at MAX_CARDS.
export function tableRange(from, to, maxTables = 999, limit = MAX_CARDS) {
  const first = Number(parseTable(from, maxTables)) || 1;
  const last = Number(parseTable(to, maxTables)) || first;
  const start = Math.min(first, last);
  const end = Math.min(Math.max(first, last), start + limit - 1);
  const tables = [];
  for (let n = start; n <= end; n++) tables.push(n);
  return tables;
}

