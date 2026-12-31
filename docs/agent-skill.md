# Glassri UI agent skill

Skill for coding agents building interfaces with Glassri UI, version 0.5.0, 125 components. Read this before writing Glassri code. The full component index lives in `llms.txt` at the repository root.

## When to use Glassri

Use Glassri when the product wants a luxury glass interface: matte Liquid Glass surfaces, champagne accents, calm readable content over a rich ambient background. It fits dashboards, CRM workspaces, AI agent consoles, settings, pricing, and marketing surfaces that should feel crafted rather than flat.

Reach for the sets by job:

- Everyday product UI: surfaces, controls, navigation, overlays, choices, data components.
- AI product UI: prompt input or the composer with suggestions, slash commands, and attachments, chat bubbles, agent status, tool call cards, citation chips, streaming text, agent panel, reasoning groups, approval cards, elicitation forms, branch pickers.
- Voice UI: voice orb, waveform, voice button, conversation bar. Cycle states honestly, mute always reachable.
- Gamification: streak cards, milestone badges, leaderboards with the current user highlighted, points feeds.
- Maps and planning: map card chrome over any canvas, markers with popups, cluster pills, route progress, view switcher, draggable gantt.
- Charts that must read for everyone: chart accessibility wrapper with data table toggle, crosshair, heatmap, radar, live line, gauge. Prefer `showDataTable` where a table twin helps.
- Form depth: field validation wrapper around existing inputs, number field, one time code field, meter zones, toolbar with overflow.
- CRM and revenue UI: pipeline board, deal and customer cards, quota ring, revenue and funnel charts, filter bar, calendar, tasks, invoices.
- Material moments: refraction surfaces, lensing controls, morphing menu and select, confirm gestures, sheet, tab bar, search morph, material dials.
- Playful accents, used sparingly: gravity tags, number ticker, stacking cards, elastic line, letter swap. One playful element per view is plenty. Reading first, glass second.

Do not use Glassri glass for dense legal text, long form reading columns, or print layouts. Use a solid surface tier or plain document styling there.

## Install

```bash
npm install glassri-ui
```

React 18 or newer and React DOM 18 or newer are peer dependencies. Zero runtime dependencies. No Tailwind required. Works with Next.js, Vite, and any React setup.

Alternative: copy the `src/` files and `src/glassri.css` into the project and import from the local path. Keep the file names and class names intact so updates stay easy to merge.

## Import patterns

Import the stylesheet once, at the app root:

```tsx
import "glassri-ui/glassri.css";
```

Import components by name. Named imports only, no default export:

```tsx
import { GlassButton, GlassCard, GlassInput, GlassTabs } from "glassri-ui";
```

Wrap the app, or any subtree, in the `glassri` class so tokens and the font stack apply. Add `glassri-light` for the light theme:

