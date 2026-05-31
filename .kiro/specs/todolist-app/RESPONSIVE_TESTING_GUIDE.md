# Responsive Design Testing Guide

## Overview

This guide provides step-by-step instructions for testing the TodoList App's responsive design across mobile, tablet, and desktop viewports.

## Quick Start

### Browser DevTools Testing

1. **Open the app**: Open `index.html` in your browser
2. **Open DevTools**: Press `F12` or `Ctrl+Shift+I` (Windows/Linux) or `Cmd+Option+I` (Mac)
3. **Toggle Device Toolbar**: Press `Ctrl+Shift+M` (Windows/Linux) or `Cmd+Shift+M` (Mac)
4. **Select viewport**: Choose from predefined devices or set custom dimensions

## Mobile Viewport Testing (≤ 600px)

### Test Devices
- iPhone SE (375px × 667px)
- iPhone 12 (390px × 844px)
- Samsung Galaxy S21 (360px × 800px)
- Custom: 375px width

### Checklist

#### Layout
- [ ] Header text is readable and appropriately sized
- [ ] Input field and button stack vertically
- [ ] Add button is full width and easily tappable
- [ ] Filter buttons wrap and center properly
- [ ] Todo items display with proper spacing
- [ ] Delete buttons are easily tappable
- [ ] Summary footer stacks vertically
- [ ] No horizontal scrolling occurs

#### Typography
- [ ] Header h1 is 24px (readable but not too large)
- [ ] Body text is 14px (readable on small screens)
- [ ] Button text is 12px (appropriately sized)
- [ ] All text is legible without zooming

#### Spacing
- [ ] Body padding is 12px 8px 32px (compact)
- [ ] Input section padding is 12px
- [ ] Filter section padding is 12px
- [ ] Todo items have 12px padding
- [ ] Gaps between elements are 6-8px

#### Touch Targets
- [ ] All buttons have minimum 40px height
- [ ] All buttons have minimum 40px width
- [ ] Checkboxes are 18px × 18px
- [ ] Input field is 44px minimum height
- [ ] Adequate spacing between touch targets

#### Borders and Shadows
- [ ] Borders are 2-3px (proportional to screen size)
- [ ] Shadows are 1-2px offset (reduced scale)
- [ ] Neobrutalism aesthetic is maintained
- [ ] All interactive elements have visible borders

#### Accessibility
- [ ] All buttons are keyboard accessible
- [ ] Tab navigation works smoothly
- [ ] Enter key submits input
- [ ] Color contrast is maintained
- [ ] Touch targets are clearly visible

### Test Interactions

1. **Add Task**
   - [ ] Type task text in input field
   - [ ] Tap "Tambah" button
   - [ ] Task appears at top of list
   - [ ] Input field clears

2. **Complete Task**
   - [ ] Tap checkbox on task
   - [ ] Task text shows strikethrough
   - [ ] Task color changes to gray
   - [ ] Summary count updates

3. **Delete Task**
   - [ ] Tap delete button (✕)
   - [ ] Task is removed from list
   - [ ] Summary count updates

4. **Filter Tasks**
   - [ ] Tap "Semua" filter
   - [ ] All tasks display
   - [ ] Tap "Aktif" filter
   - [ ] Only incomplete tasks display
   - [ ] Tap "Selesai" filter
   - [ ] Only completed tasks display

5. **Clear Completed**
   - [ ] Complete some tasks
   - [ ] "Hapus Selesai" button appears
   - [ ] Tap button
   - [ ] Confirmation dialog appears
   - [ ] Confirm deletion
   - [ ] Completed tasks are removed

## Tablet Viewport Testing (601px - 1024px)

### Test Devices
- iPad (768px × 1024px)
- iPad Mini (768px × 1024px)
- Samsung Galaxy Tab (800px × 1280px)
- Custom: 768px width

### Checklist

