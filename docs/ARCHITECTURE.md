# Architecture

* **Feature-by-layer layout** – `components/` (reusable UI), `pages/` (routes), `admin/` (back-office), `store/` (state), `services/` (network), `config/` (static data & env), `styles/` (design tokens + layers).
* **Single source of truth for categories** – `config/taxonomy.js` feeds header mega-menu, home tiles, category pages, shop filters and admin forms.
* **State** – one `StoreProvider`; demo mode persists to `localStorage`, API mode syncs through `services/api.js`.
* **Styling** – plain CSS with design tokens (`tokens.css`). Mobile-first; `min-width: 900px` switches to the desktop layout (header mega-menu, sidebar admin, sticky gallery). Phones get a bottom tab bar, sticky buy bar and bottom-sheet filters.
* **Path alias** – `@/` → `src/`.
