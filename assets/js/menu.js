// Menu page: renders dishes from data/menu.json, search, filter chips,
// category tabs with scroll-spy, the dish dialog, the order (cart) sheet that
// sends the order on WhatsApp, the English / Urdu switch and the theme switch.

import { loadMenu, showLoadError } from './data.js';
import { initThemeToggle } from './theme.js';
import { t, tn, formatPrice, localized, dirOf, normalizeLang, pricesNote } from './lib/i18n.js';
import { filterItems, groupByCategory, isFiltering } from './lib/search.js';
import {
  emptyCart, addToCart, setQuantity, removeLine, priceCart, sanitizeCart, parseTable, isUnknownTable,
  startingPrice, hasOptions, unitPrice, clampQty, itemCount, lineKey, MAX_QTY,
} from './lib/cart.js';
import { buildOrderMessage, whatsappUrl, normalizeWhatsAppNumber } from './lib/whatsapp.js';

const ICONS = 'assets/img/icons.svg';
const FOOD = 'assets/img/food.svg';
const STORE = { lang: 'dera-lang', cart: 'dera-cart', details: 'dera-order-details' };

const root = document.documentElement;
const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

const el = {
  tools: $('#menu-tools'),
  sections: $('#menu-sections'),
  tabs: $('#category-tabs'),
  status: $('#results-status'),
  empty: $('#empty-state'),
  search: $('#search'),
  searchClear: $('#search-clear'),
  chips: $$('.chip[data-filter]'),
  themeToggle: $('#theme-toggle'),
  langToggle: $('#lang-toggle'),
  tableBadge: $('#table-badge'),
  itemDialog: $('#item-dialog'),
  itemForm: $('#item-form'),
  itemQty: $('#item-qty'),
  itemSubmit: $('#item-submit'),
  optionsBox: $('#item-options'),
  optionList: $('#item-option-list'),
  cartDialog: $('#cart-dialog'),
  cartLines: $('#cart-lines'),
  orderBar: $('#order-bar'),
  sendOrder: $('#send-order'),
  preview: $('#message-preview'),
  table: $('#order-table'),
  tableHint: $('#order-table-hint'),
  name: $('#order-name'),
  notes: $('#order-notes'),
  toast: $('#toast'),
};

const state = {
  menu: null,
  lang: 'en',
  filters: { query: '', veg: false, spicy: false, popular: false },
  activeCategory: null,
  cart: emptyCart(),
  details: { table: '', name: '', notes: '' },
  item: null,
};

// --- small helpers -------------------------------------------------------

export function storageGet(key, area = 'localStorage') {
  try {
    return window[area].getItem(key);
  } catch {
    return null;
  }
}

export function storageSet(key, value, area = 'localStorage') {
  try {
    if (value === null) window[area].removeItem(key);
    else window[area].setItem(key, value);
  } catch {
    // Storage blocked or full: the page still works, it just will not remember.
  }
}

const escapeMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => escapeMap[ch]);

function icon(name, className = 'icon') {
  return `<svg class="${className}" aria-hidden="true" focusable="false"><use href="${ICONS}#i-${name}"></use></svg>`;
}

function art(item) {
  return `<svg class="art" aria-hidden="true" focusable="false"><use href="${FOOD}#f-${escapeHtml(item.art || 'plate')}"></use></svg>`;
}

const otherLang = () => (state.lang === 'ur' ? 'en' : 'ur');

// --- theme ---------------------------------------------------------------

const updateThemeButton = initThemeToggle(el.themeToggle, (dark) => t(state.lang, dark ? 'themeLight' : 'themeDark'));

// --- static text and restaurant details ----------------------------------

