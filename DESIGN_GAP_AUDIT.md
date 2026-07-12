# DESIGN_GAP_AUDIT

## 1. Overall Composition & Application-Shell Implementation
- **Current State**: A standard full-viewport web application layout with a fixed left sidebar. Flat dark background stretching to browser edges.
- **Reference Characteristic**: A premium application floating inside an atmospheric room environment, resembling a cinematic operating canvas.
- **Recommended Correction**: Establish an atmospheric outer viewport. Create a clearly separated floating application shell with generous outer margins, strong shell radius (24-36px), soft environmental shadow, and subtle amber/cool counter-glows. 
- **Implementation Impact**: High.
- **Priority**: Critical

## 2. Colour Strategy Correction
- **Current State**: Dark blue/ink base with bright primary blue buttons.
- **Reference Characteristic**: Warm amber environmental lighting against dark charcoal and graphite, with sophisticated use of data accents.
- **Recommended Correction**: Do NOT make it an amber monochrome dashboard. Use amber for environmental light, attention, and opportunity. Retain blue/teal for primary intelligence and data. Retain green (positive) and red (risk). Use purple for persona research accents. Active navigation should rely on elevation, border, light, and contrast.
- **Implementation Impact**: Medium.
- **Priority**: Critical

## 3. Controlled Glass Usage & Panel Hierarchy
- **Current State**: A flat grid of identically styled cards with solid dark grey backgrounds.
- **Reference Characteristic**: Clear depth hierarchy. Floating shell uses translucent glass, but readable areas are more solid.
- **Recommended Correction**: Do not apply the same glass panel treatment everywhere. 
  - Floating shell: glass / translucent
  - Primary insights: controlled glass
  - Contextual drawers: glass
  - Long reports / forms: mostly opaque / high-readability
  - Governance / audit: solid structured surfaces
  - Dense chart panels: controlled opacity
- **Implementation Impact**: High.
- **Priority**: Critical

## 4. Focus-Group Experience
- **Current State**: Looks like standard cards.
- **Reference Characteristic**: Immersive product-demo presentation.
- **Recommended Correction**: Give the synthetic focus group a distinct visual composition. Communicate multiple voices, consensus, dissent, highlighted wording, and trust impact. Do not reduce it to a generic card grid or chat interface.
- **Implementation Impact**: High.
- **Priority**: Critical

## 5. Navigation & Header
- **Current State**: Wide left sidebar and attached top bar.
- **Reference Characteristic**: Compact, floating standalone navigation and restrained utility header.
- **Recommended Correction**: Detach the sidebar. Make it a narrow floating panel. Create a slim, floating or deeply integrated top utility bar.
- **Implementation Impact**: High.
- **Priority**: Critical

## 6. Page Scope Expansion
- **Current State**: Various routes (Overview, Message Lab, Decision Brief, About, Governance, etc.) use inconsistent or generic layouts.
- **Recommended Correction**: Explicitly review and refine EVERY route and shared experience (empty states, loading states, Evidence drawers, safety findings, etc.). No route should be left visually inconsistent with the revised shell.
- **Implementation Impact**: High.
- **Priority**: Critical

## 7. Responsive Strategy
- **Recommended Correction**: 
  - **Desktop**: Full floating shell, visible atmosphere, compact sidebar.
  - **Tablet**: Reduced outer margin, simplified depth, flexible nav.
  - **Mobile**: Primarily edge-to-edge, minimal atmospheric framing, bottom nav or accessible drawer, no horizontal overflow.
- **Priority**: Critical

## 8. Typography, Lighting & Depth
- **Current State**: Generic typography and flat depth.
- **Recommended Correction**: Modern, technical, executive typography. Implement CSS `backdrop-filter: blur()`, multi-layered `box-shadow` values, and physical depth through layer overlaps.

## 9. Demo and Safety Labels
- **Recommended Correction**: Preserve and visually integrate all transparency labels (Demo Workspace, Illustrative Data, Synthetic Result, Mock Response, Not Live Data). The redesign must not hide or obscure these critical disclaimers.

## 10. Functional Preservation
- **Recommended Correction**: Do not alter deterministic scoring, mock-data relationships, HashRouter routes, GitHub Pages compatibility, or accessibility mechanisms. Only visual composition changes are permitted.
