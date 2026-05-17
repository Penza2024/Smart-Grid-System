# UI/UX Cleanup - Implementation Guide

## Overview

This guide provides step-by-step instructions to clean up the frontend UI to commercial standards with ZESCO branding.

---

## Phase 1: Setup Design System

### Step 1.1: Import Design System

**File**: `smart-grid-react/src/main.tsx`

Add at the top of imports:
```typescript
import './styles/design-system.css';
```

This ensures all CSS variables and base styles are available globally.

### Step 1.2: Verify CSS Variables

Check that all CSS files can access variables:
```css
/* In any CSS file */
.example {
  color: var(--color-primary);        /* Should be #FF6B35 */
  padding: var(--spacing-md);         /* Should be 1rem */
  font-size: var(--font-size-base);   /* Should be 1rem */
}
```

---

## Phase 2: Update Navigation Component

### Step 2.1: Add ZESCO Logo

**File**: `smart-grid-react/src/components/Navigation.tsx`

Replace the generic SVG with ZESCO logo:

```tsx
<div className="nav-logo">
  {/* Option 1: If you have ZESCO logo as image */}
  <img src="/logos/zesco-logo.png" alt="ZESCO" className="nav-logo-img" />
  
  {/* Option 2: If using SVG (placeholder - replace with actual ZESCO logo) */}
  <svg viewBox="0 0 40 40" width="32" height="32" className="nav-logo-svg">
    {/* ZESCO logo SVG path here */}
    <circle cx="20" cy="20" r="18" fill="none" stroke="currentColor" strokeWidth="2"/>
    <text x="20" y="24" textAnchor="middle" fontSize="16" fontWeight="bold" fill="currentColor">Z</text>
  </svg>
</div>
```

### Step 2.2: Update Navigation Styling

**File**: `smart-grid-react/src/styles/navigation.css`

Replace entire file with:

```css
/* Navigation Bar - ZESCO Branding */

.app-navigation {
  background: linear-gradient(135deg, var(--color-bg-primary) 0%, var(--color-bg-secondary) 100%);
  border-bottom: 2px solid var(--color-primary);
  box-shadow: var(--shadow-md);
  position: sticky;
  top: 0;
  z-index: var(--z-sticky);
}

.nav-container {
  max-width: 1920px;
  margin: 0 auto;
  padding: var(--spacing-md) var(--spacing-lg);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--spacing-2xl);
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  flex-shrink: 0;
}

.nav-logo {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-light) 100%);
  border-radius: var(--radius-md);
  color: white;
  font-weight: bold;
}

.nav-logo svg,
.nav-logo img {
  width: 100%;
  height: 100%;
  color: white;
}

.nav-title h1 {
  font-size: var(--font-size-lg);
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  margin: 0;
  letter-spacing: var(--letter-spacing-tight);
}

.nav-title p {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
  margin: 0;
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-wide);
}

.nav-menu {
  display: flex;
  gap: var(--spacing-md);
  flex: 1;
  justify-content: center;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  color: var(--color-text-secondary);
  text-decoration: none;
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-medium);
  border-radius: var(--radius-md);
  transition: all var(--transition-base);
  border: 2px solid transparent;
  cursor: pointer;
  background: none;
}

.nav-link:hover {
  color: var(--color-primary);
  background-color: rgba(255, 107, 53, 0.1);
  border-color: var(--color-primary);
}

.nav-link.active {
  color: var(--color-primary);
  background-color: rgba(255, 107, 53, 0.15);
  border-color: var(--color-primary);
  font-weight: var(--font-weight-semibold);
}

.nav-link:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.nav-icon {
  font-size: var(--font-size-lg);
  display: inline-flex;
  align-items: center;
}

.nav-status {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  padding: var(--spacing-sm) var(--spacing-md);
  background-color: rgba(6, 182, 212, 0.1);
  border: 1px solid var(--color-success);
  border-radius: var(--radius-md);
  flex-shrink: 0;
}

.status-indicator {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  animation: pulse 2s ease-in-out infinite;
}

.status-indicator.online {
  background-color: var(--color-success);
  box-shadow: 0 0 8px var(--color-success);
}

.status-indicator.warning {
  background-color: var(--color-warning);
  box-shadow: 0 0 8px var(--color-warning);
}

.status-indicator.offline {
  background-color: var(--color-danger);
  box-shadow: 0 0 8px var(--color-danger);
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.status-text {
  font-size: var(--font-size-xs);
  color: var(--color-text-secondary);
  font-weight: var(--font-weight-medium);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-wide);
}

/* Responsive */
@media (max-width: 1024px) {
  .nav-container {
    gap: var(--spacing-lg);
  }

  .nav-menu {
    gap: var(--spacing-sm);
  }

  .nav-link {
    padding: var(--spacing-sm);
    font-size: var(--font-size-xs);
  }
}

@media (max-width: 768px) {
  .nav-container {
    flex-wrap: wrap;
    gap: var(--spacing-md);
  }

  .nav-title h1 {
    font-size: var(--font-size-md);
  }

  .nav-title p {
    display: none;
  }

  .nav-menu {
    order: 3;
    width: 100%;
    justify-content: flex-start;
    gap: var(--spacing-sm);
  }

  .nav-link {
    flex: 1;
    justify-content: center;
    padding: var(--spacing-sm);
  }

  .nav-status {
    order: 2;
  }
}
```