function translatePage() {
  const { lang, menu } = state;
  root.lang = lang;
  root.dir = dirOf(lang);
  for (const node of $$('[data-i18n]')) node.textContent = t(lang, node.dataset.i18n);
  for (const node of $$('[data-i18n-placeholder]')) node.placeholder = t(lang, node.dataset.i18nPlaceholder);
  for (const node of $$('[data-i18n-label]')) node.setAttribute('aria-label', t(lang, node.dataset.i18nLabel));
  // The switch is written in the language it switches to.
  el.langToggle.lang = otherLang();
  el.langToggle.dir = dirOf(otherLang());
  if (menu) {
    for (const node of $$('[data-field]')) node.textContent = localized(menu.restaurant, node.dataset.field, lang);
    $('.prices-note').textContent = pricesNote(lang, menu.restaurant.taxPercent);
  }
  updateThemeButton();
  root.classList.remove('lang-pending');
}

// --- dish cards ----------------------------------------------------------

function tagItems(item) {
  const { lang } = state;
  const tags = [];
  if (item.veg) tags.push(`<li class="tag tag-veg">${icon('leaf')}${escapeHtml(t(lang, 'tagVeg'))}</li>`);
  if (item.spicy > 0) {
    const label = t(lang, item.spicy >= 2 ? 'tagSpicy' : 'tagMild');
    tags.push(`<li class="tag tag-spicy" title="${escapeHtml(t(lang, 'spiceLevel', { level: item.spicy }))}">${icon('chili').repeat(item.spicy)}<span aria-hidden="true">${escapeHtml(label)}</span><span class="visually-hidden">${escapeHtml(t(lang, 'spiceLevel', { level: item.spicy }))}</span></li>`);
  }
  if (item.popular) tags.push(`<li class="tag tag-popular">${icon('star')}${escapeHtml(t(lang, 'tagPopular'))}</li>`);
  return tags.join('');
}

function tagsHtml(item) {
  const tags = tagItems(item);
  return tags ? `<ul class="tags">${tags}</ul>` : '';
}

function priceLabel(item) {
  const price = formatPrice(startingPrice(item), state.lang);
  return hasOptions(item) && new Set(item.options.map((o) => o.price)).size > 1 ? t(state.lang, 'from', { price }) : price;
}

function itemHtml(item) {
  const { lang } = state;
  const other = otherLang();
  return `<li><article class="item-card">
    <div class="item-art">${art(item)}</div>
    <div class="item-body">
      <h3 class="item-name"><button type="button" class="item-open" data-id="${escapeHtml(item.id)}" aria-haspopup="dialog">${escapeHtml(localized(item, 'name', lang))}</button></h3>
      <p class="item-alt" lang="${other}" dir="${dirOf(other)}">${escapeHtml(localized(item, 'name', other))}</p>
      <p class="item-desc">${escapeHtml(localized(item, 'description', lang))}</p>
      <div class="item-foot"><span class="price">${escapeHtml(priceLabel(item))}</span>${tagsHtml(item)}</div>
    </div>
    <span class="item-add" aria-hidden="true">${icon('plus')}</span>
    <span class="in-cart" data-in-cart="${escapeHtml(item.id)}" hidden></span>
  </article></li>`;
}

function sectionHtml({ category, items }) {
  const id = `cat-${escapeHtml(category.id)}`;
  return `<section class="menu-section cat-${escapeHtml(category.id)}" id="${id}" aria-labelledby="${id}-title">
    <h2 id="${id}-title">${escapeHtml(localized(category, 'name', state.lang))} <span class="section-count">${items.length}</span></h2>
    <ul class="item-list">${items.map(itemHtml).join('')}</ul>
  </section>`;
}

function renderMenu() {
  const { menu, filters, lang } = state;
  const items = filterItems(menu.items, filters, menu.categories);
  const groups = groupByCategory(menu.categories, items);
  el.sections.innerHTML = groups.map(sectionHtml).join('');
  el.tabs.innerHTML = groups.map(({ category }) => `<li><a href="#cat-${escapeHtml(category.id)}" data-category="${escapeHtml(category.id)}">${escapeHtml(localized(category, 'name', lang))}</a></li>`).join('');
  el.empty.hidden = groups.length > 0;
  el.status.textContent = isFiltering(filters) ? tn(lang, 'results', items.length) : '';
  const ids = groups.map((g) => g.category.id);
  setActiveCategory(ids.includes(state.activeCategory) ? state.activeCategory : ids[0]);
  observeSections();
  document.dispatchEvent(new CustomEvent('menu:rendered'));
}

