# Glassri UI

Glass, cut like a jewel.

Glassri UI is a luxury glass component pack for React, version 0.6.1. Matte Liquid Glass surfaces with rim refraction, champagne accents, accessible controls, auth login pages, voice, gamification, maps, gantt timelines, AI depth, CRM, Liquid, and play sets, and zero runtime dependencies. Reading first, glass second.

## Install

```bash
npm install glassri-ui
```

Or copy the `src/` files (`components.tsx`, `liquid.tsx`, `micro.tsx`, `surfaces.tsx`, `families.tsx`, `depth.tsx`, `play.tsx`, `auth.tsx`) and `src/glassri.css` straight into your project. The source is yours either way.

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

133 components across eight TypeScript files, styled by one stylesheet.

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

**Liquid material and surfaces**
GlassRefractionDefs and GlassRefractSurface (rim refraction kernel: SVG displacement bends the backdrop at the edge, calm readable center, cached maps, rendering tiers with frost fallback on Safari and Firefox, blur budget, off-screen pause, dispersion off by default), GlassAdaptiveSurface (tint and ink solved to hold 4.5 to 1 contrast over any backdrop, hysteresis at the boundary), GlassLensSwitch, GlassLensSlider, GlassLensSegmented (thumbs swell into clear lenses), GlassMorphMenu and GlassMorphSelect (grow from the trigger, fold back), GlassHoldToConfirm, GlassSlideToConfirm, GlassCopyPill, GlassElasticSlider, GlassShareBloom, GlassMergeButton (droplet melts into the body through idle, working, done), GlassScrollEdge (progressive edge fade), GlassShrinkNavbar (minimizes on scroll down, returns on scroll up), GlassTabBar (name pill expands, highlight stretches and snaps), GlassAdaptiveSidebar (collapses to an icon rail), GlassSheet (40, 70, 100 percent detents, flick dismiss), GlassSearchMorph (cancel pill splits off), GlassAgentPanel (folding rail, automations, live call card), GlassMaterialDials (refraction, depth, dispersion, frost as CSS variables)

**CRM workspace**
GlassPipelineBoard (drag and drop deal cards, keyboard Back and Advance moves, live stage totals), GlassDealCard (value, probability bar, owner, close date, hot flag), GlassCustomerCard (stage, lifetime value, health), GlassQuotaRing (animated quota sweep), GlassRevenueChart (area and line, 6 or 12 month toggle, monthly average line, hover values), GlassBarChart (segment revenue), GlassDonutChart (stage mix with legend), GlassFunnelChart (stage conversion), GlassActivityFeed (calls, emails, meetings, notes), GlassTaskList (due dates, priority, assignees), GlassCalendar (month grid, event dots, arrow key days), GlassAgendaList, GlassInvoiceCard (paid, pending, overdue), GlassFilterBar (search, stage chips, owner, sort, clear), GlassQuickActions, GlassAppearanceSwitcher (named looks including Clear Crystal and Frost Veil, regular and clear materials, palette, solid surfaces toggle, frost and roundness with live preview)

**Voice (0.5)**
GlassVoiceOrb (idle, listening, thinking, talking states with a breathing level), GlassWaveform (state driven bars, live analyser input optional), GlassVoiceButton (toggle or press to talk, muted state), GlassConversationBar (orb, waveform, mute, and end call in one glass bar)

**Gamification (0.5)**
GlassStreakCard (streak count, week row, mini calendar, next milestone), GlassMilestoneBadge (bronze, silver, gold, and champagne rarities, locked progress), GlassLeaderboard (ranked entries with delta and current user highlight), GlassPointsFeed (points events with relative time and a running total)

**Map chrome (0.5)**
GlassMapCard (glass frame over any map canvas, zoom, locate, and layers controls, attribution and footer slots), GlassMapMarker (tone pins with accessible popups), GlassClusterPill (grouped places that expand on tap), GlassRouteProgress (route track with stops, distance, and ETA)

**Gantt and views (0.5)**
GlassViewSwitcher (gantt, board, calendar, and table views over one dataset), GlassGantt (draggable day snapped bars, milestone diamonds, zoom levels, keyboard moves, today marker)

**AI thread depth (0.5)**
GlassComposer (prompt with suggestions, slash commands, and file attachments), GlassSuggestionChips, GlassSlashMenu, GlassAttachmentChip, GlassReasoningGroup (unfoldable steps with tool calls), GlassApprovalCard (approve, edit, reject, with the decision kept on record), GlassElicitationForm (mid thread questions, text, select, and checkbox fields with validation), GlassBranchPicker (step through answer variants)

**Accessible charts (0.5)**
GlassChartA11y (chart and data table toggle with a plain language summary), GlassChartDataTable, GlassChartCrosshair (line and bar with snap readout and keyboard travel), GlassHeatmap, GlassRadarChart, GlassLiveLine (streaming points with pause), GlassGauge (threshold zones and ticks). Chart types accept `showDataTable` where a table twin helps.

