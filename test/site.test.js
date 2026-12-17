// Checks across the whole site: links and assets resolve, nothing is loaded
// from another origin, every page has the basics, controls are labelled, the
// interface strings exist, the QR code is in place and the menu data is
// consistent. Runs offline with Node's test runner.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { STRINGS } from '../assets/js/lib/i18n.js';
import { normalizeWhatsAppNumber } from '../assets/js/lib/whatsapp.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (file) => readFileSync(join(root, file), 'utf8');

function walk(dir, out = []) {
  for (const name of readdirSync(join(root, dir))) {
    if (['node_modules', '.git'].includes(name)) continue;
    const path = join(dir, name);
    if (statSync(join(root, path)).isDirectory()) walk(path, out);
    else out.push(path.replace(/\\/g, '/'));
  }
  return out;
}

const files = walk('.').map((f) => f.replace(/^\.\//, ''));
const htmlFiles = files.filter((f) => f.endsWith('.html'));
const cssFiles = files.filter((f) => f.endsWith('.css'));
const jsFiles = files.filter((f) => f.startsWith('assets/js/') && f.endsWith('.js'));
const sprites = {
  'assets/img/icons.svg': new Set([...read('assets/img/icons.svg').matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1])),
  'assets/img/food.svg': new Set([...read('assets/img/food.svg').matchAll(/<symbol id="([^"]+)"/g)].map((m) => m[1])),
};
const idsIn = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const attrValues = (html, attr) => [...html.matchAll(new RegExp(`\\s${attr}="([^"]*)"`, 'g'))].map((m) => m[1]);
const menu = JSON.parse(read('data/menu.json'));

test('the site has the expected pages and Pages files', () => {
  for (const page of ['index.html', 'qr-card.html', '404.html']) assert.ok(htmlFiles.includes(page), `${page} exists`);
  assert.ok(existsSync(join(root, '.nojekyll')), '.nojekyll exists');
});

test('every local href and src resolves to a file, id or sprite symbol', () => {
  const problems = [];
  for (const file of htmlFiles) {
    const html = read(file);
    const ids = idsIn(html);
    for (const url of [...attrValues(html, 'href'), ...attrValues(html, 'src')]) {
      if (/^(https?:|mailto:|tel:|data:)/.test(url) || url === './') continue;
      const [pathPart, hash] = url.split('#');
      const path = pathPart.split('?')[0];
      if (!path) {
        if (hash && !ids.has(hash)) problems.push(`${file}: #${hash} has no matching id`);
        continue;
      }
      const target = join(dirname(file), path).replace(/\\/g, '/');
      if (!existsSync(join(root, target))) {
        problems.push(`${file}: ${url} does not exist`);
        continue;
      }
      if (hash && sprites[target] && !sprites[target].has(hash)) problems.push(`${file}: ${target}#${hash} is missing`);
    }
  }
  assert.deepEqual(problems, []);
});

test('scripts only use icons, dish art and modules that exist', () => {
  const problems = [];
  for (const file of jsFiles) {
    const js = read(file);
    for (const [, name] of js.matchAll(/icon\('([a-z-]+)'/g)) {
      if (!sprites['assets/img/icons.svg'].has(`i-${name}`)) problems.push(`${file}: icon "${name}" is missing`);
    }
    for (const [, spec] of js.matchAll(/from '(\.[^']+)'/g)) {
      if (!existsSync(join(root, dirname(file), spec))) problems.push(`${file}: import ${spec} does not exist`);
    }
  }
  for (const item of menu.items) {
    if (!sprites['assets/img/food.svg'].has(`f-${item.art}`)) problems.push(`${item.id}: art "${item.art}" is missing`);
  }
  assert.deepEqual(problems, []);
});

test('every category has a colour class for its dish art', () => {
  const css = read('assets/css/menu.css');
  for (const category of menu.categories) assert.match(css, new RegExp(`\\.cat-${category.id}\\s*\\{`), category.id);
});

test('nothing is loaded from another origin', () => {
  const problems = [];
  const allowedMeta = /<(?:link rel="canonical"|meta property="og:(?:url|image)")[^>]*>/g;
  for (const file of htmlFiles) {
    const html = read(file).replace(allowedMeta, '');
    for (const tag of html.match(/<(script|link|img|iframe|source|video|audio|embed|object)\b[^>]*>/g) || []) {
      if (/\s(?:src|href|data)="(?:https?:)?\/\//.test(tag)) problems.push(`${file}: ${tag}`);
    }
  }
  for (const file of cssFiles) {
    const css = read(file);
    if (/@import/.test(css)) problems.push(`${file}: @import`);
    for (const [, url] of css.matchAll(/url\(\s*['"]?([^'")]+)/g)) {
      if (!url.startsWith('data:')) problems.push(`${file}: url(${url})`);
    }
  }
  for (const file of jsFiles) {
    const js = read(file);
    if (/(fetch|import)\(\s*['"`](?:https?:)?\/\//.test(js) || /from\s+['"](?:https?:)?\/\//.test(js)) problems.push(`${file}: remote request`);
  }
  assert.deepEqual(problems, []);
});

test('absolute links only point to the author site and profiles, the repository, the demo, WhatsApp and structured data', () => {
  const allowed = [
    /^https:\/\/www\.asimsaleem\.dev\/?$/,
    /^https:\/\/github\.com\/asimcreative\/restaurant-menu-qr-template\/?$/,
    /^https:\/\/asimcreative\.github\.io\/restaurant-menu-qr-template\//,
    /^https:\/\/wa\.me\/\d*$/,
    /^https:\/\/schema\.org$/,
    /^https:\/\/opensource\.org\/licenses\/MIT$/,
    /^https:\/\/github\.com\/asimcreative$/,
    /^https:\/\/www\.linkedin\.com\/in\/asimcreative$/,
    /^http:\/\/www\.w3\.org\/2000\/svg/,
  ];
  for (const file of htmlFiles) {
    for (const url of read(file).match(/https?:\/\/[^\s"'<>)]+/g) || []) {
      assert.ok(allowed.some((re) => re.test(url)), `${file}: unexpected absolute URL ${url}`);
    }
  }
});

test('every page has the basics and the credit link', () => {
  for (const file of htmlFiles) {
    const html = read(file);
    assert.match(html, /<html lang="en"[ >]/, `${file}: lang`);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1[^"]*">/, `${file}: viewport`);
    assert.match(html, /<title>[^<]{5,70}<\/title>/, `${file}: title`);
    assert.match(html, /<meta name="description" content="[^"]{50,160}">/, `${file}: description`);
    assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${file}: exactly one h1`);
    assert.equal((html.match(/<main[\s>]/g) || []).length, 1, `${file}: one main`);
    assert.match(html, /Built by <a href="https:\/\/www\.asimsaleem\.dev">Asim Saleem<\/a>/, `${file}: credit`);
    assert.match(html, /href="https:\/\/github\.com\/asimcreative\/restaurant-menu-qr-template"/, `${file}: repository link`);
  }
});

test('the menu page has SEO and social meta tags', () => {
  const html = read('index.html');
  assert.match(html, /<link rel="canonical" href="https:\/\/asimcreative\.github\.io\/restaurant-menu-qr-template\/">/);
  for (const property of ['og:title', 'og:description', 'og:url', 'og:image', 'og:type']) {
    assert.match(html, new RegExp(`<meta property="${property}" content="[^"]+">`), property);
  }
  assert.match(html, /<meta name="twitter:card" content="summary_large_image">/);
  const image = html.match(/<meta property="og:image" content="https:\/\/asimcreative\.github\.io\/restaurant-menu-qr-template\/([^"]+)">/);
  assert.ok(image && existsSync(join(root, image[1])), 'og:image file exists in the repo');
});

test('every form control has a label and every icon-only button a name', () => {
  const problems = [];
  for (const file of htmlFiles) {
    const html = read(file);
    const labelled = new Set(attrValues(html, 'for'));
    for (const control of html.match(/<(?:input|select|textarea)\b[^>]*>/g) || []) {
      if (/type="(?:hidden|submit|button|reset)"/.test(control)) continue;
      if (/aria-label(?:ledby)?="/.test(control)) continue;
      const id = control.match(/\sid="([^"]+)"/)?.[1];
      if (!id || !labelled.has(id)) problems.push(`${file}: ${control}`);
    }
    for (const [button, inner] of html.matchAll(/<button\b[^>]*>([\s\S]*?)<\/button>/g)) {
      const text = inner.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim();
      if (!text && !/aria-label="[^"]+"/.test(button)) problems.push(`${file}: ${button.slice(0, 80)}`);
    }
  }
  assert.deepEqual(problems, []);
});

test('translated attributes in the pages use strings that exist', () => {
  const problems = [];
  for (const file of htmlFiles) {
    for (const attr of ['data-i18n', 'data-i18n-label', 'data-i18n-placeholder']) {
      for (const key of attrValues(read(file), attr)) {
        if (!(key in STRINGS.en)) problems.push(`${file}: ${attr}="${key}"`);
      }
    }
  }
  for (const file of jsFiles) {
    for (const [, key] of read(file).matchAll(/\btn?\((?:state\.lang|lang|'en'|'ur'), '([A-Za-z]+)'/g)) {
      if (!(key in STRINGS.en)) problems.push(`${file}: t(..., '${key}')`);
    }
  }
  assert.deepEqual(problems, []);
});

test('the QR code is a static SVG that names the menu address', () => {
  const svg = read('assets/img/menu-qr.svg');
  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 (\d+) \1"/);
  assert.match(svg, /<title id="qr-title">QR code: https:\/\/asimcreative\.github\.io\/restaurant-menu-qr-template\/<\/title>/);
  assert.match(svg, /<path fill="#000000" d="M[\d hvMz-]+"\/>/);
  assert.equal(menu.restaurant.menuUrl, 'https://asimcreative.github.io/restaurant-menu-qr-template/');
  assert.match(read('qr-card.html'), /src="assets\/img\/menu-qr\.svg"/);
});

test('restaurant details are complete and use placeholders', () => {
  const r = menu.restaurant;
  for (const field of ['name', 'tagline', 'address', 'hours']) {
    assert.ok(r[field], `restaurant.${field}`);
    assert.ok(r[`${field}Ur`], `restaurant.${field}Ur`);
  }
  assert.equal(normalizeWhatsAppNumber(r.whatsapp), r.whatsapp, 'WhatsApp number is in international digits');
  assert.match(r.whatsapp, /^92300000000\d$/, 'placeholder WhatsApp number');
  assert.match(r.phone, /^0300 0000000$/, 'placeholder phone number');
  assert.ok(Number.isInteger(r.tables) && r.tables > 0, 'table count');
  assert.ok(r.taxPercent >= 0 && r.taxPercent < 100, 'tax percent');
});

test('menu data is consistent', () => {
  const categoryIds = new Set(menu.categories.map((c) => c.id));
  assert.equal(categoryIds.size, menu.categories.length, 'unique category ids');
  for (const category of menu.categories) {
    assert.match(category.id, /^[a-z0-9-]+$/, `${category.id} id`);
    assert.ok(category.name && category.nameUr, `${category.id} names`);
    assert.ok(menu.items.some((item) => item.category === category.id), `${category.id} has dishes`);
  }
  const itemIds = new Set(menu.items.map((i) => i.id));
  assert.equal(itemIds.size, menu.items.length, 'unique item ids');
  for (const item of menu.items) {
    assert.match(item.id, /^[a-z0-9-]+$/, `${item.id} id`);
    assert.ok(categoryIds.has(item.category), `${item.id} category`);
    for (const field of ['name', 'nameUr', 'description', 'descriptionUr']) assert.ok(item[field], `${item.id} ${field}`);
    assert.match(item.nameUr, /[؀-ۿ]/, `${item.id} Urdu name uses Urdu script`);
    assert.equal(typeof item.veg, 'boolean', `${item.id} veg`);
    assert.ok([0, 1, 2, 3].includes(item.spicy), `${item.id} spicy 0-3`);
    assert.ok(Array.isArray(item.keywords), `${item.id} keywords`);
    const hasOptions = Array.isArray(item.options);
    assert.notEqual(hasOptions, 'price' in item, `${item.id} has either price or options`);
    const prices = hasOptions ? item.options.map((o) => o.price) : [item.price];
    for (const price of prices) assert.ok(Number.isInteger(price) && price > 0, `${item.id} whole rupee price`);
    if (hasOptions) {
      assert.ok(item.options.length >= 2, `${item.id} has at least two options`);
      assert.equal(new Set(item.options.map((o) => o.id)).size, item.options.length, `${item.id} unique option ids`);
      for (const option of item.options) assert.ok(option.name && option.nameUr, `${item.id}.${option.id} names`);
    }
  }
});

test('no tool or vendor names that do not belong in the template', () => {
  // Built from pieces so this file does not match itself.
  const words = [['Cla', 'ude'], ['Anthr', 'opic'], ['Chat', 'G', 'PT'], ['Ope', 'nAI'], ['Co', 'dex'], ['Copi', 'lot'], ['Gem', 'ini'], ['gener', 'ated']]
    .map((parts) => parts.join(''));
  const pattern = new RegExp(`\\b(${words.join('|')})\\b|\\bA${'I'}\\b|\\bG${'PT'}`, 'i');
  let tracked;
  try {
    tracked = execFileSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  } catch {
    tracked = files;
  }
  const textual = tracked.filter((f) => !['.png', '.jpg', '.ico', '.woff2'].includes(extname(f)) && existsSync(join(root, f)));
  assert.deepEqual(textual.filter((f) => pattern.test(read(f))), []);
});

test('README and the card page say that every printed card shares one QR code', () => {
  // The cards print the table number, but the code itself is one static image
  // with no ?table= in it, so the docs must not promise a code per table.
  const readme = read('README.md');
  const cardLine = readme.split('\n').find((line) => line.startsWith('- **Printable table QR cards**'));
  assert.ok(cardLine, 'README feature line for the QR cards is missing');
  assert.match(cardLine, /same\*\* QR code/);
  const tableLine = readme.split('\n').find((line) => line.startsWith('- **Table numbers from the'));
  assert.match(tableLine, /bundled cards do not/);
  assert.match(read('qr-card.html'), /Every card uses the same code/);
  const cardImages = [...read('qr-card.html').matchAll(/class="card-qr" src="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(cardImages)], ['assets/img/menu-qr.svg']);
});