// --- search and filters --------------------------------------------------

el.search.addEventListener('input', () => {
  state.filters.query = el.search.value;
  el.searchClear.hidden = el.search.value === '';
  renderMenu();
});

el.search.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') el.search.blur();
});

el.searchClear.addEventListener('click', () => {
  el.search.value = '';
  state.filters.query = '';
  el.searchClear.hidden = true;
  renderMenu();
  el.search.focus();
});

for (const chip of el.chips) {
  chip.addEventListener('click', () => {
    const key = chip.dataset.filter;
    state.filters[key] = !state.filters[key];
    chip.setAttribute('aria-pressed', String(state.filters[key]));
    renderMenu();
  });
}

$('#reset-filters').addEventListener('click', () => {
  state.filters = { query: '', veg: false, spicy: false, popular: false };
  el.search.value = '';
  el.searchClear.hidden = true;
  for (const chip of el.chips) chip.setAttribute('aria-pressed', 'false');
  renderMenu();
  el.search.focus();
});

// --- category tabs and scroll-spy ----------------------------------------

function setActiveCategory(id) {
  state.activeCategory = id || null;
  for (const link of $$('a', el.tabs)) {
    const active = link.dataset.category === id;
    if (active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
    if (active) {
      // Keep the active tab visible inside the horizontal strip without
      // scrolling the page (scrollIntoView would interrupt smooth scrolling).
      const strip = el.tabs.getBoundingClientRect();
      const tab = link.getBoundingClientRect();
      const offset = tab.left - strip.left - (strip.width - tab.width) / 2;
      if (Math.abs(offset) > 4) el.tabs.scrollBy({ left: offset, behavior: 'smooth' });
    }
  }
}

let observer = null;
let clickedAt = 0;
const visible = new Set();

function observeSections() {
  observer?.disconnect();
  visible.clear();
  if (!('IntersectionObserver' in window)) return;
  const top = el.tools.offsetHeight + 8;
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target.id);
      else visible.delete(entry.target.id);
    }
    // Ignore updates while a tab click is still scrolling the page.
    if (Date.now() - clickedAt < 900) return;
    const first = $$('.menu-section', el.sections).find((section) => visible.has(section.id));
    if (first) setActiveCategory(first.id.slice(4));
  }, { rootMargin: `-${top}px 0px -55% 0px` });
  for (const section of $$('.menu-section', el.sections)) observer.observe(section);
}

el.tabs.addEventListener('click', (event) => {
  const link = event.target.closest('a[data-category]');
  if (!link) return;
  clickedAt = Date.now();
  setActiveCategory(link.dataset.category);
});

// The sticky toolbar height decides where sections stop when a tab is used.
if ('ResizeObserver' in window) {
  new ResizeObserver(() => root.style.setProperty('--tools-height', `${el.tools.offsetHeight}px`)).observe(el.tools);
}

// --- toast ---------------------------------------------------------------

let toastTimer = 0;
function toast(message) {
  clearTimeout(toastTimer);
  el.toast.textContent = message;
  el.toast.classList.add('is-visible');
  toastTimer = setTimeout(() => {
    el.toast.classList.remove('is-visible');
    toastTimer = setTimeout(() => { el.toast.textContent = ''; }, 250);
  }, 2600);
}

// --- dialogs (shared) ----------------------------------------------------

let returnFocus = null;

function openDialog(dialog, trigger) {
  returnFocus = trigger || document.activeElement;
  dialog.showModal();
}

for (const dialog of [el.itemDialog, el.cartDialog]) {
  // A click on the dimmed backdrop lands on the <dialog> itself.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (returnFocus?.isConnected) returnFocus.focus();
    returnFocus = null;
  });
  for (const button of $$('[data-close]', dialog)) button.addEventListener('click', () => dialog.close());
}

// --- dish dialog ---------------------------------------------------------

const findItem = (id) => state.menu.items.find((item) => item.id === id);
const selectedOption = () => $('input[name="option"]:checked', el.optionList)?.value || null;

