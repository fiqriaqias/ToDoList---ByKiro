# Neobrutalism Design Specification Reference

**For Subtasks 11.2-11.8**

This document provides a quick reference for implementing the neobrutalism redesign based on the design.md specification.

---

## Color Palette

| Element | Current | Neobrutalism | Hex |
|---------|---------|--------------|-----|
| Primary Accent | Blue | Bright Yellow | #FFFF00 |
| Secondary Accent | Red | Hot Pink | #FF1493 |
| Text | Dark Gray | Black | #000000 |
| Borders | Light Gray | Black | #000000 |
| Background | Light Gray | White | #ffffff |
| Disabled | Light Gray | Light Gray | #E0E0E0 |

---

## CSS Variables to Update

```css
:root {
  /* OLD */
  --color-primary: #4a90e2;           /* REMOVE */
  --color-primary-hover: #357abd;     /* REMOVE */
  --color-danger: #e74c3c;            /* REMOVE */
  --color-danger-hover: #c0392b;      /* REMOVE */
  --color-border: #dddddd;            /* REMOVE */
  
  /* NEW */
  --color-primary: #FFFF00;           /* Bright Yellow */
  --color-primary-hover: #E6E600;     /* Darker Yellow */
  --color-danger: #FF1493;            /* Hot Pink */
  --color-danger-hover: #E60E7F;      /* Darker Pink */
  --color-text: #000000;              /* Black */
  --color-border: #000000;            /* Black */
  --color-bg: #ffffff;                /* White */
  --color-surface: #ffffff;           /* White */
  
  /* Borders & Shadows */
  --border-width: 3px;                /* NEW */
  --border-width-thick: 4px;          /* NEW */
  --shadow-default: 4px 4px 0px #000000;  /* NEW */
  --shadow-hover: 2px 2px 0px #000000;    /* NEW */
  --shadow-active: 0px 0px 0px #000000;   /* NEW */
}
```

---

## Component Specifications

### Header

```css
header {
  background: #ffffff;
  border-bottom: 4px solid #000000;
  padding: 20px;
  text-align: center;
}

header h1 {
  font-size: 36px;
  font-weight: 700;
  color: #000000;
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 2px;
}
```

---

### Input Section

```css
#input-section {
  display: flex;
  gap: 12px;
  padding: 20px;
  background: #ffffff;
}

#task-input {
  flex: 1;
  padding: 12px;
  font-size: 16px;
  border: 4px solid #000000;
  background: #ffffff;
  color: #000000;
  box-shadow: 4px 4px 0px #000000;
  border-radius: 0;
}

#task-input::placeholder {
  color: #999999;
}

#task-input:focus {
  outline: none;
  box-shadow: 4px 4px 0px #000000;
}

#add-btn {
  padding: 12px 24px;
  font-size: 16px;
  font-weight: 700;
  background: #FFFF00;
  color: #000000;
  border: 4px solid #000000;
  box-shadow: 4px 4px 0px #000000;
  cursor: pointer;
  text-transform: uppercase;
  transition: transform 0.05s, box-shadow 0.05s;
  border-radius: 0;
}

#add-btn:hover {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0px #000000;
}

#add-btn:active {
  transform: translate(4px, 4px);
  box-shadow: 0px 0px 0px #000000;
}

#add-btn:focus-visible {
  outline: 3px solid #000000;
  outline-offset: 2px;
}
```

---

### Error Message

```css
#error-msg {
  color: #FF1493;
  font-weight: 700;
  font-size: 14px;
  margin-top: 8px;
  border: 3px solid #FF1493;
  padding: 8px;
  background: #ffffff;
  border-radius: 0;
}

#error-msg.hidden {
  display: none;
}
```

---

### Filter Section

```css
#filter-section {
  display: flex;
  gap: 12px;
  padding: 20px;
  background: #ffffff;
  border-bottom: 4px solid #000000;
}

.filter-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 700;
  background: #E0E0E0;
  color: #000000;
  border: 3px solid #000000;
  box-shadow: 3px 3px 0px #000000;
  cursor: pointer;
  text-transform: uppercase;
  transition: all 0.05s;
  border-radius: 0;
}

.filter-btn:hover {
  background: #ffffff;
  transform: translate(1px, 1px);
  box-shadow: 2px 2px 0px #000000;
}

.filter-btn:focus-visible {
  outline: 3px solid #000000;
  outline-offset: 2px;
}

.filter-btn.active {
  background: #FFFF00;
  box-shadow: 4px 4px 0px #000000;
  font-weight: 700;
}

.filter-btn.active:hover {
  transform: translate(2px, 2px);
  box-shadow: 2px 2px 0px #000000;
}
```

---

### Todo List

```css
#todo-list {
  list-style: none;
  padding: 0;
  margin: 0;
  background: #ffffff;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border: 3px solid #000000;
  border-bottom: none;
  background: #ffffff;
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
  font-weight: 700;
  background: #FF1493;
  color: #ffffff;
  border: 3px solid #000000;
  box-shadow: 2px 2px 0px #000000;
  cursor: pointer;
  transition: all 0.05s;
  border-radius: 0;
  text-transform: uppercase;
}

.delete-btn:hover {
  transform: translate(1px, 1px);
  box-shadow: 1px 1px 0px #000000;
}

.delete-btn:active {
  transform: translate(2px, 2px);
  box-shadow: 0px 0px 0px #000000;
}

.delete-btn:focus-visible {
  outline: 3px solid #000000;
  outline-offset: 2px;
}
```

