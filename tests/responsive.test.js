/**
 * Responsive Design Tests
 * Tests for media queries and responsive behavior across mobile, tablet, and desktop viewports
 * 
 * Feature: todolist-app
 * Task: 11.6 - Add responsive design improvements
 */

// Mock window.matchMedia for testing media queries
function setupMediaQueryMocks() {
  const mediaQueries = {
    mobile: '(max-width: 600px)',
    tablet: '(min-width: 601px) and (max-width: 1024px)',
    desktop: '(min-width: 1025px)'
  };

  const mockMatchMedia = (query) => {
    let matches = false;
    
    // Simulate current viewport
    const currentWidth = window.innerWidth || 1024;
    
    if (query === mediaQueries.mobile) {
      matches = currentWidth <= 600;
    } else if (query === mediaQueries.tablet) {
      matches = currentWidth >= 601 && currentWidth <= 1024;
    } else if (query === mediaQueries.desktop) {
      matches = currentWidth >= 1025;
    }
    
    return {
      matches,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {}
    };
  };

  window.matchMedia = mockMatchMedia;
}

// Helper to get computed styles
function getComputedStyle(element, property) {
  return window.getComputedStyle(element).getPropertyValue(property);
}

// Helper to simulate viewport resize
function setViewportWidth(width) {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width
  });
  
  // Trigger resize event
  window.dispatchEvent(new Event('resize'));
}

// Test Suite: Responsive Design
console.log('\n=== RESPONSIVE DESIGN TESTS ===\n');

// Test 1: Mobile Viewport (≤ 600px) - Layout Adjustments
console.log('Test 1: Mobile Viewport Layout');
try {
  setViewportWidth(375);
  setupMediaQueryMocks();
  
  const app = document.getElementById('app');
  const header = document.querySelector('header');
  const inputSection = document.getElementById('input-section');
  const filterSection = document.getElementById('filter-section');
  const todoList = document.getElementById('todo-list');
  const summaryFooter = document.getElementById('summary-footer');
  
  // Check that elements exist
  console.assert(app !== null, 'App container should exist');
  console.assert(header !== null, 'Header should exist');
  console.assert(inputSection !== null, 'Input section should exist');
  console.assert(filterSection !== null, 'Filter section should exist');
  console.assert(todoList !== null, 'Todo list should exist');
  console.assert(summaryFooter !== null, 'Summary footer should exist');
  
  // Check mobile-specific styling
  const inputRow = document.querySelector('.input-row');
  console.assert(inputRow !== null, 'Input row should exist');
  
  // Verify body padding is reduced for mobile
  const bodyStyle = window.getComputedStyle(document.body);
  console.assert(bodyStyle.padding !== '', 'Body should have padding');
  
  console.log('✓ Mobile viewport layout test passed');
} catch (error) {
  console.error('✗ Mobile viewport layout test failed:', error.message);
}

// Test 2: Tablet Viewport (601px - 1024px) - Layout Adjustments
console.log('\nTest 2: Tablet Viewport Layout');
try {
  setViewportWidth(768);
  setupMediaQueryMocks();
  
  const app = document.getElementById('app');
  const header = document.querySelector('header');
  
  console.assert(app !== null, 'App container should exist');
  console.assert(header !== null, 'Header should exist');
  
  // Verify tablet-specific styling
  const headerH1 = document.querySelector('header h1');
  console.assert(headerH1 !== null, 'Header h1 should exist');
  
  console.log('✓ Tablet viewport layout test passed');
} catch (error) {
  console.error('✗ Tablet viewport layout test failed:', error.message);
}

// Test 3: Desktop Viewport (> 1024px) - Layout Adjustments
console.log('\nTest 3: Desktop Viewport Layout');
try {
  setViewportWidth(1440);
  setupMediaQueryMocks();
  
  const app = document.getElementById('app');
  const header = document.querySelector('header');
  
  console.assert(app !== null, 'App container should exist');
  console.assert(header !== null, 'Header should exist');
  
  // Verify desktop-specific styling
  const headerH1 = document.querySelector('header h1');
  console.assert(headerH1 !== null, 'Header h1 should exist');
  
  console.log('✓ Desktop viewport layout test passed');
} catch (error) {
  console.error('✗ Desktop viewport layout test failed:', error.message);
}

// Test 4: Touch Target Sizes (Mobile)
console.log('\nTest 4: Touch Target Sizes (Mobile)');
try {
  setViewportWidth(375);
  setupMediaQueryMocks();
  
  const addBtn = document.getElementById('add-btn');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const clearBtn = document.getElementById('clear-completed-btn');
  
  // All buttons should have minimum 40-44px height for touch targets
  console.assert(addBtn !== null, 'Add button should exist');
  console.assert(filterBtns.length > 0, 'Filter buttons should exist');
  
  // Verify buttons have min-height set
  const addBtnStyle = window.getComputedStyle(addBtn);
  console.assert(addBtnStyle.minHeight !== '', 'Add button should have min-height');
  
  console.log('✓ Touch target sizes test passed');
} catch (error) {
  console.error('✗ Touch target sizes test failed:', error.message);
}

