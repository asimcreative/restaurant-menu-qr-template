// Menu search and filters. Pure functions, tested in Node.
// Search matches English names, Urdu names, descriptions and keywords
// (Roman Urdu spellings like "murgh" or "biriyani" live in item.keywords).

export const SPICY_MIN = 2;

// Characters that look the same to a reader but have different code points.
// People type Arabic forms on some keyboards and Urdu forms on others.
const URDU_LETTERS = {
  'ي': 'ی', // Arabic yeh -> Farsi yeh
  'ى': 'ی', // alef maksura
  'ك': 'ک', // Arabic kaf -> keheh
  'ه': 'ہ', // Arabic heh -> heh goal
  'ة': 'ہ', // teh marbuta
  'ۀ': 'ہ',
};

// Lower-cases, removes Latin accents and Urdu vowel marks (zer, zabar, pesh,
// shadd), unifies look-alike letters and digits, and collapses spaces.
export function normalizeText(value) {
  return String(value ?? '')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[̀-ًͯ-ٰٟـ‌‍]/g, '')
    .replace(/[يىكهةۀ]/g, (ch) => URDU_LETTERS[ch])
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function tokenize(query) {
  const text = normalizeText(query);
  return text ? text.split(' ') : [];
}

// Everything a guest might type to find a dish, in one normalized string.
export function searchText(item, category) {
  return normalizeText([
    item.name,
    item.nameUr,
    item.description,
    item.descriptionUr,
    ...(item.keywords || []),
    ...(item.options || []).flatMap((o) => [o.name, o.nameUr]),
    category?.name,
    category?.nameUr,
  ].filter(Boolean).join(' '));
}

// True when every word of the query appears somewhere in the dish text.
export function matchesQuery(item, query, category) {
  const tokens = tokenize(query);
  if (tokens.length === 0) return true;
  const text = searchText(item, category);
  return tokens.every((token) => text.includes(token));
}

export function matchesFilters(item, { veg = false, spicy = false, popular = false } = {}) {
  if (veg && !item.veg) return false;
  if (spicy && !((item.spicy || 0) >= SPICY_MIN)) return false;
  if (popular && !item.popular) return false;
  return true;
}

export function isFiltering({ query = '', veg = false, spicy = false, popular = false } = {}) {
  return tokenize(query).length > 0 || veg || spicy || popular;
}

// Returns the dishes that match the search box and the filter chips, in menu order.
export function filterItems(items, filters = {}, categories = []) {
  const byId = new Map(categories.map((c) => [c.id, c]));
  return items.filter((item) => matchesFilters(item, filters) && matchesQuery(item, filters.query, byId.get(item.category)));
}

// Groups dishes under their categories in menu order and drops empty categories.
export function groupByCategory(categories, items) {
  return categories
    .map((category) => ({ category, items: items.filter((item) => item.category === category.id) }))
    .filter((group) => group.items.length > 0);
}
