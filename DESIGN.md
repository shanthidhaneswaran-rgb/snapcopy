# Design Brief — SnapCopy

**Tone:** Minimal, utilitarian, print-focused. Professional clarity without formality.

**Differentiation:** Status-driven design with immediate visual state recognition. Order state reflected through semantic badge colors. Transactional workflow emphasis: upload → specify → track.

| Color | OKLCH | Usage |
|---|---|---|
| Primary (Teal) | `0.52 0.16 190` | CTAs, active states, links |
| Success (Green) | `0.65 0.15 140` | Completed orders, approval |
| Warning (Amber) | `0.70 0.12 70` | Pending status, review needed |
| Destructive (Red) | `0.55 0.22 25` | Errors, cancellation |
| Neutral (Off-white) | `0.98 0.01 60` | Light backgrounds |

**Typography:** General Sans (display, geometric clarity) + DM Sans (body, readable) + Geist Mono (file names, code).

**Structural Zones:**
- Header: `bg-card border-b` with logo, user menu
- Main content: `bg-background` with card-based grid
- Order tables: clean, dense, high-contrast text
- File upload: card with dashed border, subtle hover lift
- Status badges: semantic color coding, 8px radius
- Footer: minimal, `bg-muted/30 border-t`

**Shape Language:** 8px border radius (cards), 4px (buttons), subtle 1–2px borders, minimal shadows (xs only).

**Spacing & Rhythm:** Generous whitespace (16px/24px gutters), grid-aligned content, 12px type scale steps.

**Component Patterns:** Simple buttons (primary, secondary), status badges (semantic), file cards (dashed upload area), data tables (striped rows, hover highlight).

**Motion:** Smooth transitions (all 0.3s) on hover/active. No decorative animations.

**Constraints:** No gradients, no decorative blur/backdrop, no emoji. Black and white print-ready. Accessible color contrast (AA+).