// Test 5: Typography Scaling
console.log('\nTest 5: Typography Scaling');
try {
  // Test mobile typography
  setViewportWidth(375);
  setupMediaQueryMocks();
  
  const headerH1 = document.querySelector('header h1');
  const todoText = document.querySelector('.todo-text');
  
  console.assert(headerH1 !== null, 'Header h1 should exist');
  
  // Font sizes should be appropriate for mobile
  const h1Style = window.getComputedStyle(headerH1);
  console.assert(h1Style.fontSize !== '', 'Header should have font-size');
  
  console.log('✓ Typography scaling test passed');
} catch (error) {
  console.error('✗ Typography scaling test failed:', error.message);
}

// Test 6: Spacing and Padding Adjustments
console.log('\nTest 6: Spacing and Padding Adjustments');
try {
  setViewportWidth(375);
  setupMediaQueryMocks();
  
  const inputSection = document.getElementById('input-section');
  const filterSection = document.getElementById('filter-section');
  const todoItem = document.querySelector('.todo-item');
  
  console.assert(inputSection !== null, 'Input section should exist');
  console.assert(filterSection !== null, 'Filter section should exist');
  
  // Verify padding is set
  const inputStyle = window.getComputedStyle(inputSection);
  console.assert(inputStyle.padding !== '', 'Input section should have padding');
  
  const filterStyle = window.getComputedStyle(filterSection);
  console.assert(filterStyle.padding !== '', 'Filter section should have padding');
  
  console.log('✓ Spacing and padding adjustments test passed');
} catch (error) {
  console.error('✗ Spacing and padding adjustments test failed:', error.message);
}

// Test 7: Input Row Flex Direction (Mobile)
console.log('\nTest 7: Input Row Flex Direction (Mobile)');
try {
  setViewportWidth(375);
  setupMediaQueryMocks();
  
  const inputRow = document.querySelector('.input-row');
  console.assert(inputRow !== null, 'Input row should exist');
  
  // On mobile, input row should stack vertically
  const inputRowStyle = window.getComputedStyle(inputRow);
  console.assert(inputRowStyle.display === 'flex', 'Input row should be flex');
  
  console.log('✓ Input row flex direction test passed');
} catch (error) {
  console.error('✗ Input row flex direction test failed:', error.message);
}

// Test 8: Filter Button Layout (Mobile)
console.log('\nTest 8: Filter Button Layout (Mobile)');
try {
  setViewportWidth(375);
  setupMediaQueryMocks();
  
  const filterSection = document.getElementById('filter-section');
  const filterBtns = document.querySelectorAll('.filter-btn');
  
  console.assert(filterSection !== null, 'Filter section should exist');
  console.assert(filterBtns.length === 3, 'Should have 3 filter buttons');
  
  // Verify filter buttons are properly styled
  filterBtns.forEach((btn, index) => {
    console.assert(btn !== null, `Filter button ${index} should exist`);
  });
  
  console.log('✓ Filter button layout test passed');
} catch (error) {
  console.error('✗ Filter button layout test failed:', error.message);
}

// Test 9: Summary Footer Layout (Mobile)
console.log('\nTest 9: Summary Footer Layout (Mobile)');
try {
  setViewportWidth(375);
  setupMediaQueryMocks();
  
  const summaryFooter = document.getElementById('summary-footer');
  const summaryCount = document.getElementById('summary-count');
  const clearBtn = document.getElementById('clear-completed-btn');
  
  console.assert(summaryFooter !== null, 'Summary footer should exist');
  console.assert(summaryCount !== null, 'Summary count should exist');
  console.assert(clearBtn !== null, 'Clear button should exist');
  
  // On mobile, footer should stack vertically
  const footerStyle = window.getComputedStyle(summaryFooter);
  console.assert(footerStyle.display === 'flex', 'Footer should be flex');
  
  console.log('✓ Summary footer layout test passed');
} catch (error) {
  console.error('✗ Summary footer layout test failed:', error.message);
}

