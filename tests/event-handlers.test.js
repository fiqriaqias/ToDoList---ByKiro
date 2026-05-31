/**
 * Integration tests for EventHandlers module (Task 6).
 *
 * Run with:  node tests/event-handlers.test.js
 *
 * Tests the event handler wiring and the unidirectional data flow:
 *   User Action → State mutation → Storage.save() → Renderer re-render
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
   Setup globals for Node.js
   -------------------------------------------------------------------------- */

global.localStorage = undefined;
global.document = { addEventListener: function () {} };
try {
  Object.defineProperty(global, 'crypto', {
    value: { randomUUID: function () { return 'test-id'; } },
    writable: true,
    configurable: true,
  });
} catch (e) {
  // Already defined
}

// Load app.js
var vm = require('vm');
var fs = require('fs');
var path = require('path');
var appSrc = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8');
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
   Mock DOM for EventHandlers testing
   -------------------------------------------------------------------------- */

function createMockDOM() {
  var state = {
    taskInputValue: '',
    addBtnClicked: false,
    errorMsg: '',
    errorHidden: true,
    todoListHTML: '',
    summaryText: '0 tugas tersisa',
    clearBtnHidden: true,
    storageErrorMsg: '',
    storageErrorHidden: true,
    filterActive: 'all',
    listeners: {},
  };

  var mockElements = {
    'task-input': {
      value: '',
      addEventListener: function (event, handler) {
        if (!state.listeners[event]) state.listeners[event] = [];
        state.listeners[event].push({ element: 'task-input', handler: handler });
      },
    },
    'add-btn': {
      addEventListener: function (event, handler) {
        if (!state.listeners[event]) state.listeners[event] = [];
        state.listeners[event].push({ element: 'add-btn', handler: handler });
      },
    },
    'error-msg': {
      textContent: '',
      classList: {
        remove: function (cls) {
          if (cls === 'hidden') state.errorHidden = false;
        },
        add: function (cls) {
          if (cls === 'hidden') state.errorHidden = true;
        },
      },
    },
    'todo-list': {
      innerHTML: '',
      appendChild: function (el) {},
      addEventListener: function (event, handler) {
        if (!state.listeners[event]) state.listeners[event] = [];
        state.listeners[event].push({ element: 'todo-list', handler: handler });
      },
    },
    'summary-count': {
      textContent: '0 tugas tersisa',
    },
    'clear-completed-btn': {
      classList: {
        remove: function (cls) {
          if (cls === 'hidden') state.clearBtnHidden = false;
        },
        add: function (cls) {
          if (cls === 'hidden') state.clearBtnHidden = true;
        },
      },
      addEventListener: function (event, handler) {
        if (!state.listeners[event]) state.listeners[event] = [];
        state.listeners[event].push({ element: 'clear-completed-btn', handler: handler });
      },
    },
    'storage-error-banner': {
      classList: {
        remove: function (cls) {
          if (cls === 'hidden') state.storageErrorHidden = false;
        },
        add: function (cls) {
          if (cls === 'hidden') state.storageErrorHidden = true;
        },
      },
    },
    'storage-error-msg': {
      textContent: '',
    },
    'storage-error-close': {
      addEventListener: function (event, handler) {
        if (!state.listeners[event]) state.listeners[event] = [];
        state.listeners[event].push({ element: 'storage-error-close', handler: handler });
      },
    },
  };

  var filterBtns = [
    {
      getAttribute: function (attr) { return attr === 'data-filter' ? 'all' : null; },
      classList: { add: function () {}, remove: function () {} },
      addEventListener: function (event, handler) {
        if (!state.listeners[event]) state.listeners[event] = [];
        state.listeners[event].push({ element: 'filter-btn-all', handler: handler });
      },
    },
    {
      getAttribute: function (attr) { return attr === 'data-filter' ? 'active' : null; },
      classList: { add: function () {}, remove: function () {} },
      addEventListener: function (event, handler) {
        if (!state.listeners[event]) state.listeners[event] = [];
        state.listeners[event].push({ element: 'filter-btn-active', handler: handler });
      },
    },
    {
      getAttribute: function (attr) { return attr === 'data-filter' ? 'completed' : null; },
      classList: { add: function () {}, remove: function () {} },
      addEventListener: function (event, handler) {
        if (!state.listeners[event]) state.listeners[event] = [];
        state.listeners[event].push({ element: 'filter-btn-completed', handler: handler });
      },
    },
  ];

  var mockDoc = {
    getElementById: function (id) {
      return mockElements[id] || null;
    },
    querySelectorAll: function (selector) {
      if (selector === '.filter-btn') return filterBtns;
      return [];
    },
    createElement: function (tag) {
      return {
        tagName: tag,
        className: '',
        textContent: '',
        children: [],
        attributes: {},
        appendChild: function (el) { this.children.push(el); },
        setAttribute: function (key, val) { this.attributes[key] = val; },
        getAttribute: function (key) { return this.attributes[key]; },
      };
    },
  };

  return { state: state, mockDoc: mockDoc, mockElements: mockElements, filterBtns: filterBtns };
}