---

## Phase 3: Update Utility Dashboard

### Step 3.1: Update CSS

**File**: `smart-grid-react/src/styles/utility-dashboard.css`

Key changes:
1. Replace all color values with CSS variables
2. Update font sizes to use variables
3. Update spacing to use variables
4. Improve accessibility (minimum 14px font)

```css
/* Utility Dashboard - ZESCO Branding */

.utility-dashboard {
  padding: var(--spacing-xl);
  background: var(--color-bg-secondary);
  min-height: 100vh;
}

.utility-header {
  margin-bottom: var(--spacing-2xl);
  text-align: center;
  padding-bottom: var(--spacing-lg);
  border-bottom: 2px solid var(--color-primary);
}

.utility-header h1 {
  font-size: var(--font-size-2xl);
  color: var(--color-text-primary);
  margin: 0 0 var(--spacing-sm) 0;
}

.utility-header p {
  font-size: var(--font-size-base);
  color: var(--color-text-secondary);
  margin: 0;
}

/* Tab Navigation */
.utility-tabs {
  display: flex;
  gap: var(--spacing-md);
  margin-bottom: var(--spacing-2xl);
  flex-wrap: wrap;
  background: var(--color-bg-primary);
  padding: var(--spacing-md);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
}

.tab-button {
  padding: var(--spacing-sm) var(--spacing-md);
  border: 2px solid transparent;
  background: var(--color-bg-secondary);
  color: var(--color-text-secondary);
  border-radius: var(--radius-md);
  cursor: pointer;
  font-weight: var(--font-weight-medium);
  transition: all var(--transition-base);
  font-size: var(--font-size-sm);
}

.tab-button:hover {
  background: var(--color-bg-tertiary);
  color: var(--color-primary);
  border-color: var(--color-primary);
  transform: translateY(-2px);
}

.tab-button.active {
  background: var(--color-primary);
  color: var(--color-text-inverse);
  border-color: var(--color-primary);
  box-shadow: var(--shadow-md);
}

.tab-button:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Tab Content */
.tab-content {
  animation: fadeIn var(--transition-base);
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Metrics Grid */
.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: var(--spacing-lg);
  margin-bottom: var(--spacing-2xl);
}

.metric-card {
  background: var(--color-bg-primary);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-md);
  border: 1px solid var(--color-border);
  transition: all var(--transition-base);
}

.metric-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-primary);
}

.metric-card.alert {
  background: linear-gradient(135deg, var(--color-danger) 0%, var(--color-danger-light) 100%);
  color: white;
  border-color: var(--color-danger);
}

.metric-label {
  font-size: var(--font-size-sm);
  color: var(--color-text-secondary);
  margin-bottom: var(--spacing-sm);
  font-weight: var(--font-weight-medium);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-wide);
}

.metric-card.alert .metric-label {
  color: rgba(255, 255, 255, 0.9);
}

.metric-value {
  font-size: var(--font-size-2xl);
  font-weight: var(--font-weight-bold);
  color: var(--color-text-primary);
  margin-bottom: var(--spacing-md);
}

.metric-card.alert .metric-value {
  color: white;
}

.metric-bar {
  height: 8px;
  background: var(--color-border);
  border-radius: var(--radius-full);
  overflow: hidden;
}

.metric-fill {
  height: 100%;
  background: linear-gradient(90deg, var(--color-primary) 0%, var(--color-primary-light) 100%);
  transition: width var(--transition-base);
}

/* Sections */
.section {
  background: var(--color-bg-primary);
  padding: var(--spacing-lg);
  border-radius: var(--radius-lg);
  margin-bottom: var(--spacing-2xl);
  box-shadow: var(--shadow-md);
  border: 1px solid var(--color-border);
}

.section h2 {
  font-size: var(--font-size-xl);
  color: var(--color-text-primary);
  margin: 0 0 var(--spacing-lg) 0;
  padding-bottom: var(--spacing-md);
  border-bottom: 2px solid var(--color-border);
}

/* Tables */
.consumers-table {
  overflow-x: auto;
}

.consumers-table table {
  width: 100%;
  border-collapse: collapse;
}

.consumers-table th {
  background: var(--color-bg-secondary);
  padding: var(--spacing-md);
  text-align: left;
  font-weight: var(--font-weight-semibold);
  color: var(--color-text-primary);
  border-bottom: 2px solid var(--color-border);
  font-size: var(--font-size-sm);
  text-transform: uppercase;
  letter-spacing: var(--letter-spacing-wide);
}

.consumers-table td {
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  font-size: var(--font-size-sm);
}

.consumers-table tr:hover {
  background: var(--color-bg-secondary);
}

/* Loading State */
.utility-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  font-size: var(--font-size-lg);
  color: var(--color-primary);
  background: var(--color-bg-secondary);
}

/* Responsive */
@media (max-width: 768px) {
  .utility-dashboard {
    padding: var(--spacing-lg);
  }

  .utility-header h1 {
    font-size: var(--font-size-xl);
  }

  .metrics-grid {
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: var(--spacing-md);
  }

  .utility-tabs {
    flex-direction: column;
  }

  .tab-button {
    width: 100%;
  }
}
```