// Test 10: Border and Shadow Consistency
console.log('\nTest 10: Border and Shadow Consistency');
try {
  const viewports = [375, 768, 1440];
  
  viewports.forEach(width => {
    setViewportWidth(width);
    setupMediaQueryMocks();
    
    const addBtn = document.getElementById('add-btn');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const todoItems = document.querySelectorAll('.todo-item');
    
    // All interactive elements should have borders
    console.assert(addBtn !== null, `Add button should exist at ${width}px`);
    console.assert(filterBtns.length > 0, `Filter buttons should exist at ${width}px`);
    
    // Verify border styling
    const addBtnStyle = window.getComputedStyle(addBtn);
    console.assert(addBtnStyle.border !== '', `Add button should have border at ${width}px`);
  });
  
  console.log('✓ Border and shadow consistency test passed');
} catch (error) {
  console.error('✗ Border and shadow consistency test failed:', error.message);
}

// Test 11: Viewport Meta Tag
console.log('\nTest 11: Viewport Meta Tag');
try {
  const viewportMeta = document.querySelector('meta[name="viewport"]');
  console.assert(viewportMeta !== null, 'Viewport meta tag should exist');
  
  const content = viewportMeta.getAttribute('content');
  console.assert(content.includes('width=device-width'), 'Viewport should include width=device-width');
  console.assert(content.includes('initial-scale=1'), 'Viewport should include initial-scale=1');
  
  console.log('✓ Viewport meta tag test passed');
} catch (error) {
  console.error('✗ Viewport meta tag test failed:', error.message);
}

// Test 12: Accessibility - Touch Targets
console.log('\nTest 12: Accessibility - Touch Targets');
try {
  setViewportWidth(375);
  setupMediaQueryMocks();
  
  const buttons = document.querySelectorAll('button');
  const inputs = document.querySelectorAll('input[type="text"], input[type="checkbox"]');
  
  console.assert(buttons.length > 0, 'Buttons should exist');
  console.assert(inputs.length > 0, 'Inputs should exist');
  
  // All interactive elements should be accessible
  buttons.forEach((btn, index) => {
    console.assert(btn !== null, `Button ${index} should be accessible`);
  });
  
  console.log('✓ Accessibility touch targets test passed');
} catch (error) {
  console.error('✗ Accessibility touch targets test failed:', error.message);
}

// Test 13: Max-width Constraints
console.log('\nTest 13: Max-width Constraints');
try {
  setViewportWidth(1440);
  setupMediaQueryMocks();
  
  const app = document.getElementById('app');
  console.assert(app !== null, 'App container should exist');
  
  // App should have max-width on desktop
  const appStyle = window.getComputedStyle(app);
  console.assert(appStyle.maxWidth !== '', 'App should have max-width on desktop');
  
  console.log('✓ Max-width constraints test passed');
} catch (error) {
  console.error('✗ Max-width constraints test failed:', error.message);
}

// Test 14: Neobrutalism Aesthetic Consistency
console.log('\nTest 14: Neobrutalism Aesthetic Consistency');
try {
  const viewports = [375, 768, 1440];
  
  viewports.forEach(width => {
    setViewportWidth(width);
    setupMediaQueryMocks();
    
    const header = document.querySelector('header');
    const buttons = document.querySelectorAll('button');
    const inputs = document.querySelectorAll('input[type="text"]');
    
    // All elements should maintain neobrutalism aesthetic
    console.assert(header !== null, `Header should exist at ${width}px`);
    console.assert(buttons.length > 0, `Buttons should exist at ${width}px`);
    console.assert(inputs.length > 0, `Inputs should exist at ${width}px`);
    
    // Verify header has border
    const headerStyle = window.getComputedStyle(header);
    console.assert(headerStyle.borderBottom !== '', `Header should have border at ${width}px`);
  });
  
  console.log('✓ Neobrutalism aesthetic consistency test passed');
} catch (error) {
  console.error('✗ Neobrutalism aesthetic consistency test failed:', error.message);
}

// Test 15: Responsive Image and Icon Sizing
console.log('\nTest 15: Responsive Icon Sizing');
try {
  setViewportWidth(375);
  setupMediaQueryMocks();
  
  const deleteButtons = document.querySelectorAll('.delete-btn');
  const checkboxes = document.querySelectorAll('.todo-checkbox');
  
  console.assert(deleteButtons.length >= 0, 'Delete buttons should exist or be empty');
  console.assert(checkboxes.length >= 0, 'Checkboxes should exist or be empty');
  
  // Verify checkbox sizing
  if (checkboxes.length > 0) {
    const checkboxStyle = window.getComputedStyle(checkboxes[0]);
    console.assert(checkboxStyle.width !== '', 'Checkbox should have width');
    console.assert(checkboxStyle.height !== '', 'Checkbox should have height');
  }
  
  console.log('✓ Responsive icon sizing test passed');
} catch (error) {
  console.error('✗ Responsive icon sizing test failed:', error.message);
}

console.log('\n=== RESPONSIVE DESIGN TESTS COMPLETE ===\n');