function fillItemDialog() {
  const { item, lang } = state;
  const other = otherLang();
  const checked = selectedOption();
  $('#item-title').textContent = localized(item, 'name', lang);
  const alt = $('#item-alt');
  alt.textContent = localized(item, 'name', other);
  alt.lang = other;
  alt.dir = dirOf(other);
  $('#item-desc').textContent = localized(item, 'description', lang);
  $('#item-tags').innerHTML = tagItems(item);
  const artBox = $('#item-art');
  artBox.className = `item-art dialog-art cat-${item.category}`;
  artBox.innerHTML = art(item);
  el.optionsBox.hidden = !hasOptions(item);
  el.optionList.innerHTML = hasOptions(item)
    ? item.options.map((option, index) => {
      const isChecked = checked ? option.id === checked : index === 0;
      return `<label class="option"><input type="radio" name="option" value="${escapeHtml(option.id)}"${isChecked ? ' checked' : ''}><span class="option-name">${escapeHtml(localized(option, 'name', lang))}</span><span class="price">${escapeHtml(formatPrice(option.price, lang))}</span></label>`;
    }).join('')
    : '';
  updateItemTotal();
}

function updateItemTotal() {
  const qty = Math.max(1, clampQty(el.itemQty.value));
  const price = unitPrice(state.item, selectedOption()) * qty;
  el.itemSubmit.textContent = t(state.lang, 'addToOrder', { qty, price: formatPrice(price, state.lang) });
  $('[data-step="-1"]', el.itemForm).disabled = qty <= 1;
  $('[data-step="1"]', el.itemForm).disabled = qty >= MAX_QTY;
}

function openItem(id, trigger) {
  state.item = findItem(id);
  if (!state.item) return;
  el.itemQty.value = '1';
  el.optionList.innerHTML = '';
  fillItemDialog();
  openDialog(el.itemDialog, trigger);
}

el.sections.addEventListener('click', (event) => {
  const button = event.target.closest('.item-open');
  if (button) openItem(button.dataset.id, button);
});

el.optionList.addEventListener('change', updateItemTotal);
el.itemQty.addEventListener('input', updateItemTotal);
el.itemQty.addEventListener('change', () => {
  el.itemQty.value = String(Math.max(1, clampQty(el.itemQty.value)));
  updateItemTotal();
});

for (const button of $$('[data-step]', el.itemForm)) {
  button.addEventListener('click', () => {
    const next = Math.max(1, clampQty(Number(el.itemQty.value) + Number(button.dataset.step)));
    el.itemQty.value = String(next);
    updateItemTotal();
    if (button.disabled) el.itemQty.focus();
  });
}

el.itemForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const { item } = state;
  const qty = Math.max(1, clampQty(el.itemQty.value));
  state.cart = addToCart(state.cart, { id: item.id, option: hasOptions(item) ? selectedOption() : null, qty });
  saveCart();
  renderCart();
  el.itemDialog.close();
  toast(t(state.lang, 'added', { name: localized(item, 'name', state.lang) }));
});

// --- order (cart) --------------------------------------------------------

function saveCart() {
  storageSet(STORE.cart, state.cart.lines.length ? JSON.stringify(state.cart) : null);
}

function saveDetails() {
  storageSet(STORE.details, JSON.stringify(state.details), 'sessionStorage');
}

function restoreOrder() {
  try {
    state.cart = sanitizeCart(JSON.parse(storageGet(STORE.cart) || 'null'), state.menu);
  } catch {
    state.cart = emptyCart();
  }
  try {
    const saved = JSON.parse(storageGet(STORE.details, 'sessionStorage') || 'null');
    if (saved) state.details = { table: String(saved.table || ''), name: String(saved.name || ''), notes: String(saved.notes || '') };
  } catch {
    // Ignore broken saved details.
  }
  // A table QR code links to the menu with ?table=7. The URL wins over saved details.
  const fromUrl = parseTable(new URLSearchParams(location.search).get('table'), state.menu.restaurant.tables);
  if (fromUrl) state.details.table = fromUrl;
  el.table.value = state.details.table;
  el.name.value = state.details.name;
  el.notes.value = state.details.notes;
}

