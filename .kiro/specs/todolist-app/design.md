# Design Document: TodoList App

## Overview

The TodoList App is a pure frontend web application built with vanilla HTML, CSS, and JavaScript. It runs entirely in the browser with no backend or framework dependencies. All data is persisted to the browser's `localStorage` so tasks survive page reloads and browser restarts.

The application provides a focused task-management experience: users can add tasks, mark them complete, delete them individually or in bulk, filter the visible list, and always see a live count of remaining active tasks.

### Design Goals

- **Zero dependencies** — no npm, no bundler, no framework. A single `index.html` file (or a small set of co-located static files) is the entire deliverable.
- **Separation of concerns** — data/state management, DOM rendering, and event handling are kept in distinct logical layers even within a single-file architecture.
- **Correctness over cleverness** — straightforward, readable code that is easy to test and reason about.
- **Resilience** — graceful handling of corrupt or missing localStorage data so the app never crashes on load.
- **Neobrutalism aesthetic** — bold, high-contrast visual design with thick black borders, hard shadows, and vibrant accent colors (bright yellow and hot pink) for a striking, modern look.

---

## Architecture

The application follows a simple **unidirectional data flow** pattern:

```
User Action → State Mutation → Persist to localStorage → Re-render DOM
```

```mermaid
flowchart TD
    A[User Interaction\n(click / keypress)] --> B[Event Handler]
    B --> C[State Manager\nmutate in-memory state]
    C --> D[Storage Layer\nsave to localStorage]
    D --> E[Renderer\nre-render DOM from state]
    E --> F[DOM / UI]
    F --> A
```

### Module Breakdown

| Module | Responsibility |
|---|---|
| `State` | In-memory array of todo items + active filter |
| `Storage` | Read/write `localStorage`; handle parse errors |
| `Validator` | Validate task text before adding |
| `Renderer` | Build and update DOM from current state |
| `EventHandlers` | Wire DOM events to state mutations |
| `App` | Bootstrap: load state, initial render, attach handlers |

Because the project is vanilla JS with no module bundler, these modules are implemented as plain JavaScript objects / namespaces within one or more `<script>` tags (or a linked `app.js` file).

---

## Components and Interfaces

### HTML Structure

```
<body>
  <div id="app">
    <header>
      <h1>TodoList</h1>
    </header>

    <section id="input-section">
      <input id="task-input" type="text" maxlength="500" placeholder="Tambahkan tugas baru..." />
      <button id="add-btn">Tambah</button>
      <p id="error-msg" class="error hidden"></p>
    </section>

    <section id="filter-section">
      <button class="filter-btn active" data-filter="all">Semua</button>
      <button class="filter-btn" data-filter="active">Aktif</button>
      <button class="filter-btn" data-filter="completed">Selesai</button>
    </section>

    <ul id="todo-list"></ul>

    <footer id="summary-footer">
      <span id="summary-count">0 tugas tersisa</span>
      <button id="clear-completed-btn" class="hidden">Hapus Selesai</button>
    </footer>
  </div>
</body>
```

Each `<li>` rendered for a todo item has the structure:

```html
<li class="todo-item [completed]" data-id="{id}">
  <input type="checkbox" class="todo-checkbox" [checked] />
  <span class="todo-text">{truncated text}</span>
  <button class="delete-btn" aria-label="Hapus tugas">✕</button>
</li>
```

### JavaScript API (Internal Interfaces)

#### `State` object

```js
State = {
  items: TodoItem[],      // full list, newest-first order
  filter: 'all' | 'active' | 'completed'
}
```

#### `TodoItem` shape

```js
{
  id: string,          // crypto.randomUUID() or Date.now().toString()
  text: string,        // raw text, max 500 chars
  completed: boolean,
  createdAt: number    // Date.now() timestamp
}
```

#### `Storage` interface

```js
Storage.load()   → TodoItem[]   // returns [] on missing or corrupt data
Storage.save(items: TodoItem[]) → void  // wraps JSON.stringify + localStorage.setItem
```

#### `Validator` interface

```js
Validator.validate(text: string) → { valid: boolean, error?: string }
```

#### `Renderer` interface

```js
Renderer.renderList(items: TodoItem[], filter: string) → void
Renderer.renderSummary(items: TodoItem[]) → void
Renderer.renderClearButton(items: TodoItem[]) → void
Renderer.showError(message: string) → void
Renderer.clearError() → void
Renderer.setActiveFilter(filter: string) → void
```

---

## Visual Design: Neobrutalism

