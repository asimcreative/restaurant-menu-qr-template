// English and Urdu interface strings plus small language helpers.
// Pure module: no DOM access, so it runs in the browser and in Node tests.
// To add a language, add a block to STRINGS with the same keys and list it in LANGS.

export const LANGS = {
  en: { name: 'English', dir: 'ltr' },
  ur: { name: 'اردو', dir: 'rtl' },
};

export const DEFAULT_LANG = 'en';

export const STRINGS = {
  en: {
    skip: 'Skip to menu',
    switchLang: 'اردو',
    switchLangLabel: 'Show the menu in Urdu',
    themeDark: 'Switch to dark theme',
    themeLight: 'Switch to light theme',
    tableBadge: 'Table {table}',
    searchLabel: 'Search the menu',
    searchPlaceholder: 'Search dishes, e.g. karahi',
    clearSearch: 'Clear search',
    categories: 'Menu categories',
    filters: 'Filters',
    filterVeg: 'Vegetarian',
    filterSpicy: 'Spicy',
    filterPopular: 'Popular',
    tagVeg: 'Veg',
    tagSpicy: 'Spicy',
    tagPopular: 'Popular',
    tagMild: 'Mild',
    inOrder: 'In your order:',
    spiceLevel: 'Spice level {level} of 3',
    results: '{count} dishes',
    resultsOne: '1 dish',
    noResults: 'No dishes match your search.',
    resetFilters: 'Show all dishes',
    loading: 'Loading the menu…',
    from: 'from {price}',
    add: 'Add',
    chooseOption: 'Choose an option',
    quantity: 'Quantity',
    decrease: 'Decrease quantity',
    increase: 'Increase quantity',
    addToOrder: 'Add {qty} for {price}',
    close: 'Close',
    viewOrder: 'View order',
    items: '{count} items',
    itemsOne: '1 item',
    yourOrder: 'Your order',
    emptyCart: 'Your order is empty. Add dishes from the menu.',
    remove: 'Remove {name}',
    quantityOf: 'Quantity of {name}',
    subtotal: 'Subtotal',
    tax: 'Tax ({rate}%)',
    total: 'Total',
    nameLabel: 'Your name (optional)',
    tableLabel: 'Table number',
    tableHint: 'Leave empty for takeaway.',
    tableUnknown: 'Enter a table number from 1 to {max}, or leave it empty for takeaway.',
    notesLabel: 'Notes for the kitchen (optional)',
    notesPlaceholder: 'e.g. less spicy, no onion',
    sendWhatsApp: 'Send order on WhatsApp',
    previewMessage: 'Preview the message',
    clearOrder: 'Clear order',
    orderCleared: 'Your order was cleared.',
    added: '{name} added to your order',
    orderNote: 'Your order opens in WhatsApp as a message. Send it and a waiter will confirm.',
    pricesNote: 'Prices are in Pakistani rupees and include tax.',
    pricesNoteTax: 'Prices are in Pakistani rupees. {rate}% tax is added to the order.',
    infoHeading: 'Visit us',
    hours: 'Hours',
    address: 'Address',
    call: 'Call',
    printCards: 'Print table QR cards',
    source: 'Source on GitHub',
    currency: 'Rs {amount}',
    msgGreeting: 'Hello {restaurant}, here is my order:',
    msgTable: 'Table: {table}',
    msgTakeaway: 'Order type: Takeaway',
    msgName: 'Name: {name}',
    msgNotes: 'Notes: {notes}',
    msgSubtotal: 'Subtotal: {amount}',
    msgTax: 'Tax ({rate}%): {amount}',
    msgTotal: 'Total: {amount}',
    scanToSee: 'Scan to see the menu',
    orderOnWhatsApp: 'Order from your phone on WhatsApp',
  },
  ur: {
    skip: 'مینو پر جائیں',
    switchLang: 'English',
    switchLangLabel: 'مینو انگریزی میں دیکھیں',
    themeDark: 'ڈارک تھیم پر جائیں',
    themeLight: 'لائٹ تھیم پر جائیں',
    tableBadge: 'ٹیبل {table}',
    searchLabel: 'مینو میں تلاش کریں',
    searchPlaceholder: 'کھانا تلاش کریں، جیسے کڑاہی',
    clearSearch: 'تلاش صاف کریں',
    categories: 'مینو کی اقسام',
    filters: 'فلٹر',
    filterVeg: 'سبزی والے',
    filterSpicy: 'تیز مرچ',
    filterPopular: 'مقبول',
    tagVeg: 'سبزی',
    tagSpicy: 'تیز',
    tagPopular: 'مقبول',
    tagMild: 'ہلکی مرچ',
    inOrder: 'آپ کے آرڈر میں:',
    spiceLevel: 'مرچ: 3 میں سے {level}',
    results: '{count} ڈشز',
    resultsOne: '1 ڈش',
    noResults: 'آپ کی تلاش سے کوئی ڈش نہیں ملی۔',
    resetFilters: 'تمام ڈشز دکھائیں',
    loading: 'مینو لوڈ ہو رہا ہے…',
    from: '{price} سے شروع',
    add: 'شامل کریں',
    chooseOption: 'ایک انتخاب کریں',
    quantity: 'تعداد',
    decrease: 'تعداد کم کریں',
    increase: 'تعداد بڑھائیں',
    addToOrder: '{qty} شامل کریں، {price}',
    close: 'بند کریں',
    viewOrder: 'آرڈر دیکھیں',
    items: '{count} آئٹمز',
    itemsOne: '1 آئٹم',
    yourOrder: 'آپ کا آرڈر',
    emptyCart: 'آپ کا آرڈر خالی ہے۔ مینو سے ڈشز شامل کریں۔',
    remove: '{name} ہٹائیں',
    quantityOf: '{name} کی تعداد',
    subtotal: 'ذیلی کل',
    tax: 'ٹیکس ({rate}٪)',
    total: 'کل رقم',
    nameLabel: 'آپ کا نام (اختیاری)',
    tableLabel: 'ٹیبل نمبر',
    tableHint: 'ٹیک اوے کے لیے خالی چھوڑ دیں۔',
    tableUnknown: '1 سے {max} تک ٹیبل نمبر لکھیں، یا ٹیک اوے کے لیے خالی چھوڑ دیں۔',
    notesLabel: 'کچن کے لیے ہدایات (اختیاری)',
    notesPlaceholder: 'مثلاً کم مرچ، پیاز کے بغیر',
    sendWhatsApp: 'واٹس ایپ پر آرڈر بھیجیں',
    previewMessage: 'پیغام دیکھیں',
    clearOrder: 'آرڈر صاف کریں',
    orderCleared: 'آپ کا آرڈر صاف کر دیا گیا۔',
    added: '{name} آپ کے آرڈر میں شامل ہو گیا',
    orderNote: 'آپ کا آرڈر واٹس ایپ پیغام کی صورت میں کھلے گا۔ اسے بھیج دیں، ویٹر تصدیق کرے گا۔',
    pricesNote: 'قیمتیں پاکستانی روپے میں ہیں اور ٹیکس شامل ہے۔',
    pricesNoteTax: 'قیمتیں پاکستانی روپے میں ہیں۔ آرڈر پر {rate}٪ ٹیکس الگ لگے گا۔',
    infoHeading: 'ہم سے ملیں',
    hours: 'اوقات',
    address: 'پتہ',
    call: 'کال کریں',
    printCards: 'ٹیبل کیو آر کارڈ پرنٹ کریں',
    source: 'گٹ ہب پر سورس کوڈ',
    currency: '{amount} روپے',
    msgGreeting: 'السلام علیکم {restaurant}، میرا آرڈر یہ ہے:',
    msgTable: 'ٹیبل: {table}',
    msgTakeaway: 'آرڈر کی قسم: ٹیک اوے',
    msgName: 'نام: {name}',
    msgNotes: 'ہدایات: {notes}',
    msgSubtotal: 'ذیلی کل: {amount}',
    msgTax: 'ٹیکس ({rate}٪): {amount}',
    msgTotal: 'کل رقم: {amount}',
    scanToSee: 'مینو دیکھنے کے لیے اسکین کریں',
    orderOnWhatsApp: 'اپنے فون سے واٹس ایپ پر آرڈر کریں',
  },
};