**Form depth (0.5)**
GlassField (label, hint, and error, warning, and success states wrapping any existing input), GlassNumberField (stepper, formatting, prefix and suffix), GlassOtpField (one time code with completion callback), GlassMeter (zoned meter for strength and capacity), GlassToolbar (grouped actions, roving tabindex, overflow into a More menu)

**Play (0.5)**
GlassGravityTags (draggable pills with lightweight gravity, throw, bounce, settle), GlassNumberTicker (odometer digit columns), GlassStackingCards (scroll driven card stack), GlassElasticLine (pluckable divider with spring return), GlassLetterSwap (letter roll on hover and focus, accessible text preserved)

**Auth (0.6)**
GlassLoginCard (complete login page flow: login, signup, forgot, verify, success modes morphing in place, inline validation, error shake, loading submit, social tiles), GlassAuthShell (wave, split, and centered page frames), GlassAuthWave (layered gradient wave header), GlassSocialButton (Google, Apple, Facebook, Discord, TikTok, GitHub, and X tiles or wide buttons), GlassPasswordField (show and hide toggle, strength meter), GlassAuthTabs (sliding login and signup switch), GlassAuthDivider, GlassAuthSuccess (drawn check celebration). Auth logic sits behind a delegate: implement `GlassAuthDelegate` with `logIn`, `signUp`, `continueWithSocialProvider`, `sendResetCode`, and `verifyResetCode`, each resolving null on success or an error message to show inline. `createGlassDemoAuthDelegate` ships a working in memory version for prototypes.

```tsx
import { GlassLoginCard, createGlassDemoAuthDelegate } from "glassri-ui";

const delegate = createGlassDemoAuthDelegate();

export function LoginPage() {
  return (
    <div className="glassri">
      <GlassLoginCard delegate={delegate} brand="◆ Glassri" onAuthenticated={() => {}} />
    </div>
  );
}
```

## Recipes

Recipes are compositions of existing components, framed in the demo Play tab. They add zero components to the count.

**Auth form**: GlassLoginCard with a GlassAuthDelegate covers the whole flow. Compose manually with GlassAuthShell, GlassAuthTabs, GlassInput, GlassPasswordField, GlassSocialButton, and GlassOtpField for custom steps.

```tsx
<GlassCard>
  <GlassInput label="Email" type="email" autoComplete="email" />
  <GlassInput label="Password" type="password" autoComplete="current-password" />
  <GlassCheckbox title="Remember me" />
  <GlassButton variant="gold">Sign in</GlassButton>
  <GlassDivider label="or" />
  <GlassButton variant="ghost">Continue with passkey</GlassButton>
</GlassCard>
```

**Settings form**: GlassCard, GlassLensSwitch, GlassMorphSelect, GlassElasticSlider, GlassSegmentedControl, GlassHoldToConfirm for destructive actions.

```tsx
<GlassCard>
  <GlassLensSwitch title="Weekly digest" description="One calm summary every Monday." />
  <GlassMorphSelect label="Region" options={regions} />
  <GlassElasticSlider label="Frost depth" min={0} max={100} />
  <GlassHoldToConfirm label="Hold to delete workspace" doneLabel="Workspace deleted" />
</GlassCard>
```

**Pricing block**: GlassSegmentedControl for billing period, GlassPricingCard per tier, GlassBadge on the featured tier, GlassAccordion for billing questions.

```tsx
<GlassSegmentedControl label="Billing period" value={billing} onChange={setBilling}
  options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]} />
<GlassPricingCard name="Atelier" price={billing === "monthly" ? "$49" : "$470"}
  features={["All 133 components", "Voice, maps, gantt, AI depth"]} featured badge="Most loved" />
```

**CRM header**: GlassSearchMorph, GlassQuickActions, GlassAvatar, GlassBadge, GlassMorphMenu, with GlassFilterBar under it for the full workspace.

```tsx
<div className="row">
  <strong>Sales workspace</strong>
  <GlassBadge tone="rose">Q4 close week</GlassBadge>
  <GlassAvatar name="Sri Ramanan" status="online" />
</div>
<GlassSearchMorph placeholder="Search customers or companies" />
<GlassQuickActions actions={actions} />
```

**Agent console**: GlassAgentPanel or GlassAgentStatus, GlassChatBubble, GlassToolCallCard, GlassCitationChip, GlassReasoningGroup, GlassApprovalCard, GlassComposer.

```tsx
<GlassAgentStatus name="Research agent" status="working" detail="Reading the audit" progress={72} />
<GlassChatBubble role="assistant" name="Pavlova">The 0.5 set is wired.</GlassChatBubble>
<GlassToolCallCard name="search_components" status="done" output="133 matches" />
<GlassComposer value={prompt} onChange={setPrompt} onSubmit={send}
  suggestions={["Summarize the 0.5 release"]} slashCommands={commands} />
```