/* --------------------------------------------------------------------------
   EventHandlers tests
   -------------------------------------------------------------------------- */

console.log('\nEventHandlers.init() — 6.1: Add task');

test('6.1a — valid task is added to state and storage', function () {
  var store = makeStore();
  Storage._store = store;
  State.items = [];
  State.filter = 'all';

  var mock = createMockDOM();
  global.document = mock.mockDoc;

  // Initialize event handlers
  EventHandlers.init();

  // Simulate user input
  mock.mockElements['task-input'].value = 'Test task';

  // Trigger click event on add button
  var clickHandlers = mock.state.listeners['click'] || [];
  var addBtnHandler = clickHandlers.find(function (h) { return h.element === 'add-btn'; });
  if (addBtnHandler) {
    addBtnHandler.handler();
  }

  // Verify state was updated
  assert(State.items.length === 1, 'State should have 1 item');
  assert(State.items[0].text === 'Test task', 'Item text should be "Test task"');

  // Verify storage was saved
  var stored = JSON.parse(store.getItem('todolist-app-data'));
  assert(stored.length === 1, 'Storage should have 1 item');
  assert(stored[0].text === 'Test task', 'Stored item text should be "Test task"');

  // Verify input was cleared
  assert(mock.mockElements['task-input'].value === '', 'Input should be cleared');
});

test('6.1b — empty input shows error', function () {
  var store = makeStore();
  Storage._store = store;
  State.items = [];
  State.filter = 'all';

  var mock = createMockDOM();
  global.document = mock.mockDoc;

  EventHandlers.init();

  // Simulate empty input
  mock.mockElements['task-input'].value = '';

  // Trigger click event
  var clickHandlers = mock.state.listeners['click'] || [];
  var addBtnHandler = clickHandlers.find(function (h) { return h.element === 'add-btn'; });
  if (addBtnHandler) {
    addBtnHandler.handler();
  }

  // Verify error was shown
  assert(!mock.state.errorHidden, 'Error should be visible');
  assert(mock.mockElements['error-msg'].textContent !== '', 'Error message should be set');

  // Verify state was not updated
  assert(State.items.length === 0, 'State should still be empty');
});

test('6.1c — Enter key triggers add task', function () {
  var store = makeStore();
  Storage._store = store;
  State.items = [];
  State.filter = 'all';

  var mock = createMockDOM();
  global.document = mock.mockDoc;

  EventHandlers.init();

  // Simulate user input
  mock.mockElements['task-input'].value = 'Test task';

  // Trigger Enter key event
  var keypressHandlers = mock.state.listeners['keypress'] || [];
  var inputHandler = keypressHandlers.find(function (h) { return h.element === 'task-input'; });
  if (inputHandler) {
    inputHandler.handler({ key: 'Enter' });
  }

  // Verify task was added
  assert(State.items.length === 1, 'State should have 1 item');
  assert(State.items[0].text === 'Test task', 'Item text should be "Test task"');
});

console.log('\nEventHandlers.init() — 6.2: Clear error on input');

test('6.2a — error is cleared when user types', function () {
  var store = makeStore();
  Storage._store = store;
  State.items = [];
  State.filter = 'all';

  var mock = createMockDOM();
  global.document = mock.mockDoc;

  // Set error first
  mock.mockElements['error-msg'].textContent = 'Some error';
  mock.state.errorHidden = false;

  EventHandlers.init();

  // Trigger input event
  var inputHandlers = mock.state.listeners['input'] || [];
  var inputHandler = inputHandlers.find(function (h) { return h.element === 'task-input'; });
  if (inputHandler) {
    inputHandler.handler();
  }

  // Verify error was cleared
  assert(mock.state.errorHidden, 'Error should be hidden');
  assert(mock.mockElements['error-msg'].textContent === '', 'Error message should be cleared');
});

console.log('\nEventHandlers.init() — 6.3: Toggle checkbox');

test('6.3a — checkbox toggle updates state and storage', function () {
  var store = makeStore();
  Storage._store = store;
  State.items = [
    { id: 'test-id', text: 'Test task', completed: false, createdAt: 1700000000000 },
  ];
  State.filter = 'all';
  Storage.save(State.items);

  var mock = createMockDOM();
  global.document = mock.mockDoc;

  EventHandlers.init();

  // Simulate checkbox change event
  var changeHandlers = mock.state.listeners['change'] || [];
  var checkboxHandler = changeHandlers.find(function (h) { return h.element === 'todo-list'; });
  if (checkboxHandler) {
    var mockCheckbox = {
      classList: { contains: function (cls) { return cls === 'todo-checkbox'; } },
      closest: function () {
        return {
          getAttribute: function (attr) { return attr === 'data-id' ? 'test-id' : null; },
        };
      },
    };
    checkboxHandler.handler({ target: mockCheckbox });
  }

  // Verify state was updated
  assert(State.items[0].completed === true, 'Item should be marked as completed');

  // Verify storage was saved
  var stored = JSON.parse(store.getItem('todolist-app-data'));
  assert(stored[0].completed === true, 'Stored item should be marked as completed');
});

