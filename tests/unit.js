/**
 * Unit tests for the Storage module (Task 3).
 *
 * Run with:  node tests/unit.js
 *
 * Uses plain console.assert — no dependencies required.
 * The Storage module is tested via its injectable `_store` property,
 * which allows us to substitute a simple in-memory object for localStorage.
 */

'use strict';

/* --------------------------------------------------------------------------
   Minimal in-memory localStorage polyfill for Node.js
   -------------------------------------------------------------------------- */

function makeStore() {
  var data = {};
  return {
    getItem: function (key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem: function (key, value) {
      data[key] = String(value);
    },
    removeItem: function (key) {
      delete data[key];
    },
    clear: function () {
      data = {};
    },
    _data: function () { return data; },
  };
}

/* --------------------------------------------------------------------------
   Load the Storage namespace from app.js.
   We use a small shim so the module-level `typeof localStorage` check
   in `_store` initialisation doesn't crash in Node.
   -------------------------------------------------------------------------- */

// Provide a stub global so the `typeof localStorage !== 'undefined'` guard
// in app.js evaluates to false (null) — we will override _store per test.
global.localStorage = undefined;
// app.js references `document` at the bottom; stub it out.
global.document = { addEventListener: function () {} };
// app.js references `crypto` inside State.addItem; stub it.
// In Node 24 `crypto` is a read-only getter, so use defineProperty.
try {
  Object.defineProperty(global, 'crypto', {
    value: { randomUUID: function () { return 'test-id'; } },
    writable: true,
    configurable: true,
  });
} catch (e) {
  // Already defined and non-configurable — Node's built-in crypto is fine.
}

// Load app.js — all namespaces (State, Storage, …) become globals.
// Because app.js uses `const` at the top level inside a module scope,
// we evaluate it in the current context via the `vm` module so the
// declared names are accessible here.
var vm = require('vm');
var fs = require('fs');
var path = require('path');
var appSrc = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
// Strip 'use strict' so `const` declarations land on the vm context (global).
var src = appSrc.replace(/^'use strict';?\s*/m, '');
vm.runInThisContext(src);

/* --------------------------------------------------------------------------
   Test helpers
   -------------------------------------------------------------------------- */

var passed = 0;
var failed = 0;

function test(description, fn) {
  try {
    fn();
    console.log('  ✓ ' + description);
    passed++;
  } catch (e) {
    console.error('  ✗ ' + description);
    console.error('    ' + e.message);
    failed++;
  }
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message || 'Assertion failed');
  }
}

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/* --------------------------------------------------------------------------
   Validator.validate() tests (Task 8.1)
   -------------------------------------------------------------------------- */

console.log('\nValidator.validate()');

test('8.1a — empty string returns { valid: false, error: ... }', function () {
  var result = Validator.validate('');
  assert(result.valid === false, 'empty string should be invalid');
  assert(typeof result.error === 'string' && result.error.length > 0, 'should have error message');
});

test('8.1b — whitespace-only string returns { valid: false, error: ... }', function () {
  var result = Validator.validate('   \t\n  ');
  assert(result.valid === false, 'whitespace-only string should be invalid');
  assert(typeof result.error === 'string' && result.error.length > 0, 'should have error message');
});

test('8.1c — 501-character string returns { valid: false, error: ... }', function () {
  var longStr = '';
  for (var i = 0; i < 501; i++) {
    longStr += 'a';
  }
  var result = Validator.validate(longStr);
  assert(result.valid === false, '501-char string should be invalid');
  assert(typeof result.error === 'string' && result.error.length > 0, 'should have error message');
});

test('8.1d — valid string returns { valid: true }', function () {
  var result = Validator.validate('Beli susu');
  assert(result.valid === true, 'valid string should be valid');
  assert(result.error === undefined, 'should not have error message');
});