## For coding agents

`llms.txt` at the repository root is the machine readable index of all 133 components with key props. `docs/agent-skill.md` is the agent skill: when to reach for each set, import patterns, theming tokens, and accessibility requirements. Point your coding agent at both before it writes Glassri code.

## Design rules

Full rule set in [docs/design-rules.md](docs/design-rules.md), the arsenal: material, spacing, color jobs, five motion rules, interaction, layout.

- Matte Liquid Glass glassmorphism on every surface: translucent panels, backdrop blur, hairline luminous borders, soft inner highlight, depth layered over the ambient background, zero flat opaque panels. A soft inner light, never glare, never reflection streaks.
- Champagne gold for the moments that matter. Emerald, sapphire, amethyst, and rose as supporting tones.
- Symmetry and one font scale across phone, tablet, and desktop.
- Spacing system, six numbers only: 4, 8, 12, 16, 20, 32. Tokens: `--glassri-space-1: 4px`, `--glassri-space-2: 8px`, `--glassri-space-3: 12px`, `--glassri-space-4: 16px`, `--glassri-space-5: 20px`, `--glassri-space-6: 32px`. Every margin, padding, and gap takes one of the six, or 0. The demo rhythm reads in three numbers: shell inset 32 on desktop and 20 on mobile, section gap 32, grid and stack gap 12, card padding 20, hero 64 top (two section gaps) and 32 bottom. Inside bigger than outside: card padding 20 against a card gap of 12, so content breathes more than the grid does. Semantic tokens: `--glassri-pad-card: 20px`, `--glassri-pad-card-compact: 16px`, `--glassri-pad-panel: 16px`, `--glassri-pad-control-y: 8px`, `--glassri-pad-control-x: 16px`, `--glassri-gap-cards: 12px`, `--glassri-gap-groups: 16px`, `--glassri-gap-sections: 32px`, `--glassri-gap-inline: 8px`, `--glassri-gap-icon: 8px`, `--glassri-row: 40px`, `--glassri-row-dense: 32px`, `--glassri-control: 40px`, `--glassri-control-sm: 32px`, `--glassri-badge: 24px`, `--glassri-icon: 16px`, `--glassri-icon-lg: 20px`, `--glassri-avatar: 24px`, `--glassri-avatar-lg: 32px`, `--glassri-sidebar: 248px`, `--glassri-sidebar-rail: 72px`, `--glassri-radius-card: 20px`, `--glassri-radius-nested: 12px`, `--glassri-radius-sm: 12px`.
- Six number audit standard: before shipping a surface, grep its margin, padding, and gap values. Any number outside 4, 8, 12, 16, 20, 32, and 0 fails the audit and rounds to the nearest token, gaps toward 12, card padding to 20, section breaks to 32. The hero top at 64, exactly two section gaps, is the one named exception.
- Color jobs, one job per color: champagne for primary and selected, emerald for success and live, sapphire for information and answered, rose for attention, danger red for destructive. One champagne border per view. Hover shifts background and shadow, never adds a border, so the single champagne border keeps its meaning.
- Snap fit everything automatically: auto-fit grids reflow and fill width evenly at every viewport, the pipeline board scroll-snaps column to column, drag and drop settles with a spring, sliders and indicators snap to values and items, charts fit their glass containers on resize.
- Smooth as butter motion, five rules: never linear for UI motion, ease-out with a fast start and a soft stop (`--glassri-ease-out`), linear stays only for spinner rotation and visibility stepping. Stagger lists 40ms apart (`--glassri-stagger`, `.glassri-stagger` utility plus built-in menu, command, activity, leaderboard, and chart list surfaces, delay capped at 320ms). Buttons press to scale 0.96 (`--glassri-press-scale`), then spring back. UI animation runs 200 to 300ms (`--glassri-dur-fast: 200ms`, `--glassri-dur: 260ms`, `--glassri-dur-slow: 300ms`), ambient loops and user-held progress sit outside the cap. Menus, popovers, and combobox lists open from the button tapped, transform origin at the trigger edge. Transform and opacity only, tab content slides in the same direction as the indicator.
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

The demo in `demo/` shows every component over a rich gradient backdrop across nine tabs: Overview, Controls, Navigation, Data, Studio, AI, Liquid, CRM, and Play. The Play tab carries voice, gamification, map chrome over a hand drawn street backdrop, a draggable gantt with board, calendar, and table views, accessible charts, form depth, the play set, and the five recipes. The AI tab adds reasoning, approvals, elicitation, branches, and the composer under the original AI set. The CRM tab adds a follow up streak and pipeline leaderboard, and its revenue chart toggles to a data table. Everything works live, keyboard included.

## Requirements

React 18 or newer. Works with Next.js, Vite, and any React setup. No Tailwind required.

## License

MIT. Use it in personal and client projects. Built by Sri.
