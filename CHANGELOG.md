# Changelog

All notable changes to this project are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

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