The TodoList App adopts a **Neobrutalism** aesthetic — a bold, high-contrast design language that combines raw geometric forms with vibrant accent colors and dramatic shadows.

### Color Palette

| Element | Color | Hex | Purpose |
|---|---|---|---|
| Primary Accent | Bright Yellow | `#FFFF00` | Main action buttons, active filter indicators, highlights |
| Secondary Accent | Hot Pink | `#FF1493` | Delete buttons, error states, completed item indicators |
| Background | White | `#FFFFFF` | Main app background |
| Text | Black | `#000000` | All text content |
| Border | Black | `#000000` | All borders (thick, 3–4px) |
| Disabled / Inactive | Light Gray | `#E0E0E0` | Inactive filter buttons, disabled states |

### Typography

- **Font**: System stack (e.g., `-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`) for clean, modern appearance
- **Heading (h1)**: Bold, 32–40px, black text, all-caps or title case
- **Body text**: 14–16px, black text, high contrast against white background
- **Button text**: Bold, 14–16px, black text on colored backgrounds

### Border and Shadow System

#### Borders

- **All interactive elements** (buttons, inputs, list items) have a **thick black border: 3–4px solid #000000**
- **No rounded corners** — all borders are sharp, rectangular (border-radius: 0)
- Borders create a strong visual separation and define the "brutalist" aesthetic

#### Shadows

- **Hard shadows** (not soft blur): `box-shadow: 4px 4px 0px #000000` or `6px 6px 0px #000000`
- Shadows are offset (not centered) to create a 3D "lifted" effect
- Applied to buttons, input fields, and list items for depth and tactile feel
- No blur radius — shadows are sharp and defined

### Component Styling

#### Header

```css
header {
  background: #FFFFFF;
  border-bottom: 4px solid #000000;
  padding: 20px;
  text-align: center;
}

header h1 {
  font-size: 36px;
  font-weight: bold;
  color: #000000;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 2px;
}
```

#### Input Section

```css
#input-section {
  display: flex;
  gap: 8px;
  padding: 20px;
  background: #FFFFFF;
}

#task-input {
  flex: 1;
  padding: 12px;
  font-size: 16px;
  border: 4px solid #000000;
  background: #FFFFFF;
  color: #000000;
  box-shadow: 4px 4px 0px #000000;
}

#task-input::placeholder {
  color: #999999;
}

#add-btn {
  padding: 12px 24px;
  font-size: 16px;
  font-weight: bold;
  background: #FFFF00;
  color: #000000;
  border: 4px solid #000000;
  box-shadow: 4px 4px 0px #000000;
  cursor: pointer;
  text-transform: uppercase;
  transition: transform 0.05s;
}

#add-btn:hover {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0px #000000;
}

#add-btn:active {
  transform: translate(4px, 4px);
  box-shadow: 0px 0px 0px #000000;
}

#error-msg {
  color: #FF1493;
  font-weight: bold;
  font-size: 14px;
  margin-top: 8px;
  border: 3px solid #FF1493;
  padding: 8px;
  background: #FFFFFF;
}

#error-msg.hidden {
  display: none;
}
```

#### Filter Section

```css
#filter-section {
  display: flex;
  gap: 12px;
  padding: 20px;
  background: #FFFFFF;
  border-bottom: 4px solid #000000;
}

.filter-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: bold;
  background: #E0E0E0;
  color: #000000;
  border: 3px solid #000000;
  box-shadow: 3px 3px 0px #000000;
  cursor: pointer;
  text-transform: uppercase;
  transition: all 0.05s;
}

.filter-btn:hover {
  background: #FFFFFF;
  transform: translate(1px, 1px);
  box-shadow: 2px 2px 0px #000000;
}

.filter-btn.active {
  background: #FFFF00;
  box-shadow: 4px 4px 0px #000000;
  font-weight: bold;
}

.filter-btn.active:hover {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0px #000000;
}
```

#### Todo List

```css
#todo-list {
  list-style: none;
  padding: 0;
  margin: 0;
  background: #FFFFFF;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 3px solid #000000;
  border-bottom: none;
  background: #FFFFFF;
  box-shadow: 3px 3px 0px #000000;
  transition: all 0.05s;
}

.todo-item:last-child {
  border-bottom: 3px solid #000000;
}

.todo-item:hover {
  transform: translate(1px, 1px);
  box-shadow: 2px 2px 0px #000000;
}

.todo-item.completed .todo-text {
  text-decoration: line-through;
  color: #999999;
}

.todo-checkbox {
  width: 20px;
  height: 20px;
  border: 3px solid #000000;
  cursor: pointer;
  accent-color: #FFFF00;
}

.todo-text {
  flex: 1;
  font-size: 16px;
  color: #000000;
  word-break: break-word;
}

.delete-btn {
  padding: 6px 12px;
  font-size: 14px;
  font-weight: bold;
  background: #FF1493;
  color: #FFFFFF;
  border: 3px solid #000000;
  box-shadow: 2px 2px 0px #000000;
  cursor: pointer;
  transition: all 0.05s;
}

.delete-btn:hover {
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0px #000000;
}

.delete-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 0px 0px 0px #000000;
}
```

