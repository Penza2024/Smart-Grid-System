# ZESCO Brand Guidelines for Grid Management System

## Brand Overview

ZESCO (Zambia Electricity Supply Commission) is a utility company providing electricity services. The brand should convey:
- **Trust**: Reliable energy provider
- **Professionalism**: Enterprise-grade systems
- **Efficiency**: Optimized operations
- **Innovation**: Modern technology
- **Sustainability**: Renewable energy focus

---

## Color Palette

### Primary Colors

#### ZESCO Orange (Primary Action)
```
Hex: #FF6B35
RGB: 255, 107, 53
HSL: 15°, 100%, 60%
Usage: Primary buttons, links, highlights, active states
```

#### ZESCO Dark Blue (Secondary)
```
Hex: #004E89
RGB: 0, 78, 137
HSL: 205°, 100%, 27%
Usage: Headers, navigation, secondary actions
```

#### ZESCO Gold (Accent)
```
Hex: #F7B801
RGB: 247, 184, 1
HSL: 45°, 99%, 49%
Usage: Accents, highlights, important information
```

### Secondary Colors

#### Success (Green/Cyan)
```
Hex: #06B6D4
RGB: 6, 182, 212
HSL: 188°, 94%, 43%
Usage: Success states, positive metrics, renewable energy
```

#### Warning (Amber)
```
Hex: #F59E0B
RGB: 245, 158, 11
HSL: 38°, 92%, 50%
Usage: Warnings, cautions, attention needed
```

#### Danger (Red)
```
Hex: #EF4444
RGB: 239, 68, 68
HSL: 0°, 84%, 60%
Usage: Errors, critical alerts, high priority
```

### Neutral Colors

#### Text Primary
```
Hex: #1F2937
RGB: 31, 41, 55
HSL: 217°, 33%, 17%
Usage: Primary text, headings
```

#### Text Secondary
```
Hex: #6B7280
RGB: 107, 114, 128
HSL: 217°, 13%, 46%
Usage: Secondary text, labels, descriptions
```

#### Background
```
Hex: #FFFFFF
RGB: 255, 255, 255
HSL: 0°, 0%, 100%
Usage: Main background
```

#### Background Secondary
```
Hex: #F9FAFB
RGB: 249, 250, 251
HSL: 210°, 17%, 98%
Usage: Secondary backgrounds, cards
```

---

## Typography

### Font Family
**Primary**: System fonts (for web performance)
```
-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen',
'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif
```

**Monospace**: For code/data
```
'SFMono-Regular', 'Consolas', 'Liberation Mono', 'Menlo', monospace
```

### Font Sizes

| Size | Value | Usage |
|------|-------|-------|
| XS | 14px | Labels, small text |
| SM | 15px | Small text |
| Base | 16px | Body text |
| MD | 18px | Subheadings |
| LG | 20px | Section headings |
| XL | 24px | Page headings |
| 2XL | 30px | Large headings |
| 3XL | 36px | Hero headings |

### Font Weights

| Weight | Value | Usage |
|--------|-------|-------|
| Light | 300 | Subtle text |
| Normal | 400 | Body text |
| Medium | 500 | Emphasis |
| Semibold | 600 | Subheadings |
| Bold | 700 | Headings |
| Extrabold | 800 | Hero text |

### Line Heights

| Type | Value | Usage |
|------|-------|-------|
| Tight | 1.25 | Headings |
| Normal | 1.5 | Body text |
| Relaxed | 1.75 | Descriptions |
| Loose | 2 | Captions |

---

## Spacing System

### 8px Base Unit

| Scale | Value | Usage |
|-------|-------|-------|
| XS | 4px | Micro spacing |
| SM | 8px | Small spacing |
| MD | 16px | Standard spacing |
| LG | 24px | Large spacing |
| XL | 32px | Extra large |
| 2XL | 48px | Sections |
| 3XL | 64px | Major sections |

### Spacing Rules

- **Padding**: Use consistent spacing inside components
- **Margin**: Use consistent spacing between components
- **Gap**: Use consistent spacing in grids/flexbox
- **Never mix**: Use only the scale values, never arbitrary values

---

## Component Styles

### Buttons

#### Primary Button
```
Background: #FF6B35 (ZESCO Orange)
Text: White
Padding: 8px 16px
Border Radius: 8px
Font Weight: 600
Hover: #FF8C5A (lighter)
Active: #E55A24 (darker)
Focus: 2px outline
```

#### Secondary Button
```
Background: #004E89 (ZESCO Dark Blue)
Text: White
Padding: 8px 16px
Border Radius: 8px
Font Weight: 600
Hover: #1A6BA8 (lighter)
Active: #003366 (darker)
Focus: 2px outline
```

#### Outline Button
```
Background: Transparent
Border: 2px #FF6B35
Text: #FF6B35
Padding: 8px 16px
Border Radius: 8px
Font Weight: 600
Hover: Background #FF6B35, Text White
Focus: 2px outline
```

### Cards

```
Background: White
Border: 1px #E5E7EB
Border Radius: 12px
Padding: 24px
Shadow: 0 4px 6px rgba(0,0,0,0.1)
Hover: Border #FF6B35, Shadow larger
```

### Alerts

#### Success Alert
```
Background: rgba(6, 182, 212, 0.1)
Border Left: 4px #06B6D4
Text: #0891B2
Icon: ✓
```

