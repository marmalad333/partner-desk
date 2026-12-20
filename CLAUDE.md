# Partner Desk (prototype)
A dashboard for Partner Relationships Specialists (PRS): a small state agency team that supports a statewide network of community organizations helping people with unemployment claims. PRS staff don't serve claimants directly. They train, check in with, and respond to partners.

Today there is no tool. Partner info lives in spreadsheets, email, and notes.

## Scope
- /before recreates that patchwork on purpose. It's exempt from the design rules below. Don't "fix" it unless I ask.
- Both screens read from the same data in src/data. Never fork the data per screen.
- Everything is fictional: no real people, organizations, or agency policies. Phone numbers use 555-01xx only.

## Domain
- Partner tiers: Full-service (one-on-one claim help), Referral (basic guidance, refers on), Host (event space and/or computers).
- Check-in cadence by tier lives in src/config. Never hardcode it in components.

## Design rules
- Use shadcn/ui components and Tailwind tokens only; no one-off styles.
- WCAG 2.2 AA: never use color alone for status or tier; every action is keyboard reachable.
- Dense but scannable: 40px rows, tabular numbers, left-aligned text.
- Prefer side panels over modals; never block the table.

## Visual direction
Civic, warm, and trustworthy: a well-made public-service tool, not a generic SaaS template. All values live as theme tokens in src/index.css (light and dark). Never add a hex or oklch value in a component.
- Surfaces: `bg-background` (warm off-white) for the page, `bg-card` (white) with `ring-1 ring-border shadow-card` for cards and table containers. `bg-sidebar` for the nav.
- Accent: one deep teal, `primary`, for primary actions, links (`text-link`), focus rings (`ring`), the active nav bar, and icons. No second accent color.
- Tier colors (`chart-1` blue Full-service, `chart-2` orange Referral, `chart-3` green Host; aliases `tier-*`) are for data only: charts, legends, and the tier shape. Never for UI chrome, text, or borders. Show a partner's tier with `TierBadge`: a neutral outline badge (`text-foreground`, `border-badge-border`) holding the tier's map shape (circle, square, triangle) filled with `tier-shape-*` (the chart hue, darkened only where needed), then the tier name. Shape and name carry the meaning, so the color is extra. Shape fill and badge border are 3:1+ on the card in both themes; recheck when changing a `chart-*`, `tier-shape-*`, or `badge-border` token.
- Status pills: request status (New, In progress, Waiting on agency, Closed), support ticket status, and training status (Not started, In progress, Complete) render as `StatusPill`: a soft tint (`status-*`) with dark text (`status-*-foreground`), a `status-*-border`, a small Lucide icon, and the text label, so color is never the only signal. Tones: new blue, in progress amber, waiting violet, closed/complete green, not started gray. These, plus the tier shape in `TierBadge`, are the only colors besides teal allowed in UI, and status colors are only for state: never tier, chrome, or other text. Pill text is 7:1+ and borders 3:1+ on every surface in both themes; recheck when changing a `status-*` token.
- Contrast: every text token meets WCAG AA on every surface (muted-foreground 6:1+, teal 5.9:1+, white on teal 6.8:1). Recheck with a contrast script when changing a token.
- Type: page titles `text-2xl font-semibold` (24px) via `PageHeader`; section titles `text-base font-semibold` (16px) with a Lucide icon via `SectionHeading`; body `text-sm` (14px, the body default); `tabular-nums` on numbers.
- Icons: Lucide only (the one exception is the tier shape from `TierShape`), `aria-hidden`, `text-primary` on summary cards and section headings. Nav items get one icon each, set in src/config/nav.ts.
- People and partners: `InitialAvatar` (initials, neutral fill, never tier-colored, hidden from screen readers since the name is beside it).
- Accent hover: `hover:bg-primary-hover` (darker teal), never an opacity fade, so text contrast holds.
- Forms and actions: a `SidePanel` (non-modal Sheet; focus to first field, back to the opener on close) with `FormField` for label, hint, and error. Validate on submit, focus the first invalid field, and confirm saves with a toast. On-screen edits go through `useCrm()` in src/state, never into src/data.
- App shell: every app page renders inside `AppShell` (sidebar on wide screens, top bar plus menu Sheet below 768px). Add pages to src/config/nav.ts. The current page is marked by `aria-current`, semibold text, and a teal indicator bar, not color alone. The landing page and /before stay outside the shell.

## Workflow
- Show a plan before multi-file changes. Commit after each working step.
