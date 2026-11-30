# ElectroHub Design System (`DESIGN.md`)

## 1. Visual Direction & Brand Identity
**Direction:** *Precision Hardware Studio*  
ElectroHub bridges the editorial product clarity of **Apple** and **Nothing** with the crisp, high-trust information hierarchy of **Linear** and **Stripe**. Instead of loud neon gradients or generic SaaS cards, the interface uses disciplined surfaces, hairline borders, high-contrast typography, and purposeful micro-interactions that put the hardware accessories front and center.

- **Brand Personality:** Precision, calm confidence, tactile clarity, engineered utility.
- **Theme Support:** Light-first precision studio (`#FFFFFF` / `#F8FAFC` surfaces with `#0B0F17` dark hero & navigation accents) + full **Dark Mode** (`#090D16` base, `#111827` elevated surface) toggled via CSS custom properties (`data-theme="dark"` / `.dark`).

---

## 2. Color Tokens (CSS Custom Properties)
Defined in `frontend/src/styles/tokens.css` and mapped into Tailwind CSS (`tailwind.config.js`).

### Light Theme (`:root`)
| Token | Value | Usage |
|---|---|---|
| `--bg-canvas` | `#F8FAFC` | Page canvas |
| `--bg-surface` | `#FFFFFF` | Cards, tables, forms, drawers |
| `--bg-subtle` | `#F1F5F9` | Secondary panels, image frames, filter pills |
| `--bg-hero` | `#0B1120` | Hero / dark showcase bands |
| `--text-primary` | `#0F172A` | Headings, prices, primary labels (`>14:1` contrast) |
| `--text-secondary` | `#475569` | Body copy, descriptions (`>7:1` contrast) |
| `--text-muted` | `#64748B` | Captions, metadata (`>=4.6:1` contrast on white) |
| `--border-hairline` | `#E2E8F0` | Structural 1px borders |
| `--border-strong` | `#CBD5E1` | Input borders, interactive controls |
| `--brand-primary` | `#5B4BFF` | Primary brand accent, links, active nav |
| `--brand-hover` | `#4A3AE8` | Hover state for primary interactive accents |
| `--brand-soft` | `rgba(91, 75, 255, 0.10)` | Active badge fills, focus rings |
| `--accent-mint` | `#10B981` | Stock confirmation, positive metrics |
| `--accent-mint-soft` | `#D1FAE5` | Delivered / verified pills |
| `--accent-amber` | `#D97706` | Low-stock & processing alerts |
| `--accent-danger` | `#DC2626` | Validation errors, destructive actions |

### Dark Theme (`[data-theme="dark"]`)
| Token | Value | Usage |
|---|---|---|
| `--bg-canvas` | `#080C14` | Dark canvas |
| `--bg-surface` | `#0F172A` | Elevated cards, drawers, modals |
| `--bg-subtle` | `#1E293B` | Inputs, nested panels, image backing |
| `--text-primary` | `#F8FAFC` | Primary copy |
| `--text-secondary` | `#CBD5E1` | Secondary copy |
| `--text-muted` | `#94A3B8` | Metadata |
| `--border-hairline` | `rgba(148, 163, 184, 0.18)` | Subtle borders |
| `--brand-primary` | `#7C6FFF` | Accessible indigo-violet on dark |

---

## 3. Typography Scale
- **Display Font:** `'Space Grotesk', system-ui, sans-serif` (`letter-spacing: -0.025em` to `-0.04em`)
- **UI & Body Font:** `'DM Sans', system-ui, sans-serif`
- **Tabular Numerals:** `font-variant-numeric: tabular-nums` on all prices, cart counters, order totals, stock quantities, and analytics KPIs.

| Role | Size (Fluid) | Weight | Line Height |
|---|---|---|---|
| Hero Display | `clamp(2.35rem, 4.5vw, 4.35rem)` | `700` | `1.04` |
| Page Title (`h1`) | `clamp(1.85rem, 3vw, 2.75rem)` | `700` | `1.12` |
| Section Title (`h2`) | `clamp(1.45rem, 2.2vw, 2.15rem)` | `700` | `1.18` |
| Card Title (`h3`) | `1rem` – `1.125rem` | `600` | `1.35` |
| Body | `0.9375rem` – `1rem` | `400` | `1.6` |
| UI Control / Label | `0.875rem` | `600` | `1.4` |
| Micro Eyebrow / Badge | `0.6875rem` – `0.75rem` | `700` | `1.2` |

---

## 4. Spacing, Radii & Elevation
- **Spacing Scale:** `4px` base grid (`4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`).
- **Container Max Width:** `1280px` with `clamp(16px, 3vw, 32px)` horizontal gutter.
- **Border Radii:**
  - `--radius-sm`: `8px` (inputs, compact pills, badges)
  - `--radius-md`: `12px` (buttons, inner list rows, thumbnails)
  - `--radius-lg`: `16px` (product cards, KPI cards, panels)
  - `--radius-xl`: `24px` (featured sections, modals, hero showcase)
- **Shadows (Layered & Restrained):**
  - `--shadow-xs`: `0 1px 2px rgba(15, 23, 42, 0.05)`
  - `--shadow-sm`: `0 4px 14px rgba(15, 23, 42, 0.06)`
  - `--shadow-md`: `0 12px 32px rgba(15, 23, 42, 0.10)`
  - `--shadow-focus`: `0 0 0 3px rgba(91, 75, 255, 0.28)`

---

## 5. Motion & Interaction Rules (Emil Kowalski Inspired)
1. **Purposeful & Fast:** Micro-interactions (buttons, tabs, dropdowns, toasts) complete in `150ms–220ms`; drawers and modals in `240ms–280ms`; scroll reveals in `380ms–480ms`.
2. **Easing:** Primary deceleration curve `cubic-bezier(0.22, 1, 0.36, 1)`; zero cartoonish bounce.
3. **GPU-Only Properties:** Animate only `transform` and `opacity` (plus `MotionConfig reducedMotion="user"` and CSS `@media (prefers-reduced-motion: reduce)`).
4. **Interruptible:** Every drawer, dropdown, search popover, and toast uses `AnimatePresence` so rapid clicks never lock state.
5. **3D Restraint:** One lazy-loaded React Three Fiber interactive hardware showcase canvas in the Hero section with WebGL fallback and `prefers-reduced-motion` static fallback.

---

## 6. Breakpoints & Accessibility Targets
- **Breakpoints:** `320px` (small mobile), `390px` (mobile), `768px` (tablet), `1024px` (small laptop), `1366px` (laptop), `1440px` (desktop), `1920px` (wide desktop).
- **Accessibility (WCAG 2.2 AA):**
  - Minimum `44×44px` touch targets for mobile controls.
  - Explicit `<label>` associations, `aria-invalid` + `aria-describedby` error messages on all forms.
  - `aria-live="polite"` toast notifications & live cart status announcements.
  - Escape-key dismissal and focus management for modals, search command palette, and mobile navigation drawer.
  - Zero `window.confirm()` / `window.alert()` dialogs — replaced with accessible modal dialogs.
