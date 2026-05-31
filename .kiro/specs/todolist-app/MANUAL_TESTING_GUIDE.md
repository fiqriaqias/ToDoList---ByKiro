# Manual Testing Guide for Task 10

This guide provides step-by-step instructions for manually testing the TodoList app in a browser to verify all integration and accessibility requirements.

---

## Prerequisites

- A modern web browser (Chrome, Firefox, Safari, or Edge)
- The TodoList app running locally (open `index.html` in browser)
- Browser DevTools (F12 or right-click → Inspect)
- Optional: Screen reader (NVDA for Windows, JAWS, or VoiceOver for Mac)

---

## Test 10.1: Empty localStorage

### Objective
Verify that the app loads correctly with empty localStorage, showing an empty-state message and "0 tugas tersisa" summary.

### Steps

1. **Clear localStorage:**
   - Open DevTools (F12)
   - Go to Application → Storage → localStorage
   - Right-click on the domain and select "Clear All"
   - Or manually delete the `todolist-app-data` key

2. **Refresh the page:**
   - Press F5 or Ctrl+R to refresh

3. **Verify empty state:**
   - ✅ The todo list should display: "Tidak ada tugas untuk filter ini."
   - ✅ The summary should read: "0 tugas tersisa"
   - ✅ The "Hapus Selesai" button should be hidden
   - ✅ The input field should be empty and ready for input

4. **Verify localStorage:**
   - Open DevTools → Application → Storage → localStorage
   - Confirm `todolist-app-data` key is either missing or empty

### Expected Result
✅ PASS - Empty state displays correctly with "0 tugas tersisa"

---

## Test 10.2: Pre-seeded localStorage

### Objective
Verify that the app loads correctly with pre-existing data in localStorage, displaying items with correct visual states.

### Steps

1. **Set up test data:**
   - Open DevTools (F12)
   - Go to Application → Storage → localStorage
   - Click on the domain to edit
   - Create or edit the `todolist-app-data` key with this value:
   ```json
   [
     {"id":"item-1","text":"Beli susu","completed":false,"createdAt":1700000000000},
     {"id":"item-2","text":"Bersihkan rumah","completed":true,"createdAt":1699999999000},
     {"id":"item-3","text":"Belajar JavaScript","completed":false,"createdAt":1699999998000}
   ]
   ```

2. **Refresh the page:**
   - Press F5 or Ctrl+R to refresh

3. **Verify items render:**
   - ✅ Three items should appear in the list
   - ✅ Items should be in order: "Beli susu", "Bersihkan rumah", "Belajar JavaScript"

4. **Verify visual states:**
   - ✅ "Beli susu" (incomplete) - normal text, no strikethrough
   - ✅ "Bersihkan rumah" (completed) - gray text with strikethrough
   - ✅ "Belajar JavaScript" (incomplete) - normal text, no strikethrough

5. **Verify summary:**
   - ✅ Summary should read: "2 tugas tersisa" (2 incomplete items)