#### Layout
- [ ] Layout is balanced and uses screen space well
- [ ] Input row is horizontal with proper spacing
- [ ] Filter buttons are centered and readable
- [ ] Todo items display with good spacing
- [ ] Summary footer is horizontal
- [ ] App container has appropriate max-width
- [ ] No excessive whitespace

#### Typography
- [ ] Header h1 is 30px (balanced size)
- [ ] Body text is 15px (readable)
- [ ] Button text is 13px (appropriately sized)
- [ ] All text is legible without zooming

#### Spacing
- [ ] Body padding is 20px 16px 40px
- [ ] Input section padding is 16px
- [ ] Filter section padding is 16px
- [ ] Todo items have 14px padding
- [ ] Gaps between elements are 10-12px

#### Touch Targets
- [ ] All buttons have minimum 44px height
- [ ] All buttons have minimum 44px width
- [ ] Checkboxes are 20px × 20px
- [ ] Input field is 44px minimum height
- [ ] Adequate spacing between touch targets

#### Borders and Shadows
- [ ] Borders are 3px (consistent)
- [ ] Shadows are 2-3px offset
- [ ] Neobrutalism aesthetic is strong
- [ ] All interactive elements have visible borders

### Test Interactions

1. **Landscape Orientation**
   - [ ] Rotate device to landscape
   - [ ] Layout adapts properly
   - [ ] All elements remain visible
   - [ ] No horizontal scrolling

2. **All Interactions**
   - [ ] Add task works smoothly
   - [ ] Complete task works smoothly
   - [ ] Delete task works smoothly
   - [ ] Filter tasks works smoothly
   - [ ] Clear completed works smoothly

## Desktop Viewport Testing (> 1024px)

### Test Devices
- Desktop (1440px × 900px)
- Laptop (1920px × 1080px)
- Large Monitor (2560px × 1440px)
- Custom: 1440px width

### Checklist

#### Layout
- [ ] App container is centered on screen
- [ ] App container has max-width of 600px
- [ ] Layout is spacious and balanced
- [ ] All elements are properly sized
- [ ] No excessive whitespace
- [ ] Neobrutalism aesthetic is strong

#### Typography
- [ ] Header h1 is 36px (full size)
- [ ] Body text is 16px (readable)
- [ ] Button text is 14px (appropriately sized)
- [ ] All text is legible

#### Spacing
- [ ] Body padding is 24px 16px 48px
- [ ] Input section padding is 20px
- [ ] Filter section padding is 20px
- [ ] Todo items have 16px padding
- [ ] Gaps between elements are 8-12px

#### Touch Targets
- [ ] All buttons have minimum 44px height
- [ ] All buttons have minimum 44px width
- [ ] Checkboxes are 20px × 20px
- [ ] Input field is 44px minimum height

#### Borders and Shadows
- [ ] Borders are 3-4px (prominent)
- [ ] Shadows are 3-4px offset (strong)
- [ ] Neobrutalism aesthetic is very strong
- [ ] All interactive elements have visible borders

#### Hover Effects
- [ ] Buttons have smooth hover transitions
- [ ] Shadows reduce on hover
- [ ] Elements translate slightly on hover
- [ ] Active states are clearly visible

### Test Interactions

1. **Mouse Interactions**
   - [ ] Hover over buttons shows visual feedback
   - [ ] Click buttons works smoothly
   - [ ] Hover over todo items shows feedback
   - [ ] Delete button hover is clear

2. **All Interactions**
   - [ ] Add task works smoothly
   - [ ] Complete task works smoothly
   - [ ] Delete task works smoothly
   - [ ] Filter tasks works smoothly
   - [ ] Clear completed works smoothly

## Cross-Browser Testing

### Chrome/Chromium
- [ ] Responsive design works correctly
- [ ] All media queries apply properly
- [ ] Flexbox layout works as expected
- [ ] CSS variables are applied correctly

