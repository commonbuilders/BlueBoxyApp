# BlueBoxy Color Style Guide

## Complete Color Palette & Design System

---

## Table of Contents
1. [Color Philosophy](#color-philosophy)
2. [CSS Custom Properties (Variables)](#css-custom-properties-variables)
3. [Core Color Palette](#core-color-palette)
4. [Gradient Styles](#gradient-styles)
5. [Glassmorphism Effects](#glassmorphism-effects)
6. [Category Colors](#category-colors)
7. [Status Colors](#status-colors)
8. [Interactive States](#interactive-states)
9. [Shadow System](#shadow-system)
10. [Color Usage Examples](#color-usage-examples)
11. [Tailwind Color Classes](#tailwind-color-classes)
12. [Accessibility Considerations](#accessibility-considerations)

---

## Color Philosophy

BlueBoxy uses a **dark mode first** design philosophy with a sophisticated color palette centered around deep blues, complemented by vibrant accent colors. The design emphasizes:

- **Depth & Dimension** - Layered glass effects create visual hierarchy
- **Trust & Reliability** - Blue tones convey professionalism and trustworthiness
- **Modern Aesthetic** - Gradient accents add energy and contemporary appeal
- **Readability** - High contrast between text and backgrounds
- **Emotional Connection** - Warm accents (pink, purple) for relationship-focused features

---

## CSS Custom Properties (Variables)

### Primary Variables

```css
:root {
  /* ===== BACKGROUND COLORS ===== */
  --background: hsl(222, 47%, 11%);              /* #0f172a - Deep navy blue */
  --foreground: hsl(0, 0%, 98%);                 /* #fafafa - Near white */
  
  /* ===== COMPONENT BACKGROUNDS ===== */
  --card: hsl(222, 47%, 11%);                    /* Same as background */
  --card-foreground: hsl(0, 0%, 98%);            /* White text on cards */
  --popover: hsl(222, 47%, 11%);                 /* Dropdown/popover bg */
  --popover-foreground: hsl(0, 0%, 98%);         /* Popover text */
  --muted: hsl(222, 47%, 11%);                   /* Muted backgrounds */
  --muted-foreground: hsl(215, 20%, 65%);        /* #94a3b8 - Gray text */
  --input: hsl(222, 47%, 11%);                   /* Input field bg */
  
  /* ===== PRIMARY BRAND COLORS ===== */
  --primary: hsl(217, 91%, 60%);                 /* #3b82f6 - Bright blue */
  --primary-foreground: hsl(222, 47%, 11%);      /* Dark text on primary */
  
  /* ===== SECONDARY COLORS ===== */
  --secondary: rgba(255, 255, 255, 0.05);        /* Subtle white overlay */
  --secondary-foreground: hsl(0, 0%, 98%);       /* White text on secondary */
  
  /* ===== ACCENT COLORS ===== */
  --accent: hsl(188, 94%, 39%);                  /* #06b6d4 - Cyan/Teal */
  --accent-foreground: hsl(222, 47%, 11%);       /* Dark text on accent */
  
  /* ===== DESTRUCTIVE/ERROR ===== */
  --destructive: hsl(0, 62.8%, 30.6%);           /* #7f1d1d - Dark red */
  --destructive-foreground: hsl(0, 0%, 98%);     /* White text on error */
  
  /* ===== FOCUS/RING ===== */
  --ring: hsl(217, 91%, 60%);                    /* Same as primary */
  
  /* ===== BORDER ===== */
  --border: rgba(255, 255, 255, 0.1);            /* Subtle white border */
  
  /* ===== STATUS COLORS ===== */
  --success: hsl(142, 76%, 36%);                 /* #16a34a - Green */
  --warning: hsl(38, 92%, 50%);                  /* #f59e0b - Amber */
  --error: hsl(0, 84%, 60%);                     /* #ef4444 - Red */
  
  /* ===== GLASS EFFECT COLORS ===== */
  --glass: rgba(255, 255, 255, 0.05);            /* Glass background */
  --glass-border: rgba(255, 255, 255, 0.1);      /* Glass border */
  
  /* ===== HOVER STATES ===== */
  --hover-subtle: rgba(255, 255, 255, 0.03);     /* Subtle hover bg */
  --hover-text: hsl(0, 0%, 100%);                /* Bright white on hover */
  
  /* ===== SPACING ===== */
  --radius: 1rem;                                /* 16px - Border radius */
}
```

---

## Core Color Palette

### Background Colors

| Color Name | HSL Value | Hex Value | RGB Value | Usage |
|------------|-----------|-----------|-----------|-------|
| Background (Base) | `hsl(222, 47%, 11%)` | `#0f172a` | `rgb(15, 23, 42)` | Main app background |
| Background (Light) | `hsl(215, 25%, 16%)` | `#1e293b` | `rgb(30, 41, 59)` | Gradient mid-point |
| Glass Background | `rgba(255, 255, 255, 0.05)` | - | - | Cards, overlays |
| Secondary Background | `rgba(255, 255, 255, 0.05)` | - | - | Subtle highlights |

### Text Colors

| Color Name | HSL Value | Hex Value | RGB Value | Usage |
|------------|-----------|-----------|-----------|-------|
| Foreground (Primary) | `hsl(0, 0%, 98%)` | `#fafafa` | `rgb(250, 250, 250)` | Main text |
| Foreground (Muted) | `hsl(215, 20%, 65%)` | `#94a3b8` | `rgb(148, 163, 184)` | Secondary text |
| Foreground (Hover) | `hsl(0, 0%, 100%)` | `#ffffff` | `rgb(255, 255, 255)` | Hover state text |

### Brand Colors

| Color Name | HSL Value | Hex Value | RGB Value | Usage |
|------------|-----------|-----------|-----------|-------|
| Primary Blue | `hsl(217, 91%, 60%)` | `#3b82f6` | `rgb(59, 130, 246)` | Primary actions, links |
| Accent Cyan | `hsl(188, 94%, 39%)` | `#06b6d4` | `rgb(6, 182, 212)` | Accent elements |
| Ring/Focus | `hsl(217, 91%, 60%)` | `#3b82f6` | `rgb(59, 130, 246)` | Focus indicators |

### Tailwind Extended Blues (Used in Gradients)

| Tailwind Class | Hex Value | Usage |
|----------------|-----------|-------|
| `blue-400` | `#60a5fa` | Gradient end point |
| `blue-500` | `#3b82f6` | Gradient mid-point |
| `blue-600` | `#2563eb` | Darker blue accents |
| `blue-900` | `#1e3a8a` | Preferences bg gradient |

---

## Gradient Styles

### Primary Gradients

#### 1. Primary Brand Gradient (Most Common)
```css
/* Tailwind Classes */
bg-gradient-to-r from-primary to-blue-400

/* CSS Equivalent */
background: linear-gradient(to right, #3b82f6, #60a5fa);

/* Usage: Primary buttons, CTAs, user avatars */
```
**Visual:** Blue (#3b82f6) → Light Blue (#60a5fa)

#### 2. Primary Brand Gradient (Diagonal)
```css
/* Tailwind Classes */
bg-gradient-to-br from-primary to-blue-400

/* CSS Equivalent */
background: linear-gradient(to bottom right, #3b82f6, #60a5fa);

/* Usage: Avatar icons, floating elements */
```
**Visual:** Blue (#3b82f6) ↘ Light Blue (#60a5fa)

#### 3. Primary Brand Gradient (Stronger Blue)
```css
/* Tailwind Classes */
bg-gradient-to-br from-primary to-blue-500

/* CSS Equivalent */
background: linear-gradient(to bottom right, #3b82f6, #3b82f6);

/* Usage: Location icons, calendar icons */
```

### Accent Gradients

#### 4. Success/Schedule Gradient
```css
/* Tailwind Classes */
bg-gradient-to-r from-green-500 to-emerald-500

/* CSS Equivalent */
background: linear-gradient(to right, #22c55e, #10b981);

/* Usage: Schedule buttons, success actions, event creation */
```
**Visual:** Green (#22c55e) → Emerald (#10b981)

#### 5. Preferences/Romantic Gradient
```css
/* Tailwind Classes */
bg-gradient-to-r from-pink-500 to-purple-500

/* CSS Equivalent */
background: linear-gradient(to right, #ec4899, #a855f7);

/* Usage: Preferences page, progress bars, romantic elements */
```
**Visual:** Pink (#ec4899) → Purple (#a855f7)

#### 6. Preferences Hover Gradient
```css
/* Tailwind Classes */
bg-gradient-to-r from-pink-600 to-purple-600

/* CSS Equivalent */
background: linear-gradient(to right, #db2777, #9333ea);

/* Usage: Preferences button hover state */
```
**Visual:** Deep Pink (#db2777) → Deep Purple (#9333ea)

### Background Gradients

#### 7. App Body Gradient
```css
/* CSS */
background: linear-gradient(135deg, 
  hsl(222, 47%, 11%) 0%, 
  hsl(215, 25%, 16%) 50%, 
  hsl(222, 47%, 11%) 100%
);

/* Usage: Main app body background */
```
**Visual:** Dark Navy → Slightly Lighter Navy → Dark Navy (creates depth)

#### 8. Preferences Page Gradient
```css
/* Tailwind Classes */
bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900

/* CSS Equivalent */
background: linear-gradient(to bottom right, 
  #1e3a8a, 
  #581c87, 
  #831843
);

/* Usage: Preferences and completion screens */
```
**Visual:** Deep Blue → Deep Purple → Deep Pink

#### 9. Onboarding Gradient
```css
/* Tailwind Classes */
bg-gradient-to-br from-primary/5 via-background to-blue-50/20

/* CSS Equivalent */
background: linear-gradient(to bottom right, 
  rgba(59, 130, 246, 0.05), 
  #0f172a, 
  rgba(239, 246, 255, 0.2)
);

/* Usage: Onboarding page background */
```

### Border Gradients

#### 10. Gradient Border Effect
```css
/* CSS */
.gradient-border {
  background: linear-gradient(45deg, 
    hsl(217, 91%, 60%),  /* Primary blue */
    hsl(188, 94%, 39%)   /* Accent cyan */
  );
  padding: 2px;
  border-radius: 20px;
}

.gradient-border-content {
  background: hsl(222, 47%, 11%);
  border-radius: 18px;
  padding: 1rem;
}

/* Usage: Special cards, featured content */
```
**Visual:** Blue (#3b82f6) ↗ Cyan (#06b6d4)

### Transparent Overlay Gradients

#### 11. Card Highlight Gradient
```css
/* Tailwind Classes */
bg-gradient-to-r from-primary/10 to-blue-400/10

/* CSS Equivalent */
background: linear-gradient(to right, 
  rgba(59, 130, 246, 0.1), 
  rgba(96, 165, 250, 0.1)
);

/* Usage: Highlighted cards, feature sections */
```

### Text Gradients

#### 12. Temperature Display Gradient
```css
.temp-display {
  font-size: 4rem;
  font-weight: 800;
  background: linear-gradient(135deg, #ffffff, #e2e8f0);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Usage: Large display numbers, hero text */
```
**Visual:** White → Light Gray (subtle shine effect)

---

## Glassmorphism Effects

### Glass Effect Classes

#### 1. Standard Glass Effect
```css
.glass-effect {
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.3),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}
```

#### 2. Glass Card
```css
.glass-card {
  background: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 
    0 8px 32px rgba(0, 0, 0, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.1);
}
```

#### 3. Control Button Glass
```css
.control-btn {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.15);
  transition: all 0.3s ease;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.control-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
}
```

#### 4. Mode Badge Glass
```css
.mode-badge {
  background: linear-gradient(45deg, 
    rgba(59, 130, 246, 0.2),   /* Primary with alpha */
    rgba(6, 182, 212, 0.2)     /* Accent with alpha */
  );
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

### Glass Color Values

| Element | Background Alpha | Border Alpha | Blur |
|---------|-----------------|--------------|------|
| Glass Effect | 0.05 (5%) | 0.1 (10%) | 20px |
| Glass Card | 0.05 (5%) | 0.1 (10%) | 20px |
| Control Button | 0.08 (8%) | 0.15 (15%) | 10px |
| Control Button Hover | 0.15 (15%) | 0.15 (15%) | 10px |
| Secondary Button | 0.05 (5%) | 0.1 (10%) | 10px |

---

## Category Colors

### Activity Categories

| Category | Tailwind Class | Hex Value | RGB Value |
|----------|---------------|-----------|-----------|
| Recommended | `text-blue-600` | `#2563eb` | `rgb(37, 99, 235)` |
| Near Me | `text-green-600` | `#16a34a` | `rgb(22, 163, 74)` |
| Dining | `text-orange-600` | `#ea580c` | `rgb(234, 88, 12)` |
| Outdoor | `text-emerald-600` | `#059669` | `rgb(5, 150, 105)` |
| Cultural | `text-purple-600` | `#9333ea` | `rgb(147, 51, 234)` |
| Active | `text-red-600` | `#dc2626` | `rgb(220, 38, 38)` |
| Drinks | `text-amber-600` | `#d97706` | `rgb(217, 119, 6)` |

### Drink Category Sub-Colors

| Drink Type | Icon Color | Active State Background |
|------------|------------|------------------------|
| Coffee | Inherit from Drinks | `bg-amber-500` (#f59e0b) |
| Tea | Inherit from Drinks | `bg-amber-500` (#f59e0b) |
| Alcohol | Inherit from Drinks | `bg-amber-500` (#f59e0b) |
| Non-Alcohol | Inherit from Drinks | `bg-amber-500` (#f59e0b) |
| Boba | Inherit from Drinks | `bg-amber-500` (#f59e0b) |
| Other | Inherit from Drinks | `bg-amber-500` (#f59e0b) |

### Inactive Category States

```css
/* Inactive category button */
bg-secondary/50 text-muted-foreground

/* Translates to: */
background: rgba(255, 255, 255, 0.025);
color: hsl(215, 20%, 65%);
```

---

## Status Colors

### Semantic Status Colors

| Status | CSS Variable | HSL Value | Hex Value | Usage |
|--------|-------------|-----------|-----------|-------|
| Success | `--success` | `hsl(142, 76%, 36%)` | `#16a34a` | Success messages, confirmations |
| Warning | `--warning` | `hsl(38, 92%, 50%)` | `#f59e0b` | Warnings, cautions |
| Error | `--error` | `hsl(0, 84%, 60%)` | `#ef4444` | Errors, destructive actions |
| Destructive | `--destructive` | `hsl(0, 62.8%, 30.6%)` | `#7f1d1d` | Delete buttons, severe warnings |

### Status Utility Classes

```css
/* Text colors */
.text-success { color: hsl(142, 76%, 36%); }
.text-warning { color: hsl(38, 92%, 50%); }
.text-error { color: hsl(0, 84%, 60%); }

/* Background colors */
.bg-success { background-color: hsl(142, 76%, 36%); }
.bg-warning { background-color: hsl(38, 92%, 50%); }
.bg-error { background-color: hsl(0, 84%, 60%); }
```

### Impact Level Colors (Messages)

| Impact | Tailwind Classes | Visual |
|--------|-----------------|--------|
| High | `text-green-600 bg-green-50` | Green badge |
| Medium | `text-yellow-600 bg-yellow-50` | Yellow badge |
| Low | `text-blue-600 bg-blue-50` | Blue badge |

---

## Interactive States

### Button States

#### Primary Button
```css
/* Default */
.button-primary {
  background: hsl(217, 91%, 60%);        /* --primary */
  color: hsl(222, 47%, 11%);             /* Dark text */
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
}

/* Hover */
.button-primary:hover {
  background: hsla(217, 91%, 60%, 0.9);  /* 90% opacity */
}

/* Active/Pressed */
.button-primary:active {
  background: hsl(217, 91%, 55%);        /* Slightly darker */
}
```

#### Secondary Button
```css
/* Default */
.button-secondary {
  background: rgba(255, 255, 255, 0.05);
  color: hsl(0, 0%, 98%);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
}

/* Hover */
.button-secondary:hover {
  background: rgba(255, 255, 255, 0.03); /* --hover-subtle */
  color: hsl(0, 0%, 100%);               /* --hover-text */
}
```

#### Outline Button
```css
/* Default */
border: 1px solid rgba(255, 255, 255, 0.1);
background: hsl(222, 47%, 11%);

/* Hover */
background: rgba(255, 255, 255, 0.03);
color: hsl(0, 0%, 100%);
```

#### Ghost Button
```css
/* Default */
background: transparent;
color: hsl(0, 0%, 98%);

/* Hover */
background: rgba(255, 255, 255, 0.03);
color: hsl(0, 0%, 100%);
```

#### Success Button
```css
/* Default */
.button-success {
  background: #16a34a;                    /* green-600 */
  color: white;
  box-shadow: 0 4px 16px rgba(34, 197, 94, 0.3);
}

/* Hover */
.button-success:hover {
  background: #15803d;                    /* green-700 */
}
```

### Focus States

```css
/* Focus ring */
outline: 2px solid hsl(217, 91%, 60%);   /* --ring */
outline-offset: 2px;

/* Tailwind equivalent */
focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2
```

### Disabled States

```css
opacity: 0.5;
cursor: not-allowed;
pointer-events: none;
```

### Link States

```css
/* Default */
color: hsl(217, 91%, 60%);               /* --primary */

/* Hover */
color: hsla(217, 91%, 60%, 0.8);         /* 80% opacity */
text-decoration: underline;

/* Visited (optional) */
color: hsl(188, 94%, 39%);               /* --accent */
```

---

## Shadow System

### Box Shadows

| Shadow Name | CSS Value | Usage |
|-------------|-----------|-------|
| Glass Shadow | `0 8px 32px rgba(0, 0, 0, 0.3)` | Glass effect cards |
| Glass Inner | `inset 0 1px 0 rgba(255, 255, 255, 0.1)` | Inner highlight |
| Card Shadow | `0 8px 32px rgba(0, 0, 0, 0.2)` | Standard cards |
| Button Shadow | `0 4px 16px rgba(59, 130, 246, 0.3)` | Primary buttons |
| Success Shadow | `0 4px 16px rgba(34, 197, 94, 0.3)` | Success buttons |
| Warning Shadow | `0 4px 16px rgba(251, 191, 36, 0.3)` | Warning buttons |
| Control Shadow | `0 4px 16px rgba(0, 0, 0, 0.2)` | Control buttons |
| Control Hover | `0 6px 20px rgba(0, 0, 0, 0.3)` | Control button hover |

### Glow Effects

```css
/* Personality glow */
.personality-glow {
  box-shadow: 
    0 0 30px rgba(59, 130, 246, 0.3),     /* Blue glow */
    0 0 60px rgba(6, 182, 212, 0.2);       /* Cyan glow */
}
```

### Tailwind Shadow Classes Used

| Class | Effect |
|-------|--------|
| `shadow-lg` | Large shadow |
| `hover:shadow-xl` | Extra large on hover |
| `shadow-lg` with color | Colored shadows via custom CSS |

---

## Color Usage Examples

### Dashboard Header
```jsx
<div className="w-12 h-12 bg-gradient-to-br from-primary to-blue-400 rounded-full">
  <User className="w-6 h-6 text-white" />
</div>
```

### Primary Button
```jsx
<Button className="bg-gradient-to-r from-primary to-blue-400 text-white">
  Get Started
</Button>
```

### Schedule Button
```jsx
<Button className="bg-gradient-to-r from-green-500 to-emerald-500 text-white">
  Schedule
</Button>
```

### Glass Card
```jsx
<Card className="glass-card hover:shadow-xl transition-all duration-300">
  <CardContent>...</CardContent>
</Card>
```

### Category Button (Active)
```jsx
<Button className="bg-primary text-white shadow-lg">
  <Icon className="text-blue-600" />
  Recommended
</Button>
```

### Category Button (Inactive)
```jsx
<Button className="bg-secondary/50 text-muted-foreground hover:bg-secondary">
  <Icon className="text-orange-600" />
  Dining
</Button>
```

### Status Badge
```jsx
<span className="px-2 py-1 rounded-full text-xs font-medium text-green-600 bg-green-50">
  high impact
</span>
```

### Progress Bar
```jsx
<div className="bg-gray-200 rounded-full h-2">
  <div className="bg-gradient-to-r from-pink-500 to-purple-500 h-2 rounded-full" 
       style={{ width: '75%' }} />
</div>
```

---

## Tailwind Color Classes

### Primary Color Scale

| Class | Color |
|-------|-------|
| `text-primary` | `var(--primary)` = `#3b82f6` |
| `bg-primary` | `var(--primary)` = `#3b82f6` |
| `border-primary` | `var(--primary)` = `#3b82f6` |
| `text-primary-foreground` | `var(--primary-foreground)` = `#0f172a` |

### Opacity Variants

| Class | Effect |
|-------|--------|
| `bg-primary/90` | 90% opacity primary |
| `bg-primary/10` | 10% opacity primary |
| `bg-secondary/50` | 50% opacity secondary |
| `from-primary/5` | 5% opacity gradient start |

### Standard Tailwind Colors Used

| Color Family | Common Classes |
|--------------|---------------|
| Blue | `blue-400`, `blue-500`, `blue-600`, `blue-900` |
| Green | `green-500`, `green-600`, `green-700` |
| Emerald | `emerald-500`, `emerald-600` |
| Purple | `purple-500`, `purple-600`, `purple-900` |
| Pink | `pink-500`, `pink-600`, `pink-900` |
| Red | `red-600` |
| Orange | `orange-600` |
| Amber | `amber-500`, `amber-600` |
| Yellow | `yellow-500`, `yellow-600`, `yellow-700` |
| Gray | `gray-200`, `gray-500`, `gray-600` |

---

## Accessibility Considerations

### Contrast Ratios

| Combination | Contrast Ratio | WCAG Level |
|-------------|---------------|------------|
| White text on Background (#0f172a) | 16.59:1 | AAA |
| Muted text (#94a3b8) on Background | 5.82:1 | AA |
| Primary (#3b82f6) on Background | 5.14:1 | AA |
| White on Primary (#3b82f6) | 3.22:1 | AA Large |

### Color Blindness Considerations

- **Avoid red/green only** - Status indicators use shapes/icons alongside colors
- **Blue is safe** - Primary color works for all color blindness types
- **High contrast maintained** - Text always readable on backgrounds

### Focus Indicators

```css
/* Visible focus rings */
focus-visible:outline-none 
focus-visible:ring-2 
focus-visible:ring-ring 
focus-visible:ring-offset-2
```

### Reduced Motion

```css
/* Respect user preferences */
@media (prefers-reduced-motion: reduce) {
  .animate-float,
  .transition-all {
    animation: none !important;
    transition: none !important;
  }
}
```

---

## Quick Reference Card

### Most Used Color Combinations

| Purpose | Background | Text | Border |
|---------|------------|------|--------|
| Default | `--background` | `--foreground` | `--border` |
| Card | `--glass` | `--foreground` | `--glass-border` |
| Primary Action | Primary gradient | White | None |
| Secondary Action | `--secondary` | `--secondary-foreground` | `--border` |
| Success | Green gradient | White | None |
| Error/Destructive | `--destructive` | `--destructive-foreground` | None |
| Muted Text | N/A | `--muted-foreground` | N/A |

### Most Used Gradients

| Name | Tailwind Classes | Usage |
|------|-----------------|-------|
| Primary Gradient | `bg-gradient-to-r from-primary to-blue-400` | Buttons, CTAs |
| Success Gradient | `bg-gradient-to-r from-green-500 to-emerald-500` | Schedule, confirm |
| Pink/Purple Gradient | `bg-gradient-to-r from-pink-500 to-purple-500` | Preferences, romance |
| Background Gradient | `bg-gradient-to-br from-blue-900 via-purple-900 to-pink-900` | Special pages |

---

## File Locations

| File | Purpose |
|------|---------|
| `client/src/index.css` | CSS custom properties, glass effects, utility classes |
| `tailwind.config.ts` | Tailwind theme extension, color variables |
| Component files | Inline gradient and color class usage |

---

*Last Updated: October 2025*
*BlueBoxy Design System v1.0*