```tsx
export function App() {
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

Conventions:

- Controlled by default where state matters: `value` or `checked` plus `onChange`. Components with `defaultValue` or `defaultChecked` may run uncontrolled.
- Every component exports a props type, for example `GlassButtonProps`. Use it instead of redeclaring prop shapes.
- Item list props take plain objects, for example tab items, menu items, deals, tasks. Check `llms.txt` for the key props per component, then the source type for the full shape.
- Render `GlassRefractionDefs` once per page when using `GlassRefractSurface`.
- Recipes are compositions, not components. Build an auth form, settings form, pricing block, CRM header, or agent console from existing components. Never invent a recipe component or count one in a component total.

## Theming tokens

Theme by overriding CSS custom properties on `.glassri`. Never fork component CSS for a color, radius, or blur change.

```css
.glassri {
  --glassri-champagne: #d4af37;
  --glassri-radius: 26px;
  --glassri-blur: blur(22px) saturate(160%);
}
```

Core tokens:

| Group | Tokens |
| --- | --- |
| Color | `--glassri-ink`, `--glassri-ink-2`, `--glassri-ivory`, `--glassri-ivory-dim`, `--glassri-ivory-faint`, `--glassri-champagne`, `--glassri-champagne-bright`, `--glassri-emerald`, `--glassri-sapphire`, `--glassri-amethyst`, `--glassri-rose`, `--glassri-danger` |
| Surface | `--glassri-surface`, `--glassri-surface-strong`, `--glassri-surface-soft`, `--glassri-border`, `--glassri-border-soft`, `--glassri-shadow`, `--glassri-shadow-sm`, `--glassri-clear-dim`, `--glassri-solid-surface`, `--glassri-solid-ink` |
| Shape and blur | `--glassri-blur`, `--glassri-blur-sm`, `--glassri-blur-md`, `--glassri-blur-lg`, `--glassri-radius`, `--glassri-radius-sm`, `--glassri-radius-pill` |
| Type | `--glassri-font`, `--glassri-font-display` |
| Motion | `--glassri-ease`, `--glassri-spring`, `--glassri-spring-soft`, `--glassri-glide`, `--glassri-dur-fast`, `--glassri-dur`, `--glassri-dur-slow` |
| Focus and light | `--glassri-focus`, `--glassri-focus-ring`, `--glassri-light-angle`, `--glassri-rim-x`, `--glassri-rim-y` |

Light theme: add `glassri-light` next to `glassri`. Named looks (Clear Crystal, Frost Veil, Prism Warp, Deep Dome), material variants (regular, clear), and gemstone palettes are available through `GlassAppearanceSwitcher` and the `look`, `material`, and `elevation` props on liquid surfaces.

Refraction tiers: Chromium bends light at the rim through an SVG displacement map, Safari and Firefox take the frost tier, reduced transparency and forced colors take the solid tier. Pin a tier with the `tier` prop or `data-glassri-tier` for testing. Design so the frost and solid tiers still look intentional.

## Accessibility requirements

Glassri ships labels, roles, keyboard support, visible two-tone focus rings, and reduced motion, reduced transparency, contrast, and forced colors tiers. Composition must keep those guarantees:

- Give every control a real label. `GlassIconButton` requires `label`. Fields take `label`, `hint`, and `error`. Regions such as scroll areas and stacking cards take a `label`.
- Keep keyboard paths intact. Tabs, menus, selects, sliders, the pipeline board, the calendar, and confirm gestures all work from the keyboard. Do not wrap them in click only handlers or remove focus styles.
- Never remove the focus ring. Restyle it through `--glassri-focus` if needed.
- Honor `prefers-reduced-motion` in any custom animation you add beside Glassri. Play components already render static fallbacks under reduced motion. Match that pattern.
- Keep text contrast at 4.5 to 1 or better over the actual backdrop. Over bright or busy imagery, use `GlassAdaptiveSurface` or the clear material dimming layer.
- Announce async results. `GlassMergeButton`, `GlassCopyPill`, and the confirm gestures expose status text. Mirror that with a live region for custom flows.
- Touch targets stay at least 40 pixels. Hover only effects must have a focus or tap equivalent, and must stay off on touch devices.

## Do

- Do wrap in `glassri`, import the CSS once, and use named imports.
- Do compose recipes from existing components and say which components a recipe uses.
- Do theme through tokens, and test dark, light, frost tier, solid tier, and forced colors.
- Do keep one champagne moment per view: the primary action, the featured tier, the key number.
- Do let grids snap fit and fill width evenly at phone, tablet, and desktop sizes.
- Do pause decorative animation off screen and when settled, as the play components do.
- Do check `llms.txt` for the component index before inventing a new component. The set is large; the piece you need probably exists.

## Do not

- Do not add runtime dependencies for Glassri work. No animation library, no icon package requirement, no CSS framework requirement.
- Do not use flat opaque panels, glare, or reflection streaks. Matte glass, soft inner light only.
- Do not hard code colors inside components when a token exists.
- Do not strip aria props, roles, or keyboard handlers, and do not make interactive elements focusable without a keyboard action.
- Do not animate layout properties. Transform and opacity only.
- Do not stack playful motion everywhere. Gravity, elastic, and letter effects are accents.
- Do not claim a component or prop exists without checking `llms.txt` or the source types.
- Do not use em dashes in Glassri copy, docs, or comments. Use commas, colons, or plain hyphens.

## Quick composition examples

Auth form:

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

Settings row with a lensing switch:

```tsx
const regions = [
  { value: "us", label: "United States" },
  { value: "eu", label: "Europe" },
];

<GlassCard>
  <GlassLensSwitch title="Weekly digest" description="One calm summary every Monday." />
  <GlassMorphSelect label="Region" options={regions} />
  <GlassElasticSlider label="Frost" min={0} max={100} />
</GlassCard>
```

Agent console pieces: `GlassAgentPanel` for the rail, `GlassChatBubble` and `GlassToolCallCard` for the transcript, `GlassCitationChip` for sources, `GlassComposer` for suggestions, slash commands, and attachments, `GlassReasoningGroup` for unfoldable steps, `GlassApprovalCard` before consequential actions, `GlassTypingIndicator` while the agent works.