#### Summary Footer

```css
#summary-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #FFFFFF;
  border-top: 4px solid #000000;
  font-weight: bold;
  color: #000000;
}

#summary-count {
  font-size: 16px;
  font-weight: bold;
}

#clear-completed-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: bold;
  background: #FF1493;
  color: #FFFFFF;
  border: 3px solid #000000;
  box-shadow: 3px 3px 0px #000000;
  cursor: pointer;
  text-transform: uppercase;
  transition: all 0.05s;
}

#clear-completed-btn:hover {
  transform: translate(1px, 1px);
  box-shadow: 2px 2px 0px #000000;
}

#clear-completed-btn.hidden {
  display: none;
}
```

#### Storage Error Banner

```css
#storage-error-banner {
  background: #FF1493;
  color: #FFFFFF;
  border: 4px solid #000000;
  padding: 16px;
  margin: 12px;
  font-weight: bold;
  box-shadow: 4px 4px 0px #000000;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

#storage-error-banner.hidden {
  display: none;
}
```

### Interaction Feedback

- **Button press**: On click, buttons translate down by 2–4px and shadow reduces, creating a "pressed" effect
- **Hover**: Slight upward translation (1–2px) and shadow adjustment for tactile feedback
- **Active state**: Bright yellow background for active filter buttons; hot pink for delete/error states
- **Disabled state**: Light gray background with reduced shadow

### Accessibility with Neobrutalism

- **High contrast**: Black text on white, bright yellow, and hot pink backgrounds ensure WCAG AA compliance
- **No color-only differentiation**: Completed items use strikethrough text + gray color, not just color
- **Clear focus states**: Thick borders and shadows provide clear visual feedback for keyboard navigation
- **Bold typography**: Larger, bolder text improves readability

---

## Data Models

### `TodoItem`

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Unique identifier. Generated via `crypto.randomUUID()` (with `Date.now()` fallback). |
| `text` | `string` | Task description. 1–500 characters. Stored as-is; truncated only at display time. |
| `completed` | `boolean` | `false` when created; toggled by checkbox. |
| `createdAt` | `number` | Unix timestamp (ms) at creation time. Used for newest-first sort. |

### `AppState` (in-memory, not persisted)

| Field | Type | Description |
|---|---|---|
| `items` | `TodoItem[]` | Master list, sorted newest-first. |
| `filter` | `'all' \| 'active' \| 'completed'` | Currently active filter. Defaults to `'all'` on load. |

### `localStorage` Schema

Key: `todolist-app-data`  
Value: JSON-serialized `TodoItem[]`

```json
[
  {
    "id": "abc123",
    "text": "Beli susu",
    "completed": false,
    "createdAt": 1700000000000
  }
]
```

On load, if `JSON.parse` throws or the result is not an array, the corrupt data is deleted and the app starts with an empty list.

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Valid task addition grows the list

*For any* todo list state and any non-empty, non-whitespace-only task text of ≤ 500 characters, adding that task SHALL result in the todo list containing exactly one more item than before, and the new item SHALL appear at the head of the list (newest-first).

**Validates: Requirements 1.2, 1.3, 2.1**

---

### Property 2: Whitespace and empty inputs are rejected

*For any* string composed entirely of whitespace characters (including the empty string), attempting to add it as a task SHALL be rejected — the todo list SHALL remain unchanged and an error message SHALL be displayed.

**Validates: Requirements 1.5**

---

### Property 3: Over-length inputs are rejected

*For any* string whose length exceeds 500 characters, attempting to add it as a task SHALL be rejected — the todo list SHALL remain unchanged and an error message SHALL be displayed.

**Validates: Requirements 1.7**

---

### Property 4: Toggle completion is a round-trip (idempotent inverse)

*For any* todo item, toggling its `completed` status twice SHALL return it to its original `completed` value. That is, `toggle(toggle(item)).completed === item.completed`.

**Validates: Requirements 3.2, 3.3**

---

### Property 5: Filter correctness

