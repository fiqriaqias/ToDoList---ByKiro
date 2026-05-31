# Implementation Plan: TodoList App

## Overview

This plan implements the TodoList frontend application in 10 sequential phases, following the unidirectional data-flow architecture defined in the design document. Each phase builds on the previous one: the HTML skeleton comes first, then the pure-logic modules (State, Storage, Validator), then the Renderer, then event wiring, and finally tests and verification.

## Tasks

- [x] 1. Set up project structure and HTML skeleton
  - [x] 1.1 Create `index.html` with the full HTML structure defined in the design (input section, filter section, todo list, summary footer)
  - [x] 1.2 Add inline or linked CSS for base layout, completed-item strikethrough, hidden utility class, filter active state, and error message styling
  - [x] 1.3 Create `app.js` (or inline `<script>`) with empty module stubs for `State`, `Storage`, `Validator`, `Renderer`, `EventHandlers`, and `App`
  - **Requirement references:** Requirements 1.1, 2.1, 5.1, 7.1, 8.1

- [x] 2. Implement the `State` module
  - [x] 2.1 Define the in-memory `State` object with `items: []` and `filter: 'all'`
  - [x] 2.2 Implement `State.addItem(text)` — creates a `TodoItem` with `crypto.randomUUID()` (fallback `Date.now().toString()`), `completed: false`, and `createdAt: Date.now()`; prepends to `items`
  - [x] 2.3 Implement `State.toggleItem(id)` — flips `completed` on the matching item
  - [x] 2.4 Implement `State.deleteItem(id)` — removes the item with the given id
  - [x] 2.5 Implement `State.clearCompleted()` — removes all items where `completed === true`
  - [x] 2.6 Implement `State.setFilter(filter)` — sets `State.filter` to `'all'`, `'active'`, or `'completed'`
  - [x] 2.7 Implement `State.getFiltered()` — returns the subset of `items` matching the active filter
  - **Requirement references:** Requirements 1.2, 1.6, 3.2, 3.3, 4.2, 5.3, 5.4, 5.5, 7.4

- [x] 3. Implement the `Storage` module
  - [x] 3.1 Implement `Storage.load()` — reads `todolist-app-data` from `localStorage`; returns `[]` if key is missing; on `JSON.parse` error or non-array result, deletes the corrupt key and returns `[]`
  - [x] 3.2 Implement `Storage.save(items)` — serializes `items` to JSON and writes to `localStorage`; wraps in `try/catch` and returns `{ ok: boolean, error?: string }`
  - **Requirement references:** Requirements 6.1, 6.2, 6.3, 6.4

- [x] 4. Implement the `Validator` module
  - [x] 4.1 Implement `Validator.validate(text)` — returns `{ valid: false, error: '...' }` if `text.trim()` is empty; returns `{ valid: false, error: '...' }` if `text.length > 500`; otherwise returns `{ valid: true }`
  - **Requirement references:** Requirements 1.5, 1.7

- [x] 5. Implement the `Renderer` module
  - [x] 5.1 Implement `Renderer.renderList(items, filter)` — clears `#todo-list` and re-renders all items matching the filter as `<li>` elements with checkbox, truncated text (ellipsis at 500 chars), and delete button; shows empty-state message when no items match
  - [x] 5.2 Implement `Renderer.renderSummary(items)` — updates `#summary-count` with "[N] tugas tersisa" where N is the count of incomplete items
  - [x] 5.3 Implement `Renderer.renderClearButton(items)` — shows `#clear-completed-btn` if any item is completed; hides it otherwise
  - [x] 5.4 Implement `Renderer.showError(message)` — sets text of `#error-msg` and removes the `hidden` class
  - [x] 5.5 Implement `Renderer.clearError()` — clears text of `#error-msg` and adds the `hidden` class
  - [x] 5.6 Implement `Renderer.setActiveFilter(filter)` — updates `active` class on `.filter-btn` elements to reflect the current filter
  - [x] 5.7 Implement `Renderer.showStorageError(message)` — displays a dismissible `#storage-error-banner` at the top of the app
  - **Requirement references:** Requirements 2.1, 2.2, 2.3, 2.4, 3.1, 4.1, 5.7, 7.1, 7.2, 8.1, 8.2, 8.3

- [x] 6. Implement the `EventHandlers` module
  - [x] 6.1 Wire `#add-btn` click and `#task-input` Enter keypress — validate input via `Validator`, show error or call `State.addItem`, then `Storage.save`, then full re-render; clear `#task-input` on success
  - [x] 6.2 Wire `#task-input` input event — call `Renderer.clearError()` when user starts typing
  - [x] 6.3 Wire `#todo-list` delegated click for `.todo-checkbox` change — call `State.toggleItem(id)`, `Storage.save`, re-render
  - [x] 6.4 Wire `#todo-list` delegated click for `.delete-btn` — call `State.deleteItem(id)`, `Storage.save`, re-render; show storage error if save fails
  - [x] 6.5 Wire `.filter-btn` clicks — call `State.setFilter(filter)`, `Renderer.setActiveFilter`, `Renderer.renderList`
  - [x] 6.6 Wire `#clear-completed-btn` click — show `window.confirm` dialog; on confirmation call `State.clearCompleted`, `Storage.save`, re-render; show storage error and restore items if save fails
  - **Requirement references:** Requirements 1.2, 1.3, 1.4, 1.5, 3.2, 3.3, 4.2, 4.4, 5.2, 6.1, 7.3, 7.4, 7.5