test('8.1e — exactly 500-character string returns { valid: true }', function () {
  var str500 = '';
  for (var i = 0; i < 500; i++) {
    str500 += 'x';
  }
  var result = Validator.validate(str500);
  assert(result.valid === true, '500-char string should be valid');
  assert(result.error === undefined, 'should not have error message');
});

/* --------------------------------------------------------------------------
   Storage.load() tests (Task 8.2)
   -------------------------------------------------------------------------- */

console.log('\nStorage.load()');

test('8.2a — missing key returns { items: [], hasWarning: false }', function () {
  var store = makeStore();
  Storage._store = store;

  var result = Storage.load();
  assert(Array.isArray(result.items), 'result.items should be an array');
  assert(result.items.length === 0, 'result.items should be empty');
  assert(result.hasWarning === false, 'result.hasWarning should be false');
});

test('8.2b — valid JSON array is returned with hasWarning: false', function () {
  var store = makeStore();
  var items = [
    { id: '1', text: 'Beli susu', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Cuci piring', completed: true, createdAt: 1700000001000 },
  ];
  store.setItem('todolist-app-data', JSON.stringify(items));
  Storage._store = store;

  var result = Storage.load();
  assert(deepEqual(result.items, items), 'result.items should equal the stored items');
  assert(result.hasWarning === false, 'result.hasWarning should be false');
});

test('8.2c — corrupt JSON deletes key and returns { items: [], hasWarning: true }', function () {
  var store = makeStore();
  store.setItem('todolist-app-data', '{not valid json{{');
  Storage._store = store;

  var result = Storage.load();
  assert(Array.isArray(result.items), 'result.items should be an array');
  assert(result.items.length === 0, 'result.items should be empty');
  assert(result.hasWarning === true, 'result.hasWarning should be true');
  assert(store.getItem('todolist-app-data') === null, 'corrupt key should be deleted');
});

test('8.2d — non-array JSON (object) deletes key and returns { items: [], hasWarning: true }', function () {
  var store = makeStore();
  store.setItem('todolist-app-data', JSON.stringify({ id: '1', text: 'oops' }));
  Storage._store = store;

  var result = Storage.load();
  assert(Array.isArray(result.items), 'result.items should be an array');
  assert(result.items.length === 0, 'result.items should be empty');
  assert(result.hasWarning === true, 'result.hasWarning should be true');
  assert(store.getItem('todolist-app-data') === null, 'non-array key should be deleted');
});

test('8.2e — non-array JSON (number) deletes key and returns { items: [], hasWarning: true }', function () {
  var store = makeStore();
  store.setItem('todolist-app-data', '42');
  Storage._store = store;

  var result = Storage.load();
  assert(result.items.length === 0, 'result.items should be empty');
  assert(result.hasWarning === true, 'result.hasWarning should be true');
  assert(store.getItem('todolist-app-data') === null, 'non-array key should be deleted');
});

test('8.2f — non-array JSON (null) deletes key and returns { items: [], hasWarning: true }', function () {
  var store = makeStore();
  store.setItem('todolist-app-data', 'null');
  Storage._store = store;

  var result = Storage.load();
  assert(result.items.length === 0, 'result.items should be empty');
  assert(result.hasWarning === true, 'result.hasWarning should be true');
  assert(store.getItem('todolist-app-data') === null, 'null key should be deleted');
});

/* --------------------------------------------------------------------------
   Storage.save() tests (Task 8.3)
   -------------------------------------------------------------------------- */

console.log('\nStorage.save()');

test('8.3a — saves items and returns { ok: true }', function () {
  var store = makeStore();
  Storage._store = store;
  var items = [{ id: '1', text: 'Test', completed: false, createdAt: 1700000000000 }];

  var result = Storage.save(items);
  assert(result.ok === true, 'result.ok should be true');
  assert(result.error === undefined, 'result.error should be undefined on success');

  var stored = JSON.parse(store.getItem('todolist-app-data'));
  assert(deepEqual(stored, items), 'stored value should equal the saved items');
});

test('8.3b — saves empty array and returns { ok: true }', function () {
  var store = makeStore();
  Storage._store = store;

  var result = Storage.save([]);
  assert(result.ok === true, 'result.ok should be true');

  var stored = JSON.parse(store.getItem('todolist-app-data'));
  assert(Array.isArray(stored) && stored.length === 0, 'stored value should be []');
});

test('8.3c — returns { ok: false, error } when setItem throws', function () {
  var store = makeStore();
  store.setItem = function () {
    throw new Error('QuotaExceededError');
  };
  Storage._store = store;

  var result = Storage.save([{ id: '1', text: 'x', completed: false, createdAt: 0 }]);
  assert(result.ok === false, 'result.ok should be false');
  assert(typeof result.error === 'string' && result.error.length > 0,
    'result.error should be a non-empty string');
});

test('8.3d — round-trip: save then load returns identical items', function () {
  var store = makeStore();
  Storage._store = store;
  var items = [
    { id: 'abc', text: 'Beli susu', completed: false, createdAt: 1700000000000 },
    { id: 'def', text: 'Cuci piring', completed: true, createdAt: 1700000001000 },
  ];

  Storage.save(items);
  var result = Storage.load();
  assert(deepEqual(result.items, items), 'loaded items should deeply equal saved items');
  assert(result.hasWarning === false, 'hasWarning should be false for valid data');
});

/* --------------------------------------------------------------------------
   State.getFiltered() tests (Task 8.4)
   -------------------------------------------------------------------------- */

console.log('\nState.getFiltered()');

test('8.4a — "all" filter returns all items', function () {
  State.items = [
    { id: '1', text: 'Task 1', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: true, createdAt: 1700000001000 },
    { id: '3', text: 'Task 3', completed: false, createdAt: 1700000002000 },
  ];
  State.filter = 'all';

  var filtered = State.getFiltered();
  assert(filtered.length === 3, 'should return all 3 items');
  assert(deepEqual(filtered, State.items), 'should return a copy of all items');
});

test('8.4b — "active" filter returns only incomplete items', function () {
  State.items = [
    { id: '1', text: 'Task 1', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: true, createdAt: 1700000001000 },
    { id: '3', text: 'Task 3', completed: false, createdAt: 1700000002000 },
  ];
  State.filter = 'active';

  var filtered = State.getFiltered();
  assert(filtered.length === 2, 'should return 2 active items');
  assert(filtered[0].id === '1', 'first item should be id 1');
  assert(filtered[1].id === '3', 'second item should be id 3');
  assert(filtered.every(function (item) { return item.completed === false; }),
    'all items should be incomplete');
});

test('8.4c — "completed" filter returns only complete items', function () {
  State.items = [
    { id: '1', text: 'Task 1', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: true, createdAt: 1700000001000 },
    { id: '3', text: 'Task 3', completed: true, createdAt: 1700000002000 },
  ];
  State.filter = 'completed';

  var filtered = State.getFiltered();
  assert(filtered.length === 2, 'should return 2 completed items');
  assert(filtered[0].id === '2', 'first item should be id 2');
  assert(filtered[1].id === '3', 'second item should be id 3');
  assert(filtered.every(function (item) { return item.completed === true; }),
    'all items should be complete');
});

test('8.4d — "active" filter returns empty array when all items are completed', function () {
  State.items = [
    { id: '1', text: 'Task 1', completed: true, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: true, createdAt: 1700000001000 },
  ];
  State.filter = 'active';

  var filtered = State.getFiltered();
  assert(filtered.length === 0, 'should return empty array');
});

test('8.4e — "completed" filter returns empty array when no items are completed', function () {
  State.items = [
    { id: '1', text: 'Task 1', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: false, createdAt: 1700000001000 },
  ];
  State.filter = 'completed';

  var filtered = State.getFiltered();
  assert(filtered.length === 0, 'should return empty array');
});

/* --------------------------------------------------------------------------
   State.clearCompleted() tests (Task 8.5)
   -------------------------------------------------------------------------- */

console.log('\nState.clearCompleted()');

test('8.5a — removes all completed items, leaves active items unchanged', function () {
  State.items = [
    { id: '1', text: 'Task 1', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: true, createdAt: 1700000001000 },
    { id: '3', text: 'Task 3', completed: false, createdAt: 1700000002000 },
    { id: '4', text: 'Task 4', completed: true, createdAt: 1700000003000 },
  ];

  State.clearCompleted();

  assert(State.items.length === 2, 'should have 2 items remaining');
  assert(State.items[0].id === '1', 'first item should be id 1');
  assert(State.items[1].id === '3', 'second item should be id 3');
  assert(State.items.every(function (item) { return item.completed === false; }),
    'all remaining items should be incomplete');
});

test('8.5b — clears all items when all are completed', function () {
  State.items = [
    { id: '1', text: 'Task 1', completed: true, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: true, createdAt: 1700000001000 },
  ];

  State.clearCompleted();

  assert(State.items.length === 0, 'should have 0 items remaining');
});

test('8.5c — does nothing when no items are completed', function () {
  State.items = [
    { id: '1', text: 'Task 1', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: false, createdAt: 1700000001000 },
  ];

  State.clearCompleted();

  assert(State.items.length === 2, 'should still have 2 items');
  assert(State.items[0].id === '1', 'first item should be id 1');
  assert(State.items[1].id === '2', 'second item should be id 2');
});

/* --------------------------------------------------------------------------
   Summary count logic tests (Task 8.6)
   -------------------------------------------------------------------------- */

console.log('\nSummary count logic');

test('8.6a — 0 active items displays "0 tugas tersisa"', function () {
  var summaryText = '';
  var mockSummary = {
    textContent: '',
    set textContent(val) { summaryText = val; },
    get textContent() { return summaryText; },
  };
  var mockDoc = {
    getElementById: function (id) {
      if (id === 'summary-count') return mockSummary;
      return null;
    },
  };
  global.document = mockDoc;

  var items = [
    { id: '1', text: 'Task 1', completed: true, createdAt: 1700000000000 },
  ];
  Renderer.renderSummary(items);

  assert(summaryText === '0 tugas tersisa', 'should show 0 incomplete items');
});

test('8.6b — 1 active item displays "1 tugas tersisa"', function () {
  var summaryText = '';
  var mockSummary = {
    textContent: '',
    set textContent(val) { summaryText = val; },
    get textContent() { return summaryText; },
  };
  var mockDoc = {
    getElementById: function (id) {
      if (id === 'summary-count') return mockSummary;
      return null;
    },
  };
  global.document = mockDoc;

  var items = [
    { id: '1', text: 'Task 1', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: true, createdAt: 1700000001000 },
  ];
  Renderer.renderSummary(items);

  assert(summaryText === '1 tugas tersisa', 'should show 1 incomplete item');
});

test('8.6c — N active items displays "N tugas tersisa"', function () {
  var summaryText = '';
  var mockSummary = {
    textContent: '',
    set textContent(val) { summaryText = val; },
    get textContent() { return summaryText; },
  };
  var mockDoc = {
    getElementById: function (id) {
      if (id === 'summary-count') return mockSummary;
      return null;
    },
  };
  global.document = mockDoc;

  var items = [
    { id: '1', text: 'Task 1', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Task 2', completed: false, createdAt: 1700000001000 },
    { id: '3', text: 'Task 3', completed: false, createdAt: 1700000002000 },
    { id: '4', text: 'Task 4', completed: true, createdAt: 1700000003000 },
  ];
  Renderer.renderSummary(items);

  assert(summaryText === '3 tugas tersisa', 'should show 3 incomplete items');
});

/* --------------------------------------------------------------------------
   Summary
   -------------------------------------------------------------------------- */

console.log('\n' + (failed === 0 ? '✓' : '✗') +
  ' ' + passed + ' passed, ' + failed + ' failed\n');

if (failed > 0) {
  process.exit(1);
}