*For any* todo list and any filter value `f ∈ { 'all', 'active', 'completed' }`, every item in the filtered result SHALL satisfy the filter predicate, and no item that satisfies the predicate SHALL be absent from the result.

- `'all'` → all items pass
- `'active'` → only items where `completed === false`
- `'completed'` → only items where `completed === true`

**Validates: Requirements 5.3, 5.4, 5.5**

---

### Property 6: Summary count equals active item count

*For any* todo list state, the displayed summary count N SHALL equal the number of items in the list where `completed === false`.

**Validates: Requirements 8.2, 8.3**

---

### Property 7: LocalStorage serialization round-trip

*For any* array of `TodoItem` objects, serializing it to localStorage and then deserializing it SHALL produce an array that is deeply equal to the original (same ids, texts, completed flags, and createdAt values).

**Validates: Requirements 6.1, 6.2**

---

### Property 8: Bulk delete removes exactly the completed items

*For any* todo list containing at least one completed item, executing "clear completed" SHALL remove all items where `completed === true` and SHALL leave all items where `completed === false` unchanged (same ids, same order).

**Validates: Requirements 7.4**

---

## Error Handling

| Scenario | Detection | Response |
|---|---|---|
| Empty / whitespace input | `Validator.validate()` returns `{ valid: false }` | Show inline error message; prevent add; clear error when user types |
| Input > 500 chars | `Validator.validate()` returns `{ valid: false }` | Show inline error with character limit info; prevent add |
| `localStorage.setItem` throws (e.g., storage quota exceeded) | `try/catch` in `Storage.save()` | Show persistent error banner; item remains in in-memory state |
| `localStorage.getItem` returns corrupt JSON | `try/catch` around `JSON.parse` in `Storage.load()` | Delete corrupt key, show one-time warning, start with empty list |
| `localStorage.getItem` returns non-array | Type check after parse in `Storage.load()` | Same as corrupt JSON path |
| Bulk delete `localStorage.setItem` fails | `try/catch` in `Storage.save()` after bulk delete | Show error; restore deleted items to in-memory state |

### Error Message Display

- **Inline errors** (input validation): shown in `#error-msg` below the input field; auto-cleared when the user starts typing.
- **Storage errors**: shown in a dismissible `#storage-error-banner` at the top of the app.
- Errors are never silently swallowed.

---

## Testing Strategy

### Unit Tests (example-based)

Use a lightweight test runner (e.g., [uvu](https://github.com/lukeed/uvu) or plain `console.assert` scripts) to cover:

- `Validator.validate('')` → invalid
- `Validator.validate('   ')` → invalid
- `Validator.validate('a'.repeat(501))` → invalid
- `Validator.validate('Buy milk')` → valid
- `Storage.load()` with missing key → returns `[]`
- `Storage.load()` with corrupt JSON → returns `[]`, clears key
- `Storage.load()` with non-array JSON → returns `[]`, clears key
- Filter function with mixed list → correct subsets
- Summary count with 0, 1, N active items

### Property-Based Tests

Use **[fast-check](https://github.com/dubzzz/fast-check)** (JavaScript PBT library) with a minimum of **100 iterations per property**.

Each test is tagged with a comment in the format:
`// Feature: todolist-app, Property {N}: {property_text}`

| Property | Generator Strategy |
|---|---|
| P1: Valid addition grows list | `fc.array(todoItemArb)` × `fc.string({ minLength: 1 }).filter(s => s.trim().length > 0 && s.length <= 500)` |
| P2: Whitespace rejected | `fc.string().map(s => s.replace(/\S/g, ' '))` (all-whitespace strings) |
| P3: Over-length rejected | `fc.string({ minLength: 501 })` |
| P4: Toggle round-trip | `fc.record({ ...todoItemArb })` |
| P5: Filter correctness | `fc.array(todoItemArb)` × `fc.constantFrom('all', 'active', 'completed')` |
| P6: Summary count | `fc.array(todoItemArb)` |
| P7: localStorage round-trip | `fc.array(todoItemArb)` |
| P8: Bulk delete | `fc.array(todoItemArb).filter(arr => arr.some(i => i.completed))` |

### Integration / Smoke Tests

- App loads in browser with empty localStorage → renders empty state message
- App loads with pre-seeded localStorage → renders correct items
- Full add → complete → delete flow via DOM interaction (can use Playwright or manual checklist)

### Accessibility

- All interactive elements have accessible labels (`aria-label` on icon buttons)
- Checkbox labels are associated via `<label>` or `aria-label`
- Color is not the sole differentiator for completed state (strikethrough text is also used)
- Keyboard navigation: Enter submits the input; Tab moves between controls
