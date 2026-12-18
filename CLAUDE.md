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

## Workflow
- Show a plan before multi-file changes. Commit after each working step.