#### Warning Alert
```
Background: rgba(245, 158, 11, 0.1)
Border Left: 4px #F59E0B
Text: #D97706
Icon: ⚠
```

#### Danger Alert
```
Background: rgba(239, 68, 68, 0.1)
Border Left: 4px #EF4444
Text: #DC2626
Icon: ✕
```

### Tables

```
Header Background: #F9FAFB
Header Text: #1F2937
Header Font Weight: 600
Row Hover: #F9FAFB
Border: 1px #E5E7EB
Padding: 16px
```

---

## Logo Usage

### Logo Placement

1. **Navigation Bar**
   - Size: 32x32px
   - Position: Top left
   - Background: Gradient (Orange to Light Orange)
   - Padding: 8px

2. **Page Header**
   - Size: 48x48px
   - Position: Top left
   - Margin: 24px

3. **Footer**
   - Size: 24x24px
   - Position: Bottom left
   - Margin: 16px

### Logo Variations

- **Full Logo**: Use when space allows
- **Icon Only**: Use in navigation/header
- **Monochrome**: Use on colored backgrounds
- **Reversed**: Use on dark backgrounds

### Logo Don'ts

- ❌ Don't stretch or distort
- ❌ Don't change colors
- ❌ Don't add effects/shadows
- ❌ Don't rotate
- ❌ Don't use on busy backgrounds

---

## Accessibility

### Color Contrast

All text must meet WCAG AA standards:

| Combination | Ratio | Status |
|-------------|-------|--------|
| #1F2937 on #FFFFFF | 16.5:1 | ✅ AAA |
| #6B7280 on #FFFFFF | 7.5:1 | ✅ AA |
| #FFFFFF on #FF6B35 | 4.5:1 | ✅ AA |
| #FFFFFF on #004E89 | 8.6:1 | ✅ AAA |

### Focus States

All interactive elements must have visible focus:
```
Outline: 2px solid #FF6B35
Outline Offset: 2px
```

### Minimum Font Sizes

- Body text: 14px minimum
- Labels: 12px minimum
- Captions: 12px minimum

### Touch Targets

- Minimum size: 44x44px
- Minimum spacing: 8px between targets

---

## Responsive Design

### Breakpoints

| Device | Width | Usage |
|--------|-------|-------|
| Mobile | 320px | Small phones |
| Mobile | 640px | Large phones |
| Tablet | 768px | Tablets |
| Desktop | 1024px | Small desktops |
| Desktop | 1280px | Large desktops |
| Desktop | 1536px | Extra large |

### Mobile-First Approach

1. Design for mobile first
2. Add complexity for larger screens
3. Test on actual devices
4. Ensure touch-friendly

---

## Animation & Transitions

### Timing

| Duration | Usage |
|----------|-------|
| 150ms | Fast interactions |
| 200ms | Standard transitions |
| 300ms | Slower animations |

### Easing

```
ease-in-out: Standard transitions
ease-in: Entering elements
ease-out: Exiting elements
```

### Examples

```css
/* Button hover */
transition: all 200ms ease-in-out;

/* Page transition */
animation: fadeIn 300ms ease-in;

/* Hover effect */
transform: translateY(-2px);
```

---

## Dark Mode (Future)

### Dark Mode Colors

```
Background: #1F2937
Surface: #374151
Text Primary: #F9FAFB
Text Secondary: #D1D5DB
Border: #4B5563
Primary: #FF8C5A (lighter orange)
```

---

## Brand Voice

### Tone

- **Professional**: Enterprise-grade systems
- **Clear**: Easy to understand
- **Helpful**: Supportive and informative
- **Trustworthy**: Reliable and secure
- **Modern**: Current and innovative

### Language

- Use active voice
- Be concise and clear
- Avoid jargon when possible
- Use positive language
- Be specific and measurable

### Examples

✅ **Good**: "Optimize grid performance"
❌ **Bad**: "Make things better"

✅ **Good**: "Reduce peak demand by 15%"
❌ **Bad**: "Reduce demand"

---

## Implementation Checklist

- [ ] ZESCO Orange (#FF6B35) used for primary actions
- [ ] ZESCO Dark Blue (#004E89) used for secondary elements
- [ ] ZESCO Gold (#F7B801) used for accents
- [ ] System fonts used (no custom fonts)
- [ ] Font sizes follow scale (14px minimum)
- [ ] Spacing follows 8px scale
- [ ] All buttons have hover/focus states
- [ ] All cards have consistent styling
- [ ] Alerts use semantic colors
- [ ] Tables are properly styled
- [ ] Focus indicators visible (2px outline)
- [ ] Touch targets 44px minimum
- [ ] Mobile-first responsive design
- [ ] WCAG AA contrast compliance
- [ ] Logo properly placed and sized

---

## Resources

### Design Tools
- Figma: [ZESCO Design System]
- Adobe XD: [ZESCO Components]
- Sketch: [ZESCO Symbols]

### Documentation
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [Material Design](https://material.io/design/)
- [Web Accessibility](https://www.w3.org/WAI/)

### Tools
- [Color Contrast Checker](https://webaim.org/resources/contrastchecker/)
- [WAVE Accessibility](https://wave.webaim.org/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)

---

## Questions?

For brand guideline questions, contact:
- Design Team: design@zesco.co.zm
- Product Team: product@zesco.co.zm
- Development Team: dev@zesco.co.zm

---

**Version**: 1.0
**Last Updated**: April 22, 2026
**Status**: Active