function cartLineHtml(line) {
  const { lang } = state;
  const name = localized(line.item, 'name', lang);
  const option = line.optionData ? `${localized(line.optionData, 'name', lang)}, ` : '';
  const key = escapeHtml(line.key);
  return `<li class="cart-line">
    <div>
      <p class="cart-line-name">${escapeHtml(name)}</p>
      <p class="cart-line-option">${escapeHtml(option + formatPrice(line.unitPrice, lang))}</p>
    </div>
    <p class="cart-line-total">${escapeHtml(formatPrice(line.total, lang))}</p>
    <div class="cart-line-actions">
      <div class="stepper" role="group" aria-label="${escapeHtml(t(lang, 'quantityOf', { name }))}">
        <button type="button" data-key="${key}" data-delta="-1" aria-label="${escapeHtml(t(lang, 'decrease'))}">${icon('minus')}</button>
        <span class="qty-value">${line.qty}</span>
        <button type="button" data-key="${key}" data-delta="1" aria-label="${escapeHtml(t(lang, 'increase'))}"${line.qty >= MAX_QTY ? ' disabled' : ''}>${icon('plus')}</button>
      </div>
      <button type="button" class="remove-line" data-remove="${key}">${icon('trash')}<span class="visually-hidden">${escapeHtml(t(lang, 'remove', { name }))}</span></button>
    </div>
  </li>`;
}

function orderMessage(priced) {
  const table = parseTable(state.details.table, state.menu.restaurant.tables);
  return buildOrderMessage(priced, { restaurant: state.menu.restaurant, lang: state.lang, table, name: state.details.name, notes: state.details.notes });
}

function updateMessage(priced = currentPrice()) {
  const empty = priced.lines.length === 0;
  const message = orderMessage(priced);
  el.preview.textContent = empty ? '' : message;
  if (empty) {
    el.sendOrder.removeAttribute('href');
    el.sendOrder.setAttribute('aria-disabled', 'true');
  } else {
    el.sendOrder.href = whatsappUrl(state.menu.restaurant.whatsapp, message);
    el.sendOrder.removeAttribute('aria-disabled');
  }
}

const currentPrice = () => priceCart(state.cart, state.menu, { taxPercent: state.menu.restaurant.taxPercent });

function renderCart() {
  const { lang } = state;
  const priced = currentPrice();
  const count = itemCount(state.cart);
  const empty = priced.lines.length === 0;

  el.orderBar.hidden = empty;
  document.body.classList.toggle('has-order', !empty);
  $('#order-bar-items').textContent = `(${tn(lang, 'items', priced.count)})`;
  $('#order-bar-total').textContent = formatPrice(priced.total, lang);

  el.cartLines.innerHTML = priced.lines.map(cartLineHtml).join('');
  $('#cart-empty').hidden = !empty;
  $('#cart-totals').hidden = empty;
  $('#order-form').hidden = empty;
  $('#clear-order').hidden = empty;
  $('#subtotal-row').hidden = priced.tax === 0;
  $('#tax-row').hidden = priced.tax === 0;
  $('#cart-subtotal').textContent = formatPrice(priced.subtotal, lang);
  $('#tax-label').textContent = t(lang, 'tax', { rate: priced.taxPercent });
  $('#cart-tax').textContent = formatPrice(priced.tax, lang);
  $('#cart-total').textContent = formatPrice(priced.total, lang);
  updateMessage(priced);

  // Small count badges on the dish cards.
  const perItem = new Map();
  for (const line of state.cart.lines) perItem.set(line.id, (perItem.get(line.id) || 0) + line.qty);
  for (const badge of $$('[data-in-cart]', el.sections)) {
    const qty = perItem.get(badge.dataset.inCart) || 0;
    badge.hidden = qty === 0;
    badge.innerHTML = qty ? `<span class="visually-hidden">${escapeHtml(t(lang, 'inOrder'))} </span>${qty}` : '';
  }
  return count;
}

document.addEventListener('menu:rendered', () => {
  if (state.menu) renderCart();
});