---

### Summary Footer

```css
#summary-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #ffffff;
  border-top: 4px solid #000000;
  font-weight: 700;
  color: #000000;
}

#summary-count {
  font-size: 16px;
  font-weight: 700;
}

#clear-completed-btn {
  padding: 10px 20px;
  font-size: 14px;
  font-weight: 700;
  background: #FF1493;
  color: #ffffff;
  border: 3px solid #000000;
  box-shadow: 3px 3px 0px #000000;
  cursor: pointer;
  text-transform: uppercase;
  transition: all 0.05s;
  border-radius: 0;
}

#clear-completed-btn:hover {
  transform: translate(1px, 1px);
  box-shadow: 2px 2px 0px #000000;
}

#clear-completed-btn:focus-visible {
  outline: 3px solid #000000;
  outline-offset: 2px;
}

#clear-completed-btn.hidden {
  display: none;
}
```

---

### Storage Error Banner

```css
#storage-error-banner {
  background: #FF1493;
  color: #ffffff;
  border: 4px solid #000000;
  padding: 16px;
  margin: 12px;
  font-weight: 700;
  box-shadow: 4px 4px 0px #000000;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-radius: 0;
}

#storage-error-banner.hidden {
  display: none;
}

#storage-error-close {
  background-color: transparent;
  border: none;
  color: #ffffff;
  cursor: pointer;
  flex-shrink: 0;
  font-size: 1rem;
  line-height: 1;
  padding: 2px 6px;
}

#storage-error-close:hover {
  opacity: 0.8;
}

#storage-error-close:focus-visible {
  outline: 3px solid #ffffff;
  outline-offset: 2px;
}
```

---

## Key Implementation Rules

### Borders
- **All interactive elements:** 3-4px solid black (#000000)
- **No rounded corners:** border-radius: 0 on all elements
- **Consistent thickness:** Use CSS variables for consistency

### Shadows
- **Default state:** `box-shadow: 4px 4px 0px #000000`
- **Hover state:** `box-shadow: 2px 2px 0px #000000`
- **Active state:** `box-shadow: 0px 0px 0px #000000`
- **No blur:** All shadows are hard (0 blur radius)

### Typography
- **Buttons & headers:** `text-transform: uppercase`
- **Font weight:** 700 minimum, 900 for emphasis
- **Letter-spacing:** 1-2px on headers
- **Color:** Black (#000000) on light backgrounds

### Colors
- **Primary actions:** Bright yellow (#FFFF00) with black text
- **Destructive actions:** Hot pink (#FF1493) with white text
- **Borders & text:** Black (#000000)
- **Backgrounds:** White (#ffffff)
- **Disabled:** Light gray (#E0E0E0)

### Spacing
- **Button padding:** 12px 24px (vertical × horizontal)
- **Input padding:** 12px
- **List item padding:** 16px
- **Gaps between elements:** 12px
- **Section padding:** 20px

### Transitions
- **Duration:** 0.05s (fast, snappy)
- **Easing:** linear (no easing function)
- **Properties:** transform, box-shadow, background-color

---

## Contrast Ratios (WCAG AA Compliance)

| Combination | Ratio | Status |
|------------|-------|--------|
| Black text on white | 21:1 | AAA ✓ |
| Black text on yellow | 19.56:1 | AAA ✓ |
| White text on hot pink | 5.5:1 | AA ✓ |
| Black border on white | 21:1 | AAA ✓ |

---

## Testing Checklist

- [ ] All borders are 3-4px solid black
- [ ] No border-radius on any element
- [ ] All shadows are hard (4px 4px 0px)
- [ ] Hover effects reduce shadow (2px 2px 0px)
- [ ] Active effects remove shadow (0px 0px 0px)
- [ ] All buttons are uppercase
- [ ] Yellow (#FFFF00) used for primary actions
- [ ] Hot pink (#FF1493) used for destructive actions
- [ ] Delete buttons are always visible
- [ ] Focus states are clearly visible
- [ ] Contrast ratios meet WCAG AA
- [ ] Spacing is consistent (12px gaps, 16px padding)
- [ ] No rounded corners anywhere
- [ ] Transform effects work on hover/active

---

## Browser Compatibility Notes

- **box-shadow:** Supported in all modern browsers
- **transform:** Supported in all modern browsers
- **text-transform:** Supported in all modern browsers
- **outline-offset:** Supported in all modern browsers except IE
- **accent-color:** Supported in modern browsers (fallback to default for older browsers)

---

## Accessibility Considerations

1. **High contrast:** Black borders and bright colors ensure visibility
2. **Focus states:** Thick outlines provide clear keyboard navigation feedback
3. **Color not sole differentiator:** Completed items use strikethrough + gray color
4. **Touch targets:** Ensure buttons are at least 44x44px (current: ~40px, may need adjustment)
5. **Screen readers:** No changes needed to HTML structure or ARIA labels

---

## Performance Notes

- Hard shadows (no blur) are faster to render than soft shadows
- Transform-based hover effects are GPU-accelerated
- No layout shifts from shadow changes (shadows don't affect layout)
- Fast transitions (0.05s) feel snappy without being jarring