console.log('\nEventHandlers.init() — 6.4: Delete item');

test('6.4a — delete button removes item from state and storage', function () {
  var store = makeStore();
  Storage._store = store;
  State.items = [
    { id: 'test-id', text: 'Test task', completed: false, createdAt: 1700000000000 },
  ];
  State.filter = 'all';
  Storage.save(State.items);

  var mock = createMockDOM();
  global.document = mock.mockDoc;

  EventHandlers.init();

  // Simulate delete button click
  var clickHandlers = mock.state.listeners['click'] || [];
  var deleteHandler = clickHandlers.find(function (h) { return h.element === 'todo-list'; });
  if (deleteHandler) {
    var mockDeleteBtn = {
      classList: { contains: function (cls) { return cls === 'delete-btn'; } },
      closest: function () {
        return {
          getAttribute: function (attr) { return attr === 'data-id' ? 'test-id' : null; },
        };
      },
    };
    deleteHandler.handler({ target: mockDeleteBtn });
  }

  // Verify state was updated
  assert(State.items.length === 0, 'Item should be deleted from state');

  // Verify storage was saved
  var stored = JSON.parse(store.getItem('todolist-app-data'));
  assert(stored.length === 0, 'Item should be deleted from storage');
});

console.log('\nEventHandlers.init() — 6.5: Filter buttons');

test('6.5a — filter button click updates state and filter', function () {
  var store = makeStore();
  Storage._store = store;
  State.items = [
    { id: '1', text: 'Active task', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Completed task', completed: true, createdAt: 1700000001000 },
  ];
  State.filter = 'all';

  var mock = createMockDOM();
  global.document = mock.mockDoc;

  EventHandlers.init();

  // Simulate filter button click
  var clickHandlers = mock.state.listeners['click'] || [];
  var filterHandler = clickHandlers.find(function (h) { return h.element === 'filter-btn-active'; });
  if (filterHandler) {
    filterHandler.handler();
  }

  // Verify filter was updated
  assert(State.filter === 'active', 'Filter should be set to "active"');

  // Verify getFiltered returns only active items
  var filtered = State.getFiltered();
  assert(filtered.length === 1, 'Should have 1 active item');
  assert(filtered[0].completed === false, 'Filtered item should be active');
});

console.log('\nEventHandlers.init() — 6.6: Clear completed');

test('6.6a — clear completed button removes completed items', function () {
  var store = makeStore();
  Storage._store = store;
  State.items = [
    { id: '1', text: 'Active task', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Completed task', completed: true, createdAt: 1700000001000 },
  ];
  State.filter = 'all';
  Storage.save(State.items);

  var mock = createMockDOM();
  global.document = mock.mockDoc;

  // Mock window.confirm to return true
  global.window = { confirm: function () { return true; } };

  EventHandlers.init();

  // Simulate clear completed button click
  var clickHandlers = mock.state.listeners['click'] || [];
  var clearHandler = clickHandlers.find(function (h) { return h.element === 'clear-completed-btn'; });
  if (clearHandler) {
    clearHandler.handler();
  }

  // Verify completed items were removed
  assert(State.items.length === 1, 'Should have 1 item left');
  assert(State.items[0].completed === false, 'Remaining item should be active');

  // Verify storage was saved
  var stored = JSON.parse(store.getItem('todolist-app-data'));
  assert(stored.length === 1, 'Storage should have 1 item');
  assert(stored[0].completed === false, 'Stored item should be active');
});

test('6.6b — clear completed is cancelled when user declines', function () {
  var store = makeStore();
  Storage._store = store;
  State.items = [
    { id: '1', text: 'Active task', completed: false, createdAt: 1700000000000 },
    { id: '2', text: 'Completed task', completed: true, createdAt: 1700000001000 },
  ];
  State.filter = 'all';
  Storage.save(State.items);

  var mock = createMockDOM();
  global.document = mock.mockDoc;

  // Mock window.confirm to return false
  global.window = { confirm: function () { return false; } };

  EventHandlers.init();

  // Simulate clear completed button click
  var clickHandlers = mock.state.listeners['click'] || [];
  var clearHandler = clickHandlers.find(function (h) { return h.element === 'clear-completed-btn'; });
  if (clearHandler) {
    clearHandler.handler();
  }

  // Verify items were NOT removed
  assert(State.items.length === 2, 'Should still have 2 items');
  assert(State.items[1].completed === true, 'Completed item should still be there');
});

/* --------------------------------------------------------------------------
   Summary
   -------------------------------------------------------------------------- */

console.log('\n' + (failed === 0 ? '✓' : '✗') +
  ' ' + passed + ' passed, ' + failed + ' failed\n');

if (failed > 0) {
  process.exit(1);
}