$('#open-cart').addEventListener('click', (event) => {
  renderCart();
  openDialog(el.cartDialog, event.currentTarget);
});

el.cartLines.addEventListener('click', (event) => {
  const step = event.target.closest('[data-delta]');
  const remove = event.target.closest('[data-remove]');
  if (!step && !remove) return;
  if (step) {
    const line = state.cart.lines.find((l) => lineKey(l.id, l.option) === step.dataset.key);
    state.cart = setQuantity(state.cart, step.dataset.key, (line?.qty || 0) + Number(step.dataset.delta));
  } else {
    state.cart = removeLine(state.cart, remove.dataset.remove);
  }
  saveCart();
  renderCart();
  // Re-rendering replaced the buttons, so put focus back where the guest was.
  const again = step && $(`[data-key="${CSS.escape(step.dataset.key)}"][data-delta="${step.dataset.delta}"]`, el.cartLines);
  if (again && !again.disabled) again.focus();
  else ($('[data-remove]', el.cartLines) || $('[data-close]', el.cartDialog)).focus();
});

$('#clear-order').addEventListener('click', () => {
  state.cart = emptyCart();
  saveCart();
  renderCart();
  $('[data-close]', el.cartDialog).focus();
  toast(t(state.lang, 'orderCleared'));
});

for (const [field, input] of [['table', el.table], ['name', el.name], ['notes', el.notes]]) {
  input.addEventListener('input', () => {
    state.details[field] = input.value;
    saveDetails();
    if (field === 'table') {
      updateTableBadge();
      // Do not complain while the guest is still typing, but clear a fixed error at once.
      if (!tableIsUnknown()) updateTableError();
    }
    updateMessage();
  });
}

const tableIsUnknown = () => isUnknownTable(state.details.table, state.menu.restaurant.tables);

function updateTableError() {
  const unknown = tableIsUnknown();
  if (unknown) el.table.setAttribute('aria-invalid', 'true');
  else el.table.removeAttribute('aria-invalid');
  el.tableHint.textContent = unknown ? t(state.lang, 'tableUnknown', { max: state.menu.restaurant.tables }) : t(state.lang, 'tableHint');
}

el.table.addEventListener('change', updateTableError);

// Without this, an order from "table 30" of 24 would be sent as takeaway.
el.sendOrder.addEventListener('click', (event) => {
  if (!tableIsUnknown()) return;
  event.preventDefault();
  updateTableError();
  el.table.focus();
});

function updateTableBadge() {
  const table = parseTable(state.details.table, state.menu.restaurant.tables);
  el.tableBadge.hidden = !table;
  el.tableBadge.textContent = table ? t(state.lang, 'tableBadge', { table }) : '';
}

// --- English / Urdu ------------------------------------------------------

// ?lang=ur in the URL (for example on an Urdu table card) wins over the saved choice.
function initialLang() {
  const fromUrl = new URLSearchParams(location.search).get('lang');
  return normalizeLang(fromUrl || storageGet(STORE.lang) || 'en');
}

function setLang(lang) {
  state.lang = normalizeLang(lang);
  storageSet(STORE.lang, state.lang);
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) {
    url.searchParams.set('lang', state.lang);
    history.replaceState(history.state, '', url);
  }
  translatePage();
  renderMenu();
  updateTableBadge();
  updateTableError();
  if (el.itemDialog.open && state.item) fillItemDialog();
}

el.langToggle.addEventListener('click', () => setLang(otherLang()));

// --- start ---------------------------------------------------------------

export async function start() {
  try {
    state.menu = await loadMenu();
  } catch (error) {
    root.classList.remove('lang-pending');
    showLoadError(error, el.sections);
    return null;
  }
  state.lang = initialLang();
  const phone = $('#phone-link');
  const phoneDigits = normalizeWhatsAppNumber(state.menu.restaurant.phone);
  if (phoneDigits) {
    phone.href = `tel:+${phoneDigits}`;
    phone.textContent = state.menu.restaurant.phone;
  }
  restoreOrder();
  updateTableBadge();
  translatePage();
  renderMenu();
  renderCart();
  return state;
}

start();
