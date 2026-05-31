/**
 * Property-Based Tests (PBT) for TodoList App
 *
 * Run with:  node tests/pbt.js
 *
 * Uses fast-check for property-based testing with minimum 100 iterations per property.
 * Each property is tagged with the requirement it validates.
 *
 * Properties tested:
 *   P1: Valid task addition grows the list
 *   P2: Whitespace and empty inputs are rejected
 *   P3: Over-length inputs are rejected
 *   P4: Toggle completion is a round-trip (idempotent inverse)
 *   P5: Filter correctness
 *   P6: Summary count equals active item count
 *   P7: localStorage serialization round-trip
 *   P8: Bulk delete removes exactly the completed items
 */

'use strict';

/* --------------------------------------------------------------------------
   Setup: Load fast-check and app.js
   -------------------------------------------------------------------------- */

var fc = require('fast-check');

// Stub globals for Node.js
global.localStorage = undefined;
global.document = { addEventListener: function () {} };

try {
  Object.defineProperty(global, 'crypto', {
    value: { randomUUID: function () { return 'test-id-' + Math.random(); } },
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
   In-memory localStorage polyfill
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
  };
}

/* --------------------------------------------------------------------------
   Arbitraries (generators) for property-based testing
   -------------------------------------------------------------------------- */

/**
 * Generate a valid TodoItem object.
 * @type {fc.Arbitrary<{id: string, text: string, completed: boolean, createdAt: number}>}
 */
var todoItemArb = fc.record({
  id: fc.uuid(),
  text: fc.string({ minLength: 1, maxLength: 500 }).filter(function (s) {
    return s.trim().length > 0;
  }),
  completed: fc.boolean(),
  createdAt: fc.integer({ min: 0, max: Date.now() }),
});

/**
 * Generate a valid task text (non-empty, non-whitespace, ≤ 500 chars).
 * @type {fc.Arbitrary<string>}
 */
var validTaskTextArb = fc.string({ minLength: 1, maxLength: 500 }).filter(function (s) {
  return s.trim().length > 0;
});

/**
 * Generate a whitespace-only string (including empty string).
 * @type {fc.Arbitrary<string>}
 */
var whitespaceOnlyArb = fc.oneof(
  fc.constant(''),
  fc.string({ minLength: 1, maxLength: 100 }).map(function (s) {
    return s.replace(/\S/g, ' ');
  })
);

/**
 * Generate a string longer than 500 characters.
 * @type {fc.Arbitrary<string>}
 */
var overLengthArb = fc.string({ minLength: 501, maxLength: 1000 });

/**
 * Generate an array of TodoItems.
 * @type {fc.Arbitrary<Array>}
 */
var todoListArb = fc.array(todoItemArb, { minLength: 0, maxLength: 50 });

/**
 * Generate a filter value.
 * @type {fc.Arbitrary<string>}
 */
var filterArb = fc.constantFrom('all', 'active', 'completed');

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

function deepEqual(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/* --------------------------------------------------------------------------
   Property 1: Valid task addition grows the list
   
   For any todo list state and any non-empty, non-whitespace-only task text
   of ≤ 500 characters, adding that task SHALL result in the todo list
   containing exactly one more item than before, and the new item SHALL
   appear at the head of the list (newest-first).
   
   **Validates: Requirements 1.2, 1.3, 2.1**
   -------------------------------------------------------------------------- */

console.log('\n9.1 Property 1: Valid task addition grows the list');

test('P1: Adding valid task increases list size by 1 and appears at head', function () {
  fc.assert(
    fc.property(
      todoListArb,
      validTaskTextArb,
      function (initialItems, taskText) {
        // Setup
        State.items = initialItems.slice();
        var initialLength = State.items.length;

        // Action
        State.addItem(taskText);

        // Verify
        if (State.items.length !== initialLength + 1) {
          throw new Error(
            'Expected list length ' + (initialLength + 1) +
            ' but got ' + State.items.length
          );
        }

        if (State.items[0].text !== taskText) {
          throw new Error(
            'Expected new item at head with text "' + taskText +
            '" but got "' + State.items[0].text + '"'
          );
        }

        if (State.items[0].completed !== false) {
          throw new Error('Expected new item to have completed === false');
        }
      }
    ),
    { numRuns: 100 }
  );
});

/* --------------------------------------------------------------------------
   Property 2: Whitespace and empty inputs are rejected
   
   For any string composed entirely of whitespace characters (including the
   empty string), attempting to add it as a task SHALL be rejected — the
   todo list SHALL remain unchanged and an error message SHALL be displayed.
   
   **Validates: Requirements 1.5**
   -------------------------------------------------------------------------- */

console.log('\n9.2 Property 2: Whitespace and empty inputs are rejected');

test('P2: Whitespace-only inputs are rejected by validator', function () {
  fc.assert(
    fc.property(
      whitespaceOnlyArb,
      function (whitespaceText) {
        var result = Validator.validate(whitespaceText);

        if (result.valid !== false) {
          throw new Error(
            'Expected whitespace-only text "' + whitespaceText +
            '" to be invalid, but got valid: ' + result.valid
          );
        }

        if (typeof result.error !== 'string' || result.error.length === 0) {
          throw new Error('Expected error message for whitespace-only input');
        }
      }
    ),
    { numRuns: 100 }
  );
});

/* --------------------------------------------------------------------------
   Property 3: Over-length inputs are rejected
   
   For any string whose length exceeds 500 characters, attempting to add it
   as a task SHALL be rejected — the todo list SHALL remain unchanged and an
   error message SHALL be displayed.
   
   **Validates: Requirements 1.7**
   -------------------------------------------------------------------------- */

console.log('\n9.3 Property 3: Over-length inputs are rejected');

test('P3: Over-length inputs (>500 chars) are rejected by validator', function () {
  fc.assert(
    fc.property(
      overLengthArb,
      function (longText) {
        if (longText.length <= 500) {
          throw new Error('Generated text should be > 500 chars');
        }

        var result = Validator.validate(longText);

        if (result.valid !== false) {
          throw new Error(
            'Expected over-length text (length ' + longText.length +
            ') to be invalid, but got valid: ' + result.valid
          );
        }

        if (typeof result.error !== 'string' || result.error.length === 0) {
          throw new Error('Expected error message for over-length input');
        }
      }
    ),
    { numRuns: 100 }
  );
});

/* --------------------------------------------------------------------------
   Property 4: Toggle completion is a round-trip (idempotent inverse)
   
   For any todo item, toggling its `completed` status twice SHALL return it
   to its original `completed` value. That is,
   toggle(toggle(item)).completed === item.completed.
   
   **Validates: Requirements 3.2, 3.3**
   -------------------------------------------------------------------------- */

console.log('\n9.4 Property 4: Toggle completion is a round-trip');

test('P4: Toggling completed status twice returns to original state', function () {
  fc.assert(
    fc.property(
      todoItemArb,
      function (item) {
        // Setup
        State.items = [item];
        var originalCompleted = State.items[0].completed;

        // Action: toggle once
        State.toggleItem(item.id);
        var afterFirstToggle = State.items[0].completed;

        // Verify first toggle changed the state
        if (afterFirstToggle === originalCompleted) {
          throw new Error(
            'First toggle should change completed from ' + originalCompleted +
            ' to ' + !originalCompleted
          );
        }

        // Action: toggle again
        State.toggleItem(item.id);
        var afterSecondToggle = State.items[0].completed;

        // Verify second toggle returns to original
        if (afterSecondToggle !== originalCompleted) {
          throw new Error(
            'After two toggles, completed should be ' + originalCompleted +
            ' but got ' + afterSecondToggle
          );
        }
      }
    ),
    { numRuns: 100 }
  );
});

/* --------------------------------------------------------------------------
   Property 5: Filter correctness
   
   For any todo list and any filter value f ∈ { 'all', 'active', 'completed' },
   every item in the filtered result SHALL satisfy the filter predicate, and
   no item that satisfies the predicate SHALL be absent from the result.
   
   **Validates: Requirements 5.3, 5.4, 5.5**
   -------------------------------------------------------------------------- */

console.log('\n9.5 Property 5: Filter correctness');

test('P5: Filtered results satisfy filter predicates', function () {
  fc.assert(
    fc.property(
      todoListArb,
      filterArb,
      function (items, filter) {
        // Setup
        State.items = items;
        State.filter = filter;

        // Action
        var filtered = State.getFiltered();

        // Verify based on filter
        if (filter === 'all') {
          if (filtered.length !== items.length) {
            throw new Error(
              'Filter "all" should return all items: expected ' + items.length +
              ' but got ' + filtered.length
            );
          }
        } else if (filter === 'active') {
          // All filtered items should have completed === false
          for (var i = 0; i < filtered.length; i++) {
            if (filtered[i].completed !== false) {
              throw new Error(
                'Filter "active" returned item with completed === true'
              );
            }
          }
          // Count of active items should match
          var expectedActive = items.filter(function (item) {
            return item.completed === false;
          }).length;
          if (filtered.length !== expectedActive) {
            throw new Error(
              'Filter "active" should return ' + expectedActive +
              ' items but got ' + filtered.length
            );
          }
        } else if (filter === 'completed') {
          // All filtered items should have completed === true
          for (var j = 0; j < filtered.length; j++) {
            if (filtered[j].completed !== true) {
              throw new Error(
                'Filter "completed" returned item with completed === false'
              );
            }
          }
          // Count of completed items should match
          var expectedCompleted = items.filter(function (item) {
            return item.completed === true;
          }).length;
          if (filtered.length !== expectedCompleted) {
            throw new Error(
              'Filter "completed" should return ' + expectedCompleted +
              ' items but got ' + filtered.length
            );
          }
        }
      }
    ),
    { numRuns: 100 }
  );
});

/* --------------------------------------------------------------------------
   Property 6: Summary count equals active item count
   
   For any todo list state, the displayed summary count N SHALL equal the
   number of items in the list where `completed === false`.
   
   **Validates: Requirements 8.2, 8.3**
   -------------------------------------------------------------------------- */

console.log('\n9.6 Property 6: Summary count equals active item count');

test('P6: Summary count matches number of active (incomplete) items', function () {
  fc.assert(
    fc.property(
      todoListArb,
      function (items) {
        // Setup
        State.items = items;

        // Count active items
        var activeCount = items.filter(function (item) {
          return item.completed === false;
        }).length;

        // Mock the DOM element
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

        // Action: render summary
        Renderer.renderSummary(items);

        // Verify: extract count from rendered text
        var match = summaryText.match(/^(\d+)/);
        if (!match) {
          throw new Error('Could not extract count from summary text: ' + summaryText);
        }
        var displayedCount = parseInt(match[1], 10);

        if (displayedCount !== activeCount) {
          throw new Error(
            'Summary count should be ' + activeCount +
            ' but displayed ' + displayedCount
          );
        }
      }
    ),
    { numRuns: 100 }
  );
});

/* --------------------------------------------------------------------------
   Property 7: localStorage serialization round-trip
   
   For any array of TodoItem objects, serializing it to localStorage and then
   deserializing it SHALL produce an array that is deeply equal to the
   original (same ids, texts, completed flags, and createdAt values).
   
   **Validates: Requirements 6.1, 6.2**
   -------------------------------------------------------------------------- */

console.log('\n9.7 Property 7: localStorage serialization round-trip');

test('P7: Serialization and deserialization preserve data exactly', function () {
  fc.assert(
    fc.property(
      todoListArb,
      function (items) {
        // Setup
        var store = makeStore();
        Storage._store = store;

        // Action: save items
        var saveResult = Storage.save(items);
        if (!saveResult.ok) {
          throw new Error('Storage.save() failed: ' + saveResult.error);
        }

        // Action: load items
        var loadResult = Storage.load();
        if (loadResult.hasWarning) {
          throw new Error('Storage.load() returned hasWarning: true');
        }

        // Verify: loaded items deeply equal original items
        if (!deepEqual(loadResult.items, items)) {
          throw new Error(
            'Loaded items do not deeply equal original items.\n' +
            'Original: ' + JSON.stringify(items) + '\n' +
            'Loaded: ' + JSON.stringify(loadResult.items)
          );
        }
      }
    ),
    { numRuns: 100 }
  );
});

/* --------------------------------------------------------------------------
   Property 8: Bulk delete removes exactly the completed items
   
   For any todo list containing at least one completed item, executing
   "clear completed" SHALL remove all items where `completed === true` and
   SHALL leave all items where `completed === false` unchanged (same ids,
   same order).
   
   **Validates: Requirements 7.4**
   -------------------------------------------------------------------------- */

console.log('\n9.8 Property 8: Bulk delete removes exactly the completed items');

test('P8: Clear completed removes only completed items, preserves active items', function () {
  fc.assert(
    fc.property(
      todoListArb.filter(function (items) {
        return items.some(function (item) { return item.completed === true; });
      }),
      function (items) {
        // Setup
        State.items = items.slice();
        var activeItemsBefore = items.filter(function (item) {
          return item.completed === false;
        });

        // Action
        State.clearCompleted();

        // Verify: all remaining items are active
        for (var i = 0; i < State.items.length; i++) {
          if (State.items[i].completed !== false) {
            throw new Error(
              'After clearCompleted(), found item with completed === true'
            );
          }
        }

        // Verify: count of remaining items matches count of active items before
        if (State.items.length !== activeItemsBefore.length) {
          throw new Error(
            'Expected ' + activeItemsBefore.length +
            ' active items to remain, but got ' + State.items.length
          );
        }

        // Verify: active items are preserved in order
        for (var j = 0; j < activeItemsBefore.length; j++) {
          if (State.items[j].id !== activeItemsBefore[j].id) {
            throw new Error(
              'Active item at index ' + j +
              ' changed: expected id ' + activeItemsBefore[j].id +
              ' but got ' + State.items[j].id
            );
          }
        }
      }
    ),
    { numRuns: 100 }
  );
});

/* --------------------------------------------------------------------------
   Summary
   -------------------------------------------------------------------------- */

console.log('\n' + (failed === 0 ? '✓' : '✗') +
  ' ' + passed + ' passed, ' + failed + ' failed\n');

if (failed > 0) {
  process.exit(1);
}