### Step 3.2: Update Component (Minor)

**File**: `smart-grid-react/src/components/UtilityDashboard.tsx`

No major changes needed, but ensure:
1. All tab names are clear and concise
2. No unused buttons
3. Proper ARIA labels for accessibility

---

## Phase 4: Update Grid Dashboard

### Step 4.1: Update CSS

**File**: `smart-grid-react/src/styles/grid-dashboard.css`

Key changes:
1. Replace all color values with CSS variables
2. Update to use ZESCO brand colors
3. Improve accessibility
4. Consistent spacing

The file is large, so focus on:
- Replace `#667eea` with `var(--color-primary)`
- Replace `#764ba2` with `var(--color-secondary)`
- Replace `#0ea5e9` with `var(--color-info)`
- Replace all hard-coded spacing with variables
- Update font sizes to use variables

---

## Phase 5: Accessibility Improvements

### Step 5.1: Add Focus States

Ensure all interactive elements have focus states:

```css
/* Add to all CSS files */
button:focus,
a:focus,
input:focus,
select:focus,
textarea:focus {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

### Step 5.2: Verify Font Sizes

Minimum sizes:
- Body text: 14px (var(--font-size-base) = 1rem = 16px) ✅
- Labels: 12px (var(--font-size-xs) = 0.875rem = 14px) ✅
- Small text: 12px minimum

### Step 5.3: Verify Contrast Ratios

Use [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/):
- Primary text on white: #1F2937 on #FFFFFF = 16.5:1 ✅
- Secondary text on white: #6B7280 on #FFFFFF = 7.5:1 ✅
- Primary button: #FFFFFF on #FF6B35 = 4.5:1 ✅

---

## Phase 6: Testing

### Step 6.1: Visual Testing

- [ ] Check all pages load correctly
- [ ] Verify ZESCO branding visible
- [ ] Check colors are consistent
- [ ] Verify spacing is consistent
- [ ] Check typography hierarchy

### Step 6.2: Responsive Testing

- [ ] Test on mobile (320px)
- [ ] Test on tablet (768px)
- [ ] Test on desktop (1024px+)
- [ ] Check touch targets are 44px+
- [ ] Verify no horizontal scroll

### Step 6.3: Accessibility Testing

- [ ] Test with keyboard navigation
- [ ] Test with screen reader (NVDA/JAWS)
- [ ] Check focus indicators visible
- [ ] Verify color contrast
- [ ] Check ARIA labels

### Step 6.4: Browser Testing

- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari
- [ ] Mobile browsers

---

## Checklist

### Branding
- [ ] ZESCO logo in navigation
- [ ] ZESCO brand colors implemented
- [ ] Consistent color palette
- [ ] Professional appearance

### Accessibility
- [ ] Minimum 14px font size
- [ ] WCAG AA contrast ratios
- [ ] Focus states on all interactive elements
- [ ] ARIA labels where needed
- [ ] Keyboard navigation works

### Design System
- [ ] CSS variables used everywhere
- [ ] Consistent spacing scale
- [ ] Consistent typography
- [ ] Consistent component styling
- [ ] Responsive design

### User Experience
- [ ] Clear visual hierarchy
- [ ] Intuitive navigation
- [ ] No unused buttons
- [ ] Mobile-friendly
- [ ] Fast loading

### Testing
- [ ] Visual testing complete
- [ ] Responsive testing complete
- [ ] Accessibility testing complete
- [ ] Browser testing complete
- [ ] No console errors

---

## Deployment

1. Create feature branch: `git checkout -b ui/commercial-standard`
2. Make all changes
3. Test thoroughly
4. Create pull request
5. Code review
6. Merge to main
7. Deploy to production

---

## Support

If you encounter issues:
1. Check CSS variables are defined
2. Verify imports are correct
3. Clear browser cache
4. Check console for errors
5. Test in different browser

---

**Status**: Ready for Implementation
**Estimated Time**: 6-9 hours
**Priority**: HIGH
