// Printable table QR cards. Reads the restaurant name and table count from
// data/menu.json and makes one bilingual card per table.
// qr-card.html?table=7 shows only the card for table 7.

import { loadMenu } from './data.js';
import { initThemeToggle } from './theme.js';
import { t } from './lib/i18n.js';
import { tableRange } from './lib/tables.js';

const $ = (selector) => document.querySelector(selector);
const form = $('#card-controls');
const fromInput = $('#table-from');
const toInput = $('#table-to');
const cards = $('#cards');
const count = $('#card-count');

initThemeToggle($('#theme-toggle'));

const escapeMap = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (ch) => escapeMap[ch]);

// "https://example.com/menu/" -> "example.com/menu", short enough to print.
export function displayUrl(url) {
  return String(url || '').replace(/^https?:\/\//, '').replace(/\/$/, '');
}

function cardHtml(table, restaurant) {
  const name = escapeHtml(restaurant.name);
  return `<article class="table-card" aria-label="${escapeHtml(`Card for table ${table}`)}">
    <div class="card-brand">
      <img src="assets/img/logo.svg" alt="" width="44" height="44">
      <div>
        <p class="card-name">${name}</p>
        <p class="card-name-ur" lang="ur" dir="rtl">${escapeHtml(restaurant.nameUr)}</p>
      </div>
    </div>
    <p class="card-table"><span>${escapeHtml(t('en', 'tableLabel').split(' ')[0])}</span> <strong>${table}</strong> <span lang="ur" dir="rtl">${escapeHtml(t('ur', 'tableLabel').split(' ')[0])}</span></p>
    <img class="card-qr" src="assets/img/menu-qr.svg" alt="QR code that opens the menu" width="328" height="328">
    <p class="card-scan">${escapeHtml(t('en', 'scanToSee'))}</p>
    <p class="card-scan-ur" lang="ur" dir="rtl">${escapeHtml(t('ur', 'scanToSee'))}</p>
    <p class="card-order">${escapeHtml(t('en', 'orderOnWhatsApp'))}</p>
    <p class="card-url">${escapeHtml(displayUrl(restaurant.menuUrl))}</p>
  </article>`;
}

function render(restaurant) {
  const tables = tableRange(fromInput.value, toInput.value, restaurant.tables);
  fromInput.value = String(tables[0]);
  toInput.value = String(tables.at(-1));
  cards.innerHTML = tables.map((table) => cardHtml(table, restaurant)).join('');
  const pages = Math.ceil(tables.length / 4);
  count.textContent = `${tables.length} ${tables.length === 1 ? 'card' : 'cards'} on ${pages} A4 ${pages === 1 ? 'page' : 'pages'}.`;
}

$('#print-cards').addEventListener('click', () => window.print());

async function start() {
  let menu;
  try {
    menu = await loadMenu();
  } catch (error) {
    count.textContent = error.message;
    return;
  }
  const { restaurant } = menu;
  for (const node of document.querySelectorAll('[data-field]')) node.textContent = restaurant[node.dataset.field] || node.textContent;
  for (const input of [fromInput, toInput]) input.max = String(restaurant.tables);
  const single = new URLSearchParams(location.search).get('table');
  if (single) {
    fromInput.value = single;
    toInput.value = single;
  }
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    render(restaurant);
  });
  render(restaurant);
}

start();