6. **Verify clear button:**
   - ✅ "Hapus Selesai" button should be visible (because there's 1 completed item)

### Expected Result
✅ PASS - All items render with correct visual states and summary

---

## Test 10.3: Full Workflow (Add → Complete → Delete)

### Objective
Verify the complete workflow: adding a task, marking it complete, and deleting it.

### Part A: Add a Task

1. **Type in the input field:**
   - Click on the input field (placeholder: "Tambahkan tugas baru...")
   - Type: "Beli susu"

2. **Submit via button:**
   - Click the "Tambah" button
   - ✅ Task should appear at the top of the list
   - ✅ Input field should be cleared
   - ✅ Summary should update to "1 tugas tersisa"

3. **Add another task via Enter key:**
   - Type: "Bersihkan rumah"
   - Press Enter key
   - ✅ Task should appear at the top of the list
   - ✅ Input field should be cleared
   - ✅ Summary should update to "2 tugas tersisa"

### Part B: Mark Task Complete

1. **Toggle first task:**
   - Click the checkbox next to "Beli susu"
   - ✅ Checkbox should be checked
   - ✅ Text should have strikethrough
   - ✅ Text color should change to gray
   - ✅ Summary should update to "1 tugas tersisa"

2. **Toggle second task:**
   - Click the checkbox next to "Bersihkan rumah"
   - ✅ Checkbox should be checked
   - ✅ Text should have strikethrough
   - ✅ Summary should update to "0 tugas tersisa"

3. **Verify clear button:**
   - ✅ "Hapus Selesai" button should now be visible

### Part C: Delete Tasks

1. **Delete first task:**
   - Hover over "Beli susu" (completed)
   - Click the delete button (✕)
   - ✅ Task should disappear from list
   - ✅ Summary should still show "0 tugas tersisa"

2. **Delete second task:**
   - Hover over "Bersihkan rumah" (completed)
   - Click the delete button (✕)
   - ✅ Task should disappear from list
   - ✅ Empty-state message should appear
   - ✅ "Hapus Selesai" button should hide

### Part D: Verify Persistence

1. **Refresh the page:**
   - Press F5 or Ctrl+R
   - ✅ List should be empty
   - ✅ Summary should show "0 tugas tersisa"

2. **Verify localStorage:**
   - Open DevTools → Application → Storage → localStorage
   - ✅ `todolist-app-data` should be an empty array `[]`

### Expected Result
✅ PASS - Full workflow works correctly with persistence

---

## Test 10.4: Accessibility Labels

### Objective
Verify that all interactive elements have proper accessible labels.

### Part A: Inspect HTML Structure

1. **Open DevTools:**
   - Press F12

2. **Inspect input field:**
   - Right-click on input field → Inspect
   - ✅ Should see `<label for="task-input" class="sr-only">Tambahkan tugas baru</label>`
   - ✅ Should see `aria-describedby="error-msg"`

3. **Inspect add button:**
   - Right-click on "Tambah" button → Inspect
   - ✅ Should see visible text "Tambah"

4. **Inspect delete button:**
   - Add a task first
   - Right-click on delete button (✕) → Inspect
   - ✅ Should see `aria-label="Hapus tugas"`

5. **Inspect filter buttons:**
   - Right-click on "Semua" button → Inspect
   - ✅ Should see visible text "Semua"
   - ✅ Should see `data-filter="all"`

6. **Inspect todo list:**
   - Right-click on todo list → Inspect
   - ✅ Should see `aria-label="Daftar tugas"`
   - ✅ Should see `aria-live="polite"`

7. **Inspect summary:**
   - Right-click on summary text → Inspect
   - ✅ Should see `aria-live="polite"`

8. **Inspect error message:**
   - Right-click on error message area → Inspect
   - ✅ Should see `role="alert"`
   - ✅ Should see `aria-live="polite"`

### Part B: Screen Reader Test (Optional)

1. **Enable screen reader:**
   - Windows: NVDA (free) or JAWS
   - Mac: VoiceOver (built-in)

2. **Navigate with screen reader:**
   - Tab through all elements
   - ✅ Each element should be announced with its label
   - ✅ Button purposes should be clear

3. **Test dynamic updates:**
   - Add a task
   - ✅ Screen reader should announce the new item
   - ✅ Summary update should be announced

### Expected Result
✅ PASS - All interactive elements have proper accessible labels

---

## Test 10.5: Keyboard Navigation

### Objective
Verify that the app is fully navigable via keyboard.

### Part A: Tab Navigation

1. **Start fresh:**
   - Clear localStorage and refresh page
   - Click somewhere outside the app to reset focus

2. **Tab through elements:**
   - Press Tab repeatedly and verify focus moves through:
     1. Input field (#task-input)
     2. Add button (#add-btn)
     3. Filter buttons (Semua, Aktif, Selesai)
     4. Todo list items (if any)
     5. Clear completed button (if visible)
     6. Storage error close button (if visible)

3. **Verify focus indicators:**
   - ✅ Each focused element should have a visible outline
   - ✅ Outline color should match element type (blue for primary, red for danger)
   - ✅ Outline should be visible and clear

### Part B: Shift+Tab Backward Navigation

1. **Tab to a button:**
   - Press Tab several times to reach a button

2. **Navigate backward:**
   - Press Shift+Tab repeatedly
   - ✅ Focus should move backward through elements

### Part C: Enter Key Submission

1. **Focus on input field:**
   - Press Tab until input field is focused
   - ✅ Input field should have focus indicator

2. **Type a task:**
   - Type: "Test task"

3. **Submit with Enter:**
   - Press Enter key
   - ✅ Task should be added to list
   - ✅ Input field should be cleared
   - ✅ Focus should remain on input field

4. **Verify with button:**
   - Type: "Another task"
   - Press Tab to move to "Tambah" button
   - Press Enter
   - ✅ Task should be added
   - ✅ Focus should move to button

### Part D: Checkbox Navigation

1. **Add a task:**
   - Type "Test" and press Enter

2. **Tab to checkbox:**
   - Press Tab until checkbox is focused
   - ✅ Checkbox should have focus indicator

3. **Toggle with Space:**
   - Press Space key
   - ✅ Checkbox should toggle
   - ✅ Task should show strikethrough

4. **Tab to delete button:**
   - Press Tab to move to delete button
   - ✅ Delete button should have focus indicator

5. **Delete with Enter:**
   - Press Enter
   - ✅ Task should be deleted

### Part E: Filter Navigation

1. **Tab to filter buttons:**
   - Press Tab until a filter button is focused
   - ✅ Button should have focus indicator

2. **Switch filters with Enter:**
   - Add multiple tasks with different completion states
   - Press Enter on "Aktif" filter
   - ✅ Only incomplete tasks should show
   - Press Enter on "Selesai" filter
   - ✅ Only completed tasks should show
   - Press Enter on "Semua" filter
   - ✅ All tasks should show

### Expected Result
✅ PASS - Full keyboard navigation works correctly

---

## Test: Error Handling

### Objective
Verify that validation errors are displayed and cleared correctly.

### Steps

1. **Empty input:**
   - Click input field
   - Click "Tambah" button without typing
   - ✅ Error message should appear: "Tugas tidak boleh kosong atau hanya berisi spasi."

2. **Whitespace-only input:**
   - Type "     " (spaces only)
   - Click "Tambah" button
   - ✅ Same error message should appear

3. **Clear error by typing:**
   - Type "Valid task"
   - ✅ Error message should disappear
   - Click "Tambah" button
   - ✅ Task should be added

4. **Over-length input:**
   - Type 501 characters (or paste a long string)
   - Click "Tambah" button
   - ✅ Error message should appear: "Tugas tidak boleh melebihi 500 karakter."

### Expected Result
✅ PASS - Error handling works correctly

---

## Test: Filter Functionality

### Objective
Verify that all filters work correctly.

### Steps

1. **Set up test data:**
   - Add "Task 1" (incomplete)
   - Add "Task 2" (incomplete)
   - Add "Task 3" (incomplete)
   - Mark "Task 2" as complete
   - Mark "Task 3" as complete

2. **Test "Semua" filter:**
   - Click "Semua" button
   - ✅ All 3 tasks should show
   - ✅ Button should have active styling

3. **Test "Aktif" filter:**
   - Click "Aktif" button
   - ✅ Only "Task 1" should show
   - ✅ Button should have active styling
   - ✅ Summary should show "1 tugas tersisa"

4. **Test "Selesai" filter:**
   - Click "Selesai" button
   - ✅ Only "Task 2" and "Task 3" should show
   - ✅ Button should have active styling
   - ✅ Summary should show "1 tugas tersisa" (still counting active items)

5. **Test empty filter:**
   - Delete all incomplete tasks
   - Click "Aktif" filter
   - ✅ Empty-state message should show: "Tidak ada tugas untuk filter ini."

### Expected Result
✅ PASS - All filters work correctly

---

## Test: Clear Completed

### Objective
Verify that the "Hapus Selesai" button works correctly.

### Steps

1. **Set up test data:**
   - Add "Task 1" (incomplete)
   - Add "Task 2" (complete)
   - Add "Task 3" (complete)

2. **Verify button visibility:**
   - ✅ "Hapus Selesai" button should be visible

3. **Click clear button:**
   - Click "Hapus Selesai" button
   - ✅ Confirmation dialog should appear: "Hapus semua tugas yang sudah selesai?"

4. **Confirm deletion:**
   - Click "OK" in confirmation dialog
   - ✅ "Task 2" and "Task 3" should be deleted
   - ✅ Only "Task 1" should remain
   - ✅ Summary should show "1 tugas tersisa"
   - ✅ "Hapus Selesai" button should hide

5. **Test cancel:**
   - Mark "Task 1" as complete
   - Click "Hapus Selesai" button
   - Click "Cancel" in confirmation dialog
   - ✅ Task should remain
   - ✅ Summary should show "0 tugas tersisa"

### Expected Result
✅ PASS - Clear completed works correctly

---

## Test: Responsive Design

### Objective
Verify that the app works correctly on different screen sizes.

### Steps

1. **Desktop view (1200px+):**
   - Open DevTools (F12)
   - Click device toolbar icon
   - Select "Responsive Design Mode"
   - Set width to 1200px
   - ✅ Layout should be clean and readable
   - ✅ All elements should be visible

2. **Tablet view (768px):**
   - Set width to 768px
   - ✅ Layout should adapt
   - ✅ All elements should be accessible

3. **Mobile view (375px):**
   - Set width to 375px
   - ✅ Input and button should stack vertically
   - ✅ Filter buttons should wrap if needed
   - ✅ All elements should be touchable (large enough)

### Expected Result
✅ PASS - Responsive design works correctly

---

## Test: Data Persistence

### Objective
Verify that data persists correctly across page reloads.

### Steps

1. **Add tasks:**
   - Add "Task 1"
   - Add "Task 2"
   - Mark "Task 1" as complete

2. **Verify localStorage:**
   - Open DevTools → Application → Storage → localStorage
   - ✅ `todolist-app-data` should contain both tasks
   - ✅ "Task 1" should have `"completed": true`
   - ✅ "Task 2" should have `"completed": false`

3. **Refresh page:**
   - Press F5 or Ctrl+R
   - ✅ Both tasks should still be visible
   - ✅ "Task 1" should still be marked complete
   - ✅ Summary should show "1 tugas tersisa"

4. **Close and reopen:**
   - Close the browser tab
   - Reopen the app
   - ✅ Tasks should still be there

### Expected Result
✅ PASS - Data persists correctly

---

## Accessibility Checklist

Use this checklist to verify accessibility compliance:

- [ ] All buttons have visible text or aria-labels
- [ ] All form inputs have associated labels
- [ ] Focus indicators are visible for keyboard users
- [ ] Tab order is logical and meaningful
- [ ] All interactive elements are keyboard accessible
- [ ] Color is not the only way to convey information
- [ ] Text has sufficient contrast (4.5:1 for normal text)
- [ ] Dynamic content updates are announced
- [ ] Error messages are clear and helpful
- [ ] No keyboard traps
- [ ] Screen reader announces all content correctly

---

## Summary

After completing all tests, verify:

- ✅ All 5 subtasks pass
- ✅ All integration tests pass
- ✅ All accessibility requirements are met
- ✅ Keyboard navigation works fully
- ✅ Data persists correctly
- ✅ App works on different screen sizes

**If all tests pass, Task 10 is complete!**

---

## Troubleshooting

### Issue: Tasks don't appear after adding
- **Solution:** Check browser console for errors (F12 → Console)
- **Solution:** Verify localStorage is not full (quota exceeded)
- **Solution:** Clear localStorage and try again

### Issue: Keyboard navigation doesn't work
- **Solution:** Make sure you're using Tab key, not arrow keys
- **Solution:** Check that focus is visible (may need to enable in browser settings)
- **Solution:** Try a different browser

### Issue: Screen reader doesn't announce updates
- **Solution:** Verify aria-live attributes are present
- **Solution:** Try a different screen reader
- **Solution:** Check browser console for JavaScript errors

### Issue: Styles don't look right
- **Solution:** Clear browser cache (Ctrl+Shift+Delete)
- **Solution:** Hard refresh (Ctrl+Shift+R)
- **Solution:** Check that style.css is loading (DevTools → Network tab)

---

**Last Updated:** 2024  
**Test Framework:** Manual browser testing  
**Accessibility Standard:** WCAG 2.1 Level AA
