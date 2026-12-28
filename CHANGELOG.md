# Changelog

All notable changes to this project are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## Unreleased

### Security

- The local preview server (`npm start`, `scripts/serve.mjs`) served hidden files such as `/.git/config` and `/.git/HEAD`, also when the dot was hidden behind an encoded backslash (`/%5C.git%5Cconfig`). Any path with a segment that starts with a dot now gets 404. The server already listened on 127.0.0.1 only, so this was reachable from the same machine, not the network.

### Fixed

- Table number: digits typed on an Arabic keyboard (`٧`, `١٢`) were refused as "not a table", although Urdu digits (`۷`) and the search box already accepted them. They are now read as table numbers.

## 1.0.2 - 2026-12-21

### Fixed

- Table number: a number the restaurant does not have (30 of 24) was dropped without a word and the order went out as takeaway. The field now shows which numbers are valid, and the order button moves the guest to the field instead of opening WhatsApp. `aria-invalid` is now set to `true` instead of an empty value, which screen readers ignore.
- Tax note: with `taxPercent` set, the page added a tax line to the order but still told guests that prices "include tax". The note now says how much tax is added, in English and Urdu.
- WhatsApp number: `+92 0300 0000000` (the leading 0 kept after the country code) is now turned into `923000000000`. Before, the 0 stayed in and every order link opened a chat with a number that does not exist.

## 1.0.1 - 2026-12-16

### Fixed

- README feature list: the "Printable table QR cards" and "Table numbers" lines suggested that each printed card carries its own table's QR code. Every card uses the same static code, which opens the menu without a table number; the table number is only printed. Both lines now say so and point to the steps for making one code per table. The card page's help text says the same, and a test keeps the docs in line.

## 1.0.0 - 2026-12-16

### Added

- Mobile-first menu page (`index.html`) with a sticky search box, vegetarian / spicy / popular filter chips and category tabs that follow the scroll.
- Dish dialog with description, tags, sizes or options, quantity stepper and live total.
- Order sheet with quantity changes, removal, optional tax, table number, name and kitchen notes, saved in `localStorage`.
- Order on WhatsApp: a readable order message in the guest's language and a `wa.me` link, with a message preview.
- Table number from the QR code link (`?table=7`), shown in the header and the order.
- English and Urdu switch with right-to-left layout, Urdu dish names and descriptions, a remembered choice and `?lang=ur` links. Urdu uses system fonts only.
- Printable table QR cards (`qr-card.html`) with a table range, bilingual text and four A6 cards per A4 page.
- Static QR code (`assets/img/menu-qr.svg`) for the live demo.
- Light and dark themes with no flash on load, AA contrast in both, reduced motion support.
- Self-contained bilingual 404 page.
- Sample menu for a fictional Karachi BBQ and karahi restaurant with 31 dishes in 7 categories and PKR prices.
- Pure modules with `node:test` unit tests: `i18n.js`, `search.js`, `cart.js`, `whatsapp.js`, `tables.js`.
- `npm test`: html-validate on every page plus site checks for links, sprites, external requests, labels, strings, the QR code and the menu data.
- `npm start`: zero-dependency local preview server.
