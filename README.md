# Glassri UI

Glass, cut like a jewel.

Glassri UI is a luxury glass component pack for React. Matte Liquid Glass surfaces, champagne accents, accessible controls, AI and CRM interface sets, and zero runtime dependencies. Reading first, glass second.

## Install

```bash
npm install glassri-ui
```

Or copy `src/components.tsx` and `src/glassri.css` straight into your project. The source is yours either way.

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

64 components in one TypeScript file, styled by one stylesheet.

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

**CRM workspace**
GlassPipelineBoard (drag and drop deal cards, keyboard Back and Advance moves, live stage totals), GlassDealCard (value, probability bar, owner, close date, hot flag), GlassCustomerCard (stage, lifetime value, health), GlassQuotaRing (animated quota sweep), GlassRevenueChart (area and line, 6 or 12 month toggle, monthly average line, hover values), GlassBarChart (segment revenue), GlassDonutChart (stage mix with legend), GlassFunnelChart (stage conversion), GlassActivityFeed (calls, emails, meetings, notes), GlassTaskList (due dates, priority, assignees), GlassCalendar (month grid, event dots, arrow key days), GlassAgendaList, GlassInvoiceCard (paid, pending, overdue), GlassFilterBar (search, stage chips, owner, sort, clear), GlassQuickActions, GlassAppearanceSwitcher (glass look, palette, frost and roundness with live preview)

## Design rules

- Matte Liquid Glass glassmorphism on every surface: translucent panels, backdrop blur, hairline luminous borders, soft inner highlight, depth layered over the ambient background, zero flat opaque panels. A soft inner light, never glare, never reflection streaks.
- Champagne gold for the moments that matter. Emerald, sapphire, amethyst, and rose as supporting tones.
- Symmetry and one font scale across phone, tablet, and desktop.
- Snap fit everything automatically: auto-fit grids reflow and fill width evenly at every viewport, the pipeline board scroll-snaps column to column, drag and drop settles with a spring, sliders and indicators snap to values and items, charts fit their glass containers on resize.
- Smooth as butter motion: one shared spring-like easing language, transform and opacity only, hover and press states on every interactive element, overlays that animate in and out, and tab content that slides in the same direction as the indicator.
- Accessibility built in: labels, roles, visible focus rings, keyboard support, `prefers-reduced-motion`, and `prefers-reduced-transparency` fallbacks.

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

The demo in `demo/` shows every component over a rich gradient backdrop across seven tabs: Overview, Controls, Navigation, Data, Studio, AI, and CRM. The command palette, drawer, dropdown, popover, date picker, combobox, prompt input, chat, pipeline board drag and drop, revenue toggle, customer filters, calendar, tasks, and appearance switcher all work live.

## Requirements

React 18 or newer. Works with Next.js, Vite, and any React setup. No Tailwind required.

## License

MIT. Use it in personal and client projects. Built by Sri.
