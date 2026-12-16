// Menu page: renders dishes from data/menu.json, search, filter chips,
// category tabs with scroll-spy, and the theme switch.

import { loadMenu, showLoadError } from './data.js';
import { t, tn, formatPrice, localized, dirOf } from './lib/i18n.js';
import { filterItems, groupByCategory, isFiltering } from './lib/search.js';
import { startingPrice, hasOptions } from './lib/cart.js';

const ICONS = 'assets/img/icons.svg';
const FOOD = 'assets/img/food.svg';
const STORE = { theme: 'dera-theme' };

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
};

const state = {
  menu: null,
  lang: 'en',
  filters: { query: '', veg: false, spicy: false, popular: false },
  activeCategory: null,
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

function updateThemeButton() {
  const dark = root.dataset.theme === 'dark';
  el.themeToggle.setAttribute('aria-label', t(state.lang, dark ? 'themeLight' : 'themeDark'));
  $('.icon-moon', el.themeToggle).toggleAttribute('hidden', dark);
  $('.icon-sun', el.themeToggle).toggleAttribute('hidden', !dark);
}

el.themeToggle.addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.theme = next;
  storageSet(STORE.theme, next);
  updateThemeButton();
});

// --- static text and restaurant details ----------------------------------

function translatePage() {
  const { lang, menu } = state;
  root.lang = lang;
  root.dir = dirOf(lang);
  for (const node of $$('[data-i18n]')) node.textContent = t(lang, node.dataset.i18n);
  for (const node of $$('[data-i18n-placeholder]')) node.placeholder = t(lang, node.dataset.i18nPlaceholder);
  for (const node of $$('[data-i18n-label]')) node.setAttribute('aria-label', t(lang, node.dataset.i18nLabel));
  if (menu) {
    for (const node of $$('[data-field]')) node.textContent = localized(menu.restaurant, node.dataset.field, lang);
  }
  updateThemeButton();
  root.classList.remove('lang-pending');
}

// --- dish cards ----------------------------------------------------------

function tagsHtml(item) {
  const { lang } = state;
  const tags = [];
  if (item.veg) tags.push(`<li class="tag tag-veg">${icon('leaf')}${escapeHtml(t(lang, 'tagVeg'))}</li>`);
  if (item.spicy > 0) {
    const label = t(lang, item.spicy >= 2 ? 'tagSpicy' : 'tagMild');
    tags.push(`<li class="tag tag-spicy" title="${escapeHtml(t(lang, 'spiceLevel', { level: item.spicy }))}">${icon('chili').repeat(item.spicy)}<span aria-hidden="true">${escapeHtml(label)}</span><span class="visually-hidden">${escapeHtml(t(lang, 'spiceLevel', { level: item.spicy }))}</span></li>`);
  }
  if (item.popular) tags.push(`<li class="tag tag-popular">${icon('star')}${escapeHtml(t(lang, 'tagPopular'))}</li>`);
  return tags.length ? `<ul class="tags">${tags.join('')}</ul>` : '';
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

// --- start ---------------------------------------------------------------

export async function start() {
  try {
    state.menu = await loadMenu();
  } catch (error) {
    root.classList.remove('lang-pending');
    showLoadError(error, el.sections);
    return null;
  }
  translatePage();
  renderMenu();
  return state;
}

start();
