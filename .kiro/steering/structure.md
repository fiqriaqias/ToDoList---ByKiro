# Project Structure

## Root Layout

```
AWS AI Academy/
├── index.html          # Main app entry point (HTML + inline or linked JS/CSS)
├── app.js              # (optional) Main JavaScript — all app modules
├── style.css           # (optional) Stylesheet
└── tests/
    ├── unit.js         # Unit tests (uvu or console.assert)
    ├── pbt.js          # Property-based tests (fast-check, Node)
    ├── unit.html       # (optional) Browser-based unit test runner
    └── pbt.html        # (optional) Browser-based PBT runner
```

## JavaScript Module Organization

All JS lives in `app.js` (or inline `<script>` in `index.html`) as plain object namespaces — no ES modules, no imports. The six modules and their responsibilities:

| Module | Role |
|---|---|
| `State` | In-memory `items[]` array and active `filter` value; all mutation methods |
| `Storage` | `load()` / `save()` against `localStorage`; handles parse errors |
| `Validator` | `validate(text)` — enforces non-empty and ≤ 500 char rules |
| `Renderer` | All DOM writes — list, summary, filter buttons, error messages |
| `EventHandlers` | Wires DOM events to State + Storage + Renderer calls |
| `App` | Bootstrap only — called on `DOMContentLoaded` |

## Key DOM IDs

These IDs are part of the spec contract and must not be renamed:

| ID | Element |
|---|---|
| `#task-input` | Text input for new tasks |
| `#add-btn` | Submit button |
| `#error-msg` | Inline validation error |
| `#todo-list` | `<ul>` containing todo items |
| `#summary-count` | Active task count display |
| `#clear-completed-btn` | Bulk delete button |
| `#storage-error-banner` | Persistent storage error banner |

Each `<li>` todo item uses: `class="todo-item"`, `data-id="{id}"`, `.todo-checkbox`, `.todo-text`, `.delete-btn`.

## Conventions

- **Unidirectional data flow**: User Action → State mutation → `Storage.save()` → full re-render. Never mutate the DOM directly outside of `Renderer`.
- **No silent errors**: All `localStorage` failures must surface a visible error to the user.
- **UI text in Bahasa Indonesia**: All user-visible strings (labels, errors, placeholders) must be in Indonesian.
- **Newest-first ordering**: `State.items` is always sorted newest-first; `State.addItem()` prepends.
- **`hidden` CSS class**: Used to show/hide elements (e.g., `#error-msg`, `#clear-completed-btn`). Do not use `display:none` inline styles.
- **Test files are isolated**: The `tests/` directory may have its own `package.json` for `fast-check`. It must not affect the root project.
