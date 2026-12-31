# Glassri UI

Glass, cut like a jewel.

Glassri UI is a luxury glass component pack for React. Matte Liquid Glass surfaces with rim refraction, champagne accents, accessible controls, AI, CRM, and Liquid interface sets, and zero runtime dependencies. Reading first, glass second.

## Install

```bash
npm install glassri-ui
```

Or copy the `src/` files (`components.tsx`, `liquid.tsx`, `micro.tsx`, `surfaces.tsx`) and `src/glassri.css` straight into your project. The source is yours either way.

## Use

```tsx
import { GlassButton, GlassCard, GlassTabs } from "glassri-ui";
import "glassri-ui/glassri.css";

export function Example() {
  return (
    <div className="glassri">
      <GlassCard>
        <h2>Welcome to the atelier</h2>
        <GlassButton variant="gold">Open the vault</GlassButton>
      </GlassCard>
    </div>
  );
}
```

Wrap your app, or any subtree, in the `glassri` class so the design tokens and font stack apply. Add `glassri-light` alongside it for the light theme.

## Components

86 components across four TypeScript files, styled by one stylesheet.

**Surfaces and actions**
GlassCard, GlassButton (gold, emerald, ghost, danger, loading), GlassIconButton, GlassBadge, GlassAvatar, GlassDivider, GlassEmptyState, GlassSkeleton

**Controls**
GlassInput, GlassSearch, GlassTextarea, GlassSelect, GlassSwitch, GlassCheckbox, GlassSlider, GlassOTP

**Navigation**
GlassNavbar, GlassSidebar, GlassTabs (sliding indicator, per-tab accent, arrow keys), GlassBreadcrumb, GlassPagination

**Overlays**
GlassModal (Escape and backdrop close), GlassToast, GlassTooltip, GlassCommandPalette (filter, arrow keys, Enter, Escape), GlassDropdownMenu, GlassDrawer (side sheet), GlassPopover

**Choices and feedback**
GlassSegmentedControl (sliding indicator), GlassRadioGroup, GlassCombobox (autocomplete), GlassAlert, GlassSpinner, GlassStepper, GlassTimeline

**Commerce and calendar**
GlassPricingCard, GlassDatePicker (month navigation, selected day)

**Data**
GlassStatCard (with sparkline), GlassProgress, GlassTable, GlassAccordion

**AI interfaces**
GlassPromptInput (model picker, Enter to send), GlassChatBubble, GlassTypingIndicator, GlassAgentStatus, GlassToolCallCard, GlassCitationChip, GlassStreamingText

**Liquid material and surfaces (0.4)**
GlassRefractionDefs and GlassRefractSurface (rim refraction kernel: SVG displacement bends the backdrop at the edge, calm readable center, cached maps, rendering tiers with frost fallback on Safari and Firefox, blur budget, off-screen pause, dispersion off by default), GlassAdaptiveSurface (tint and ink solved to hold 4.5 to 1 contrast over any backdrop, hysteresis at the boundary), GlassLensSwitch, GlassLensSlider, GlassLensSegmented (thumbs swell into clear lenses), GlassMorphMenu and GlassMorphSelect (grow from the trigger, fold back), GlassHoldToConfirm, GlassSlideToConfirm, GlassCopyPill, GlassElasticSlider, GlassShareBloom, GlassMergeButton (droplet melts into the body through idle, working, done), GlassScrollEdge (progressive edge fade), GlassShrinkNavbar (minimizes on scroll down, returns on scroll up), GlassTabBar (name pill expands, highlight stretches and snaps), GlassAdaptiveSidebar (collapses to an icon rail), GlassSheet (40, 70, 100 percent detents, flick dismiss), GlassSearchMorph (cancel pill splits off), GlassAgentPanel (folding rail, automations, live call card), GlassMaterialDials (refraction, depth, dispersion, frost as CSS variables)

**CRM workspace**
GlassPipelineBoard (drag and drop deal cards, keyboard Back and Advance moves, live stage totals), GlassDealCard (value, probability bar, owner, close date, hot flag), GlassCustomerCard (stage, lifetime value, health), GlassQuotaRing (animated quota sweep), GlassRevenueChart (area and line, 6 or 12 month toggle, monthly average line, hover values), GlassBarChart (segment revenue), GlassDonutChart (stage mix with legend), GlassFunnelChart (stage conversion), GlassActivityFeed (calls, emails, meetings, notes), GlassTaskList (due dates, priority, assignees), GlassCalendar (month grid, event dots, arrow key days), GlassAgendaList, GlassInvoiceCard (paid, pending, overdue), GlassFilterBar (search, stage chips, owner, sort, clear), GlassQuickActions, GlassAppearanceSwitcher (named looks including Clear Crystal and Frost Veil, regular and clear materials, palette, solid surfaces toggle, frost and roundness with live preview)

## Design rules

- Matte Liquid Glass glassmorphism on every surface: translucent panels, backdrop blur, hairline luminous borders, soft inner highlight, depth layered over the ambient background, zero flat opaque panels. A soft inner light, never glare, never reflection streaks.
- Champagne gold for the moments that matter. Emerald, sapphire, amethyst, and rose as supporting tones.
- Symmetry and one font scale across phone, tablet, and desktop.
- Snap fit everything automatically: auto-fit grids reflow and fill width evenly at every viewport, the pipeline board scroll-snaps column to column, drag and drop settles with a spring, sliders and indicators snap to values and items, charts fit their glass containers on resize.
- Smooth as butter motion: one shared spring-like easing language, transform and opacity only, hover and press states on every interactive element, overlays that animate in and out, and tab content that slides in the same direction as the indicator.
- Accessibility built in: labels, roles, visible two-tone focus rings, keyboard support, `prefers-reduced-motion`, `prefers-reduced-transparency`, `prefers-contrast`, and `forced-colors` tiers, plus a manual solid surfaces toggle.
- Material system: five elevation levels, regular and clear variants (clear carries a 35 percent dimming layer over bright content), named looks (Clear Crystal, Frost Veil, Prism Warp, Deep Dome), one light direction token, noise microtexture, asymmetric rim light, gemstone theme token sets.
- Refraction tiers: Chromium bends light at the rim through an SVG displacement map, Safari and Firefox take the frost tier, reduced transparency and forced colors take the solid tier. Pin a tier with the `tier` prop or `data-glassri-tier` for testing.
- Craft tokens: `linear()` spring easings with overshoot, squircle corners where supported, container query snap fit for cards in any slot.

## Theming

Override the CSS custom properties to make it yours:

```css
.glassri {
  --glassri-champagne: #d4af37;
  --glassri-radius: 26px;
  --glassri-blur: blur(22px) saturate(160%);
}
```

## Demo

```bash
npm install
npm run dev
```

The demo in `demo/` shows every component over a rich gradient backdrop across eight tabs: Overview, Controls, Navigation, Data, Studio, AI, Liquid, and CRM. The command palette, drawer, dropdown, popover, date picker, combobox, prompt input, chat, pipeline board drag and drop, revenue toggle, customer filters, calendar, tasks, appearance switcher, lensing controls, morphing overlays, confirm patterns, sheet detents, tab bar, adaptive sidebar, search morph, agent panel, material dials, and refraction stage all work live.

## Requirements

React 18 or newer. Works with Next.js, Vite, and any React setup. No Tailwind required.

## License

MIT. Use it in personal and client projects. Built by Sri.