### Firefox
- [ ] Responsive design works correctly
- [ ] All media queries apply properly
- [ ] Flexbox layout works as expected
- [ ] CSS variables are applied correctly

### Safari
- [ ] Responsive design works correctly
- [ ] All media queries apply properly
- [ ] Flexbox layout works as expected
- [ ] CSS variables are applied correctly

### Edge
- [ ] Responsive design works correctly
- [ ] All media queries apply properly
- [ ] Flexbox layout works as expected
- [ ] CSS variables are applied correctly

## Accessibility Testing

### Keyboard Navigation
- [ ] Tab key moves between interactive elements
- [ ] Shift+Tab moves backward
- [ ] Enter key submits input
- [ ] Space key toggles checkboxes
- [ ] Focus indicators are visible

### Screen Reader Testing
- [ ] All buttons have accessible labels
- [ ] Form inputs have associated labels
- [ ] ARIA live regions announce updates
- [ ] Semantic HTML is used correctly
- [ ] No screen reader errors

### Color Contrast
- [ ] Black text on white background (high contrast)
- [ ] Yellow buttons have sufficient contrast
- [ ] Pink buttons have sufficient contrast
- [ ] Completed items are distinguishable
- [ ] All text meets WCAG AA standards

## Performance Testing

### Load Time
- [ ] Page loads quickly on mobile
- [ ] No layout shifts after load
- [ ] CSS is optimized
- [ ] No unnecessary reflows

### Responsiveness
- [ ] Interactions are smooth
- [ ] No lag when typing
- [ ] No lag when clicking buttons
- [ ] Animations are smooth

## Automated Testing

### Run Responsive Tests
1. Open `tests/responsive.html` in browser
2. Review test results
3. All tests should pass
4. Check console for any errors

### Test Coverage
- Viewport meta tag
- HTML structure
- CSS variables
- Responsive elements
- Accessibility features
- Touch target sizes
- Border styling
- Flexbox layout
- Color palette
- Responsive classes
- Semantic HTML
- Form elements
- ARIA attributes
- CSS custom properties

## Troubleshooting

### Issue: Horizontal Scrolling on Mobile
**Solution**: Check that `max-width: 100%` is set on mobile and no fixed widths exceed viewport

### Issue: Text Too Small on Mobile
**Solution**: Verify font sizes are 14px or larger on mobile viewport

### Issue: Buttons Not Tappable
**Solution**: Ensure all buttons have `min-height: 40px` and `min-width: 40px` on mobile

### Issue: Layout Not Stacking on Mobile
**Solution**: Check that `flex-direction: column` is set on mobile for `.input-row` and `#summary-footer`

### Issue: Shadows Not Visible
**Solution**: Verify `box-shadow` values are set correctly for each viewport

### Issue: Media Queries Not Applying
**Solution**: Check browser DevTools to confirm media query is active for current viewport

## Testing Tools

### Browser DevTools
- Chrome DevTools: F12
- Firefox Developer Tools: F12
- Safari Web Inspector: Cmd+Option+I
- Edge DevTools: F12

### Online Tools
- [Responsive Design Checker](https://responsivedesignchecker.com/)
- [Google Mobile-Friendly Test](https://search.google.com/test/mobile-friendly)
- [BrowserStack](https://www.browserstack.com/)

### Local Testing
- Use browser DevTools device emulation
- Test on actual devices
- Use virtual machines for different OS

## Documentation

- **Design Document**: `.kiro/specs/todolist-app/design.md`
- **Requirements**: `.kiro/specs/todolist-app/requirements.md`
- **Tasks**: `.kiro/specs/todolist-app/tasks.md`
- **Implementation Summary**: `TASK_11.6_RESPONSIVE_DESIGN.md`

## Conclusion

This testing guide ensures the TodoList App's responsive design is thoroughly tested across all viewport sizes. Follow the checklists for each viewport to verify that the app maintains the neobrutalism aesthetic while providing an optimal user experience on mobile, tablet, and desktop devices.
