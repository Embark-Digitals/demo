# DESIGN_SYSTEM

## Overview
This document defines the premium visual design system for Insight 360, translating the `UI.jpeg` atmospheric language into a set of practical, reusable tokens and guidelines.

## 1. Color Strategy
**Base & Backgrounds:**
- **Atmospheric Outer**: `bg-ink-950` with radial amber glow (`radial-gradient(...)`).
- **Surface 0 (App Shell Base)**: Deep graphite (`rgba(15, 23, 42, 0.4)` - `bg-slate-900/40`).
- **Surface 1 (Primary Panels)**: Darker graphite/charcoal (`rgba(15, 23, 42, 0.6)` - `bg-slate-900/60`).
- **Surface 2 (Nested Cards/Controls)**: Solid or slightly translucent graphite (`bg-slate-800/80` or `bg-slate-800`).

**Functional Colors:**
- **Primary Data / Intelligence**: Cool blue (`text-blue-400`, `bg-blue-500`) and Teal (`text-teal-400`).
- **Environmental & Opportunity (Amber)**: Warm amber (`text-amber-500`, `bg-amber-500/10` for glows/focus, `border-amber-500/30` for active states).
- **Positive (Green)**: Emerald (`text-emerald-400`, `bg-emerald-500/10`).
- **Risk (Red)**: Rose/Red (`text-rose-400`, `bg-rose-500/10`).
- **Persona / Research (Purple)**: Violet (`text-violet-400`).

## 2. Surface Hierarchy (Glass & Opacity)
Do not apply heavy glass to everything. Readability is paramount.

- **`surface-shell`**: Applied to the main application container. High blur (`backdrop-blur-2xl`), low opacity (`bg-slate-950/40`), subtle white top/left highlight border.
- **`surface-panel`**: Applied to primary content areas. Medium blur (`backdrop-blur-md`), medium opacity (`bg-slate-900/60`).
- **`surface-card`**: Applied to nested metrics or charts. Low blur, high opacity (`bg-slate-800/80` or `bg-slate-800`).
- **`surface-solid`**: Applied to long reports, data grids, and governance timelines. Opaque (`bg-slate-900`).

## 3. Shadows and Depth
- **Environmental Shadow**: Large, soft drop shadow around the application shell to float it above the atmosphere (`shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)]`).
- **Panel Shadow**: Subtle internal shadows to lift panels above the shell (`shadow-lg shadow-black/40`).

## 4. Border and Radius
- **Shell Radius**: `rounded-3xl` (24px).
- **Panel/Card Radius**: `rounded-2xl` (16px).
- **Control/Button Radius**: `rounded-xl` (12px).
- **Border Highlights**: Use inset box shadows or 1px borders with `border-white/5` or `border-white/10` to create glass edges.

## 5. Typography
- **Headings**: `tracking-tight`, crisp white (`text-slate-50`).
- **Values/Metrics**: `tracking-tight`, large size, high contrast.
- **Metadata/Labels**: `text-slate-400` or `text-slate-500`, standard or slightly wide tracking.

## 6. Motion
- Use `transition-all duration-300 ease-out` for hover states, active states, and panel reveals. Avoid continuous pulsing or floating animations that distract from data.

## 7. Responsive Breakpoints
- **Desktop (`lg`, `xl`, `2xl`)**: Full floating shell, visible atmosphere, detached sidebar.
- **Tablet (`md`)**: Reduced outer margins, flexible grid, visible but smaller shell.
- **Mobile (`< md`)**: Shell removed, edge-to-edge layout, bottom or drawer navigation.

## 8. Accessibility Notes
- Ensure contrast on glass panels remains WCAG compliant. If background is too light, decrease transparency or increase text lightness.
- Respect `prefers-reduced-motion` for all transitions.
- Maintain existing ARIA labels and semantic landmarks.