// Accepts "ur", "UR", "ur-PK" and so on. Anything unknown becomes the default.
export function normalizeLang(value) {
  const code = String(value || '').trim().toLowerCase().split(/[-_]/)[0];
  return Object.hasOwn(LANGS, code) ? code : DEFAULT_LANG;
}

export function dirOf(lang) {
  return LANGS[normalizeLang(lang)].dir;
}

// Replaces {name} placeholders. Unknown placeholders are left as they are.
export function interpolate(template, vars = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) => (Object.hasOwn(vars, key) ? String(vars[key]) : match));
}

// Looks up a string in the chosen language, then English, then returns the key.
export function t(lang, key, vars) {
  const table = STRINGS[normalizeLang(lang)];
  const template = table[key] ?? STRINGS[DEFAULT_LANG][key] ?? key;
  return interpolate(template, vars);
}

// Picks the singular key ("itemsOne") when count is 1, otherwise the plural key.
export function tn(lang, key, count, vars = {}) {
  const singular = `${key}One`;
  const useSingular = count === 1 && (STRINGS[normalizeLang(lang)][singular] || STRINGS[DEFAULT_LANG][singular]);
  return t(lang, useSingular ? singular : key, { count, ...vars });
}

// 1250 -> "1,250". Whole rupees only: menus do not show paisa.
export function groupDigits(amount) {
  const value = Math.round(Number(amount) || 0);
  const sign = value < 0 ? '-' : '';
  return sign + String(Math.abs(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// "Rs 1,250" in English and "1,250 روپے" in Urdu.
export function formatPrice(amount, lang) {
  return t(lang, 'currency', { amount: groupDigits(amount) });
}

// The note under the menu. Menu prices include tax unless a tax line is added
// to the order (taxPercent in data/menu.json).
export function pricesNote(lang, taxPercent) {
  const rate = Number(taxPercent) || 0;
  return rate > 0 ? t(lang, 'pricesNoteTax', { rate }) : t(lang, 'pricesNote');
}

// Reads a translated field from menu data: localized(item, 'name', 'ur') returns
// item.nameUr when it exists and falls back to item.name.
export function localized(record, field, lang) {
  if (!record) return '';
  if (normalizeLang(lang) === 'ur' && record[`${field}Ur`]) return record[`${field}Ur`];
  return record[field] ?? '';
}
