# Glassri design rules, the arsenal

Every rule Glassri ships by, in one place. Sources: the pack's own
design system, plus motion rules learned from a public UI animation
reel by Ale, @aletmp.design, "Cheap to Premium: 5 motion fixes"
(Dec 10, 2026). Patterns only, original implementation throughout.

## Material

- Matte Liquid Glass on every surface: translucent panels, backdrop
  blur, hairline luminous borders, soft inner highlight, layered depth.
  Zero flat opaque panels, zero glare, zero reflection streaks.
- Reading first, glass second. Text contrast holds over any backdrop:
  adaptive tint and ink keep 4.5 to 1, solid tier covers contrast,
  forced colors, and reduced transparency needs.
- Refraction tiers: Chromium bends light at the rim, Safari and Firefox
  take frost, reduced transparency and forced colors take solid.

## Spacing, six numbers

- Allowed spacing values: 4, 8, 12, 16, 20, 32, plus 0. Tokens
  `--glassri-space-1` through `--glassri-space-6`.
- Inside bigger than outside: card padding 20 against card gap 12, so
  each card reads as one group. Compact card padding 16 against 12.
- Demo rhythm in three numbers: shell inset 32 desktop and 20 mobile,
  section gap 32, grid and stack gap 12.
- Fixed heights: row 40, dense row 32, control 40, small control 32,
  badge 24, icon 16 and 20, avatar 24 and 32, sidebar 248, rail 72.
- Six number audit: grep margin, padding, and gap values before
  shipping a surface. Anything outside the six rounds to the nearest
  token. Hero top at 64, two section gaps, is the one named exception.

## Color, one job each

- Champagne: primary and selected. Emerald: success and live.
  Sapphire: information and answered. Rose: attention.
  Danger red: destructive.
- One champagne border per view. Hover shifts background and shadow,
  never adds a border.

## Motion, five rules

Same app, same pixels, one feels cheap. It is the motion.

1. **Never linear.** Ease-out, a fast start and a soft stop.
   Token `--glassri-ease-out: cubic-bezier(0.22, 1, 0.36, 1)`, spring
   tokens for settle and overshoot. Linear stays only where rotation
   or visibility stepping needs it: spinner rotation, tooltip
   visibility delay.
2. **Stagger lists.** A few milliseconds apart, 40ms steps, instead of
   dropping everything at once. Token `--glassri-stagger: 40ms`,
   utility class `.glassri-stagger`, built into menu, combobox,
   command, morph menu and select, slash, activity, agenda,
   leaderboard, points, suggestions, funnel, donut legend, and
   timeline lists. Delay caps at 320ms so long lists settle fast.
3. **Buttons need a press.** Scale to 0.96, then spring back.
   Token `--glassri-press-scale: 0.96`, applied to every button-like
   control. Lensing thumbs, switch thumbs, check boxes, and drag
   surfaces keep their own physics.
4. **Keep it short.** 200 to 300ms, not a full second. Tokens
   `--glassri-dur-fast: 200ms`, `--glassri-dur: 260ms`,
   `--glassri-dur-slow: 300ms`. Ambient loops (pulse, wave drift,
   shimmer, typing, caret, orb breathing) and user-held progress
   (hold to confirm) sit outside the cap by design.
5. **Open from where you tapped.** Menus, popovers, and combobox lists
   grow from the button, transform origin at the trigger edge, top
   left for start aligned, top right for end aligned. Morph menu and
   morph select carry the same origin logic from measured bounds.

Motion audit: grep transition and animation declarations. Any
non-ambient duration over 300ms, any linear easing outside spinner
and visibility, any press scale other than 0.96 on a button-like
control, and any menu origin at center fails the audit.

## Interaction

- Snap fit everything automatically: auto-fit grids, scroll snapping
  boards, drag settle, slider and indicator snap, charts fit their
  containers, container queries adapt cards to their slot.
- Solid at rest, glass on touch for transient controls. Pointer rim
  light at matte strength.
- Keyboard complete: focus rings survive every preference state,
  Escape closes overlays, arrows move in menus, lists, and boards.
- Reduced motion honored everywhere: morphs become fades, stagger
  turns off, ambient loops stop, feedback stays.

## Layout

- Symmetry and one font scale across phone, tablet, and desktop.
- Distinct accent per demo tab, same background across tabs.
- Concentric radius: nested surfaces step down from the card radius,
  radius card 20, nested 12, small 12, pill 999.
