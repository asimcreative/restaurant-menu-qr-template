# QR Code Restaurant Menu Template with WhatsApp Ordering

Restaurant Menu QR Template is a free, open-source **QR code digital menu for restaurants, cafes and dhabas**, built in plain HTML, CSS and JavaScript by [Muhammad Asim Saleem](https://www.asimsaleem.dev), that lets guests scan the table QR code, browse and search the menu and send their order to the restaurant on **WhatsApp**.

**Live demo:** <https://asimcreative.github.io/restaurant-menu-qr-template/> **Table card demo:** <https://asimcreative.github.io/restaurant-menu-qr-template/qr-card.html>

**Get it:** `git clone https://github.com/asimcreative/restaurant-menu-qr-template.git` then `npm start`.

[![License: MIT](https://img.shields.io/badge/license-MIT-a8321c.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/runtime%20dependencies-0-1d7a3a.svg)
![HTML CSS JS](https://img.shields.io/badge/stack-HTML%20%2B%20CSS%20%2B%20JS-8a5a00.svg)
![Languages](https://img.shields.io/badge/languages-English%20%7C%20%D8%A7%D8%B1%D8%AF%D9%88-0f7a43.svg)
[![CI](https://github.com/asimcreative/restaurant-menu-qr-template/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/restaurant-menu-qr-template/actions/workflows/ci.yml)

Guests can search in English, Urdu or Roman Urdu, filter veg and spicy dishes and switch the whole menu between **English and Urdu (RTL)**. Prices are in **Pakistani rupees (PKR)**, there are light and dark themes and a printable table QR card page. No frameworks, no CDN, no build step, no trackers.

![QR code restaurant menu template on a phone with category tabs, dish cards and Urdu text](assets/img/og-image.png)

The demo restaurant, Dera Karahi & Grill in Karachi, is fictional. Every name, number and address in the data is a placeholder.

## Features

- **Made for phones first:** sticky search, filter chips and category tabs that follow your scroll (scroll-spy), large tap targets, bottom sheets for dish details and the order. Works down to 360px and uses the full screen width on tablets and desktops, with more dish columns as the screen grows.
- **Search in English, Urdu and Roman Urdu:** "karahi", "کڑاہی" and "murgh" all find dishes. Urdu vowel marks are ignored and Arabic and Urdu letter forms (ي / ی, ك / ک, ه / ہ) match each other, so it works with any phone keyboard.
- **Filters:** vegetarian, spicy (with a 0 to 3 chilli level) and popular, combined with the search box.
- **Dish dialog:** description, tags, sizes or options (half / full karahi, single / family biryani), quantity stepper and a live total.
- **Order sheet:** change quantities, remove dishes, see the total (with optional tax), add a table number, name and kitchen notes. The order is saved in the browser, so a reload does not lose it.
- **Order on WhatsApp:** builds a clear order message and opens `https://wa.me/<number>?text=...`. Guests can preview the message first. The message is written in the language the guest is using.
- **Table numbers from the link:** `index.html?table=7` shows "Table 7" in the header and puts it in the order. Without a table number the order is marked as takeaway. To fill it in from a scan, give each table its own QR code for its own link (see [Table QR codes](#table-qr-codes)); the bundled cards do not do this.
- **English and Urdu:** one button switches every label, dish name, description and the order message, and flips the layout to right-to-left. The choice is remembered, and `?lang=ur` opens the menu in Urdu. Urdu uses fonts already on the device (Nastaliq where installed, then Naskh), so nothing is downloaded.
- **Printable table QR cards** (`qr-card.html`): bilingual cards with the restaurant name, a printed table number and a QR code. Pick a range of tables and print four A6 cards per A4 sheet. Every card carries the **same** QR code, which opens the menu without a table number; the number on the card is for the guest and staff to read.
- **Light and dark themes** that follow the system until the guest picks one, applied before the first paint.
- **Accessible:** skip link, landmarks, one `h1` per page, labelled controls, visible focus, native `<dialog>` with focus return, `aria-pressed` filter chips, `aria-current` on the active category, live regions for results and "added to order" messages, contrast that meets WCAG AA in both themes, and reduced motion support.
- **Data in one JSON file:** `data/menu.json` holds the restaurant details, categories and dishes.

## Quick start

```bash
git clone https://github.com/asimcreative/restaurant-menu-qr-template.git
cd restaurant-menu-qr-template
npm start
```

Open <http://127.0.0.1:8080/>. `npm start` runs a tiny static server (`scripts/serve.mjs`, no dependencies) that also serves `404.html` for unknown paths, like GitHub Pages does. Use `PORT=5000 npm start` for another port.

Any static host works: GitHub Pages, Netlify, cPanel shared hosting, nginx or `python -m http.server`. Opening `index.html` straight from disk (`file://`) shows a message instead of the menu, because browsers block `fetch()` and ES modules there.

To publish on GitHub Pages, push the repository and enable Pages for the `main` branch, root folder. All paths are relative, so the menu also works from a subfolder.

## Customise

### Restaurant details and WhatsApp number

Edit the `restaurant` block at the top of `data/menu.json`:

```json
{
  "restaurant": {
    "name": "Dera Karahi & Grill",
    "nameUr": "ڈیرہ کڑاہی اینڈ گرل",
    "tagline": "Charcoal BBQ, desi karahi and fresh tandoori naan",
    "taglineUr": "کوئلوں کا باربی کیو، دیسی کڑاہی اور تازہ تندوری نان",
    "address": "Shop 12, Food Street, Karachi",
    "addressUr": "دکان 12، فوڈ اسٹریٹ، کراچی",
    "hours": "Daily, 12 pm to 1 am",
    "hoursUr": "روزانہ، دوپہر 12 بجے سے رات 1 بجے تک",
    "whatsapp": "923000000000",
    "phone": "0300 0000000",
    "currency": "PKR",
    "taxPercent": 0,
    "tables": 24,
    "menuUrl": "https://asimcreative.github.io/restaurant-menu-qr-template/"
  }
}
```

- `whatsapp`: the number that receives orders, in international format without `+` (`0300 1234567` becomes `923001234567`). Local formats like `0300 1234567`, `+92 300 1234567` or `+92 0300 1234567` also work.
- `taxPercent`: leave `0` when menu prices already include tax. Set it (for example `16`) to add a tax line to the order and the message; the note under the menu then says the tax is added instead of included.
- `tables`: the highest table number. `?table=` values above it are ignored, and a higher number typed in the order form shows an error instead of being sent.
- `phone`: shown under "Visit us" as a tap-to-call link.

### Categories and dishes

```json
{
  "id": "chicken-karahi",
  "category": "karahi",
  "name": "Chicken Karahi",
  "nameUr": "چکن کڑاہی",
  "description": "Cooked the Peshawari way with tomatoes, ginger and green chilli.",
  "descriptionUr": "پشاوری انداز میں ٹماٹر، ادرک اور ہری مرچ کے ساتھ پکی ہوئی۔",
  "options": [
    { "id": "half", "name": "Half (500 g)", "nameUr": "آدھی (500 گرام)", "price": 1450 },
    { "id": "full", "name": "Full (1 kg)", "nameUr": "پوری (1 کلو)", "price": 2700 }
  ],
  "veg": false,
  "spicy": 2,
  "popular": true,
  "keywords": ["murgh", "kadai", "kadhai"],
  "art": "pot"
}
```

- Give a dish either a `price` or at least two `options`, never both. Prices are whole rupees.
- `spicy` goes from `0` (not spicy) to `3`. The spicy filter shows level 2 and up.
- `keywords` holds other spellings guests might type, such as Roman Urdu.
- `art` picks a drawing from `assets/img/food.svg`: `plate`, `skewer`, `pot`, `rice`, `bread`, `bowl`, `sweet`, `cup` or `glass`. Each category gets its colours from a `.cat-<id>` class in `assets/css/menu.css`, so add one when you add a category.

`npm test` checks the data: unique ids, existing categories, Urdu names, valid prices and options.

### Colours and fonts

All colours are custom properties at the top of `assets/css/base.css`, with a separate block for the dark theme. Keep text at 4.5:1 contrast or more. Set `--font-urdu` to change the Urdu font stack.

### Interface text

English and Urdu labels live in `assets/js/lib/i18n.js`. Both languages must have the same keys and placeholders (the tests check this). To add a language, add a block to `STRINGS` and `LANGS`.

## Table QR codes

`qr-card.html` prints the cards. Choose the first and last table, press **Print**, and cut along the dashed lines. `qr-card.html?table=7` shows a single card.

The QR code is a static image, `assets/img/menu-qr.svg`, that opens the live demo. It was made once and checked by decoding it. When you publish your own menu:

1. Make a QR code for your menu address with any QR code tool and save it as SVG (or PNG and update the `src` in `qr-card.html` and `assets/js/qr-card.js`).
2. Replace `assets/img/menu-qr.svg` and update `menuUrl` in `data/menu.json` (it is printed under the code).
3. For one code per table, make codes for `https://your-menu-address/?table=1`, `?table=2` and so on. The menu then fills in the table number for the guest. Add `&lang=ur` for an Urdu-first card.

## Project structure

```
index.html          the menu
qr-card.html        printable table QR cards
404.html            self-contained not found page
data/menu.json      restaurant details, categories and dishes
assets/
  css/  base.css (tokens, themes, header, footer)  menu.css  qr-card.css
  img/  logo.svg  icons.svg  food.svg  menu-qr.svg  og-image.png
  js/
    theme-init.js   applies saved theme and language before first paint
    theme.js        light / dark switch
    data.js         loads data/menu.json
    menu.js         menu page: rendering, filters, scroll-spy, dialogs, order
    qr-card.js      table cards
    lib/            pure modules with unit tests
      i18n.js  search.js  cart.js  whatsapp.js  tables.js
scripts/serve.mjs   local preview server
test/               node:test suites
```

## Tests

```bash
npm install
npm test
```

`npm test` runs, offline:

1. **html-validate** on every page.
2. **Node's test runner** with unit tests for the cart (integer rupee totals, options, tax, stored data cleanup, table numbers), search (English, Urdu and Roman Urdu matching, filters), the WhatsApp message and link, the language helpers and the table card range, plus site checks: links, sprite ids and dish art resolve, nothing loads from another origin, every page has its meta tags, one `h1` and the credit, every control has a label, every translated key exists, the QR code is in place and the menu data is consistent.

## FAQ

### Do guests need an app to open the menu?

No. The menu is a web page. The camera app on most phones opens QR codes directly, and the order opens in WhatsApp, which most guests already have.

### Does the restaurant need a server or database?

No. It is a static site. Orders arrive as WhatsApp messages on the number you set, so there is nothing to host apart from the files.

### Can I use WhatsApp Business?

Yes. Put your WhatsApp Business number in `whatsapp`. The message arrives like any other chat, so you can label it, reply with a confirmation or forward it to the kitchen.

### How do I update prices?

Edit `data/menu.json` and upload it again. The printed QR cards do not change, because they only hold the menu address.

### Will the Urdu look right without a web font?

It uses the fonts already on the device. Phones and computers include fonts for Urdu script, and many include a Nastaliq font, which the menu prefers. If you want one font everywhere, add a self-hosted `@font-face` in `base.css` and put it first in `--font-urdu`.

### Can I use it for a cafe, bakery or food truck outside Pakistan?

Yes. Change the currency format in `assets/js/lib/i18n.js` (`currency` key), the WhatsApp number and the menu. The Urdu strings can be removed or replaced with another language.

## Contributing

Issues and pull requests are welcome. Please keep it framework-free with no runtime dependencies or external requests, run `npm test`, and check changes on a phone-sized screen in both themes and both languages.

## License

[MIT](LICENSE) © 2026 Muhammad Asim Saleem.

Built by [Asim Saleem](https://www.asimsaleem.dev).
