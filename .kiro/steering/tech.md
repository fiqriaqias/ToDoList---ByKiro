# Tech Stack

## Core

- **HTML5** — semantic markup, single `index.html` entry point
- **CSS3** — plain CSS, no preprocessors or frameworks
- **Vanilla JavaScript (ES6+)** — no frameworks, no bundler, no npm (for the app itself)

## Storage

- **`localStorage`** — key `todolist-app-data`, stores a JSON-serialized `TodoItem[]`

## Testing Libraries (test-only, loaded via CDN or minimal `package.json`)

- **[fast-check](https://github.com/dubzzz/fast-check)** — property-based testing (PBT), minimum 100 iterations per property
- **[uvu](https://github.com/lukeed/uvu)** or plain `console.assert` — unit tests

## No Build System

There is no bundler, transpiler, or build step. Files are served directly as static assets. Do not introduce npm scripts, webpack, Vite, Babel, or TypeScript into the main app.

## Common Commands

Since there is no build system, "running" the app means opening `index.html` in a browser.

```bash
# Run unit tests (Node, if using uvu)
node tests/unit.js

# Run property-based tests (Node, if using a minimal package.json)
node tests/pbt.js

# Or open test HTML files directly in a browser
# tests/unit.html
# tests/pbt.html
```

For PBT via Node, a minimal `package.json` with `fast-check` as a dev dependency is acceptable — but only in a `tests/` directory. The main app must remain dependency-free.