- [x] 7. Implement the `App` bootstrap
  - [x] 7.1 On `DOMContentLoaded`, call `Storage.load()` to populate `State.items`; if load returned a corrupt-data warning, call `Renderer.showStorageError`
  - [x] 7.2 Call `Renderer.renderList`, `Renderer.renderSummary`, `Renderer.renderClearButton`, and `Renderer.setActiveFilter` with initial state
  - [x] 7.3 Call `EventHandlers.init()` to attach all event listeners
  - **Requirement references:** Requirements 2.2, 5.2, 6.2, 6.3, 6.4

- [x] 8. Write unit tests
  - [x] 8.1 Test `Validator.validate` — empty string, whitespace-only, 501-char string, valid string, exactly 500-char string
  - [x] 8.2 Test `Storage.load` — missing key returns `[]`; corrupt JSON returns `[]` and clears key; non-array JSON returns `[]` and clears key; valid array round-trips correctly
  - [x] 8.3 Test `Storage.save` — serializes items and writes to localStorage; returns `{ ok: false }` when localStorage throws
  - [x] 8.4 Test `State.getFiltered` — `'all'` returns all items; `'active'` returns only incomplete; `'completed'` returns only complete
  - [x] 8.5 Test `State.clearCompleted` — removes all completed items, leaves active items unchanged
  - [x] 8.6 Test summary count logic — 0 active, 1 active, N active items
  - **Requirement references:** Requirements 1.5, 1.7, 5.3, 5.4, 5.5, 6.1, 6.2, 6.3, 6.4, 7.4, 8.2, 8.3

- [x] 9. Write property-based tests (fast-check, ≥ 100 iterations each)
  - [x] 9.1 Write property test for P1: Valid task addition grows the list
    - **Validates: Requirements 1.2, 1.3, 2.1**
  - [x] 9.2 Write property test for P2: Whitespace and empty inputs are rejected
    - **Validates: Requirements 1.5**
  - [x] 9.3 Write property test for P3: Over-length inputs are rejected
    - **Validates: Requirements 1.7**
  - [x] 9.4 Write property test for P4: Toggle completion is a round-trip
    - **Validates: Requirements 3.2, 3.3**
  - [x] 9.5 Write property test for P5: Filter correctness
    - **Validates: Requirements 5.3, 5.4, 5.5**
  - [x] 9.6 Write property test for P6: Summary count equals active item count
    - **Validates: Requirements 8.2, 8.3**
  - [x] 9.7 Write property test for P7: localStorage serialization round-trip
    - **Validates: Requirements 6.1, 6.2**
  - [x] 9.8 Write property test for P8: Bulk delete removes exactly the completed items
    - **Validates: Requirements 7.4**

- [x] 10. Integration and accessibility verification
  - [x] 10.1 Verify app loads in browser with empty localStorage — empty-state message is shown, summary reads "0 tugas tersisa"
  - [x] 10.2 Verify app loads with pre-seeded localStorage — correct items render with correct completed/active visual state
  - [x] 10.3 Verify full add → complete → delete flow via DOM interaction (manual checklist or Playwright smoke test)
  - [x] 10.4 Verify all interactive elements have accessible labels (`aria-label` on icon buttons, checkbox labels associated)
  - [x] 10.5 Verify keyboard navigation: Enter submits input, Tab moves between controls
  - **Requirement references:** Requirements 1.1, 1.2, 1.3, 2.2, 3.1, 3.4, 3.5, 4.3, 6.2, 8.4

- [ ] 11. Redesign web interface
  - [x] 11.1 Review current neobrutalism design and gather feedback on visual hierarchy, spacing, and color contrast
  - [x] 11.2 Refine typography system — adjust font sizes, weights, and line heights for improved readability across all screen sizes
  - [x] 11.3 Enhance button and interactive element styling — improve hover/active states, add smooth transitions, and ensure consistent padding/sizing
  - [x] 11.4 Optimize layout and spacing — review grid system, gaps, and padding to ensure visual balance and improved mobile responsiveness
  - [x] 11.5 Improve color palette application — ensure all accent colors (bright yellow, hot pink) are used consistently and maintain WCAG AA contrast ratios
  - [x] 11.6 Add responsive design improvements — implement media queries for mobile, tablet, and desktop viewports; test on multiple screen sizes
  - **Requirement references:** Design goals (zero dependencies, separation of concerns, neobrutalism aesthetic, accessibility)

## Task Dependency Graph

```json
{
  "waves": [
    {
      "wave": 1,
      "tasks": ["1"]
    },
    {
      "wave": 2,
      "tasks": ["2", "3", "4"]
    },
    {
      "wave": 3,
      "tasks": ["5"]
    },
    {
      "wave": 4,
      "tasks": ["6"]
    },
    {
      "wave": 5,
      "tasks": ["7"]
    },
    {
      "wave": 6,
      "tasks": ["8", "9"]
    },
    {
      "wave": 7,
      "tasks": ["10"]
    },
    {
      "wave": 8,
      "tasks": ["11"]
    }
  ]
}
```

## Notes

- The entire deliverable is a single `index.html` (with an optional linked `app.js` and `style.css`). No npm, no bundler, no framework.
- Property-based tests (task 9) require `fast-check` to be available. Since there is no bundler, load it via CDN in a dedicated test HTML file (e.g., `tests/pbt.html`) or run via Node with a minimal `package.json` for test-only dependencies.
- Unit tests (task 8) can be run with the same approach — a lightweight runner like `uvu` via Node, or plain `console.assert` in a browser test page.
- The `Storage` module must be designed so it can be tested without a real browser by accepting an injectable storage object (or by running tests in a Node environment with a `localStorage` polyfill).
- All error messages visible to the user should be in Indonesian (Bahasa Indonesia) to match the requirements document language.
