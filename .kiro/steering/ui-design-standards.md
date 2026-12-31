---
inclusion: fileMatch
fileMatchPattern: ["**/*.css", "**/*.html", "shared/ui/**", "sites/**/js/**"]
---

# UI design standards

Direction: a dark, restrained, premium engineering console. Modern system typography, clear hierarchy, subtle gradients, honest charts, clear status. No excessive neon, no glassmorphism for its own sake, no generic AI-dashboard look. It must read as a finished product, not a proof of concept (judging criterion: Design).

Shared identity across the four sites: the same tokens, the same evidence card, the same status vocabulary, and visible links to the peer sites. Each site has its own accent.

## 1. Design tokens

**Superseded 2026-12-31 (decision UI-1).** The colours in the tables below are the earlier palette. Current values are in `shared/ui/tokens.css` and each site's `:root`; `tests/foundation/contrast.test.mjs` checks them.

Custom properties use the `--dm-` prefix and live in one shared stylesheet (`shared/ui/tokens.css`, PLANNED in `mesh-foundation`). The runtime owns the `ns-` prefix.

Contrast ratios below were **computed** with the WCAG relative-luminance formula for this document (run on 2026-12-14). Required: 4.5:1 for text, 3:1 for UI components and focus indicators.

**Surfaces**

| Token | Value | Use |
| --- | --- | --- |
| `--dm-bg-canvas` | `#0b1018` | Page background |
| `--dm-bg-surface` | `#111826` | Panels, cards |
| `--dm-bg-raised` | `#172033` | Raised cards, table headers |
| `--dm-bg-overlay` | `#1d2840` | Dialogs, menus |
| `--dm-border` | `#2a3650` | Decorative dividers only |
| `--dm-border-strong` | `#6479a1` | Input and component borders |
| `--dm-focus` | `#ffd166` | Focus ring |

**Text, status and focus, with measured contrast on each surface** (canvas / surface / raised / overlay)

| Token | Value | Canvas | Surface | Raised | Overlay |
| --- | --- | --- | --- | --- | --- |
| `--dm-text-primary` | `#e8edf5` | 16.22 | 15.11 | 13.84 | 12.49 |
| `--dm-text-secondary` | `#a9b6cb` | 9.30 | 8.66 | 7.93 | 7.16 |
| `--dm-text-muted` | `#8e9db6` | 6.94 | 6.47 | 5.93 | 5.35 |
| `--dm-ok` | `#4cc38a` | 8.61 | 8.02 | 7.34 | 6.63 |
| `--dm-warn` | `#e6b34d` | 9.91 | 9.23 | 8.46 | 7.64 |
| `--dm-danger` | `#ff7a7a` | 7.55 | 7.03 | 6.44 | 5.82 |
| `--dm-info` | `#7fb0ff` | 8.68 | 8.08 | 7.40 | 6.68 |
| `--dm-predict` | `#b9a2ff` | 8.78 | 8.18 | 7.50 | 6.77 |
| `--dm-border-strong` (needs 3:1) | `#6479a1` | 4.35 | 4.05 | 3.71 | 3.35 |
| `--dm-focus` (needs 3:1) | `#ffd166` | 13.22 | 12.32 | 11.28 | 10.19 |

All pass. An earlier candidate, `#51648c`, scored 2.75 on the raised surface and failed, which is why `--dm-border-strong` is `#6479a1`.

**Per-site accent.** White text sits on the fill, and the lighter value is used for accent text and icons on dark surfaces. Contrast was measured on the surface background.

| Site | Fill (`--dm-accent`) | White on fill | Accent as text | On surface |
| --- | --- | --- | --- | --- |
| DevOps | `#2f5fcf` | 5.74 | `#7fa6ff` | 7.44 |
| Testing | `#0e7a62` | 5.28 | `#3fd0ac` | 9.16 |
| Repo | `#6a4cc4` | 6.10 | `#b39dff` | 7.77 |
| Tasks | `#a2530f` | 5.55 | `#f0a45e` | 8.61 |

**Spacing, shape, type, motion**

- Spacing scale in px: 4, 8, 12, 16, 24, 32, 48. Radius: 6 (controls), 10 (cards), 14 (dialogs).
- Type: system sans (`system-ui, -apple-system, "Segoe UI", Roboto, sans-serif`) and system mono. Scale in px: 12, 14, 16, 20, 24, 32. Body 14 or 16 with line height 1.5. Tabular numbers in tables and metrics.
- Cards may use one subtle gradient from `--dm-bg-raised` to `--dm-bg-surface`. Shadows are minimal. Borders do the separating.
- Motion 120 to 200 ms, ease-out, for state changes only. Under `prefers-reduced-motion: reduce`, motion is off. **Nothing animates communication that has not happened** (see the timeline).

## 2. Mapping to the runtime's variables

The runtime reads `--ns-font`, `--ns-bg`, `--ns-fg`, `--ns-primary`, `--ns-accent`, `--ns-border`, `--ns-panelbg`, `--ns-msgbg` and `--ns-muted` on `#agent-app` (`templates/assistant.css`). Map them from our tokens: `--ns-bg` to surface, `--ns-fg` to text-primary, `--ns-primary` and `--ns-accent` to the site fill, `--ns-border` to border-strong, `--ns-muted` to text-secondary. Rules from the template:

- White text sits on `--ns-primary` and `--ns-accent`, so both need at least 4.5:1 with white. All four fills above pass.
- Keep `--ns-msgbg` different from `--ns-bg`, or bot replies lose their bubble.
- **Risk: the runtime assumes a light theme in places.** The template's own CSS hardcodes light values for the consent card (`#fffbeb`) and a disabled choice hover (`#fafbfc`), and the dialogs use light defaults. We must override each for dark and check the chat, a form, a choice list, the settings panel, the confirmation dialog and the consent card by eye in a browser. UNVERIFIED until Phase 2.
- Site `button:hover` rules reach the runtime's buttons. Scope our component styles under `.dm-` classes and apply the template's `#agent-app` overrides.

## 3. Status vocabulary

One vocabulary on all four sites. Every status shows an **icon and a text label as well as a colour**, never colour alone. Icons are inline SVG from one shared sprite.

| Domain | Values |
| --- | --- |
| Pipeline run, stage, deployment | `passed`, `failed`, `running`, `queued`, `skipped`, `cancelled` |
| Incident | `open`, `acknowledged`, `investigating`, `awaiting_decision`, `escalated`, `resolved` (final set owned by `docs/data-model.md`) |
| Peer in the mesh | `reachable`, `slow`, `unreachable`, `denied`, `quarantined`, `consent_declined`, `not_consulted` |
| Call or response | `success`, `partial`, `failed`, `timeout` (the contract's values) |
| Severity | `sev1` to `sev4` |
| Evidence label | `VERIFIED_FACT`, `AGENT_FINDING`, `ASSUMPTION`, `PREDICTION` |

**Evidence labels** look different in shape as well as colour: VERIFIED_FACT is a solid chip with a check mark (`--dm-ok`); AGENT_FINDING is a solid chip with a diamond (`--dm-info`); ASSUMPTION is a dashed outline with a question mark (`--dm-warn`); PREDICTION is an outline with an arrow and the word "estimate" (`--dm-predict`).

**Mode badges**, always visible in the header:

- `SIMULATED DATA`, on every screen of every site (D-7).
- A live-model indicator appears only when a real model is in use, naming the provider and model. BYOK is the judge path (D-5 revised), so this is the normal state.
- `SCRIPTED MODE`, only if the optional scripted mode is built (it is the first scope cut), and then whenever it is active. Never hidden, never shown as live AI (D-5). If the mode is cut, this badge does not exist and no screen, README or description mentions it.

If the scripted mode is built, the exact wording of its banner is owned by `docs/inference-plan.md`.

## 4. Evidence card

One shared component, used by every site for a finding. Anatomy, top to bottom:

1. **Header:** label chip, confidence, and a source chip with the site name and its accent.
2. **Statement:** the finding text, rendered with `textContent`.
3. **References:** one chip per `evidenceRef`, showing entity type and id. A chip links to the record on its owning site only where that site supports a deep link. UNKNOWN: needs checking, decided in the site specs.
4. **Footer:** `causalClaim` and `basis` where present, and the request id.
5. **Limitations** for the response appear once above the card list, not per card.

A card is a landmark-free `article` with a heading. It never shows model prose as if it were evidence. Quarantined responses appear as a distinct "quarantined" card with the reason, and the raw text is escaped, clipped and collapsed by default.

## 5. Layout and screens

- **Shell:** a top bar with site name, the two mode badges, mesh status dots (DevOps) and a link to each peer site; a left navigation; a main region. At 760 px and below, the navigation collapses to a menu button. Layout reflows at 320 px without horizontal scrolling at 200% zoom.
- **DevOps screens** (master prompt section 9): Command Center, Deployments, Incidents, Live Investigation, Mesh Network, Delivery Health, Audit Log, Settings. **Analyst sites:** a view of their own data, a capabilities and manifest view, a "requests served" view, and a way to ask their agent a question directly. "Requests served" is limited by browser storage rules and may be impossible. Document what is shown (architecture-standards section 10).
- **Timeline** (Live Investigation): an entry appears only when an event happens, with its real timestamp and duration. No scripted playback and no fake progress.
- **Charts:** SVG from real data only. Each chart has a visible title, axis labels, units, a text summary, and a "show as table" control that gives screen readers the same data. No decorative charts.
- **No** placeholder buttons, dead links, fake charts, hardcoded statistics shown as live, or unexplained scores. Anything shown with a number says where it came from.

## 6. States

Every data view has all four. Text is specific, never "Something went wrong."

| State | Rule | Example copy |
| --- | --- | --- |
| Loading | Only when work is genuinely pending. Say what is loading. Skeletons must not look like data. | "Contacting Testing (deliveryos-testing)…" |
| Empty | Say why it is empty and what to do. | "No incidents yet. Demo data loads on first visit. Use Reset demo data in Settings." |
| Error | Cause, effect, remedy. Show `retryable` as a Retry button. | "Tasks did not answer within 20 s. Task owner and workload are missing from this result. Retry or continue without it." |
| Partial | Say what is missing and how it changes the result. A partial health score shows which inputs are missing. | "Health 72 (partial): task data unavailable." |

Approval prompts name the action, the incident, the evidence it rests on, and that the outcome is **simulated**.

## 7. Accessibility (target WCAG 2.2 AA)

- Contrast as measured above. Never rely on colour alone.
- **Keyboard:** every control reachable and operable, a visible focus ring (2 px `--dm-focus` with a 2 px offset), a logical tab order, no keyboard traps. A skip link as the first control.
- **Landmarks and headings:** `header`, `nav`, `main`, one `h1` per screen, no skipped levels. `lang="en"` on `html`.
- **Tabs and menus:** follow the WAI-ARIA tabs pattern (arrow keys, Home and End, roving tabindex).
- **Dialogs:** use the native `<dialog>` with `showModal()`, as the runtime and the skill template do. Focus starts on a heading, so a stray Enter confirms nothing. Escape closes. Focus returns to the trigger.
- **Live regions:** timeline additions use a polite `role="status"` region. Use an assertive alert only when a decision is needed.
- **Forms:** every input has a visible label. Errors are associated with `aria-describedby`.
- **Targets** are at least 24 by 24 CSS px.
- **Reduced motion** respected. **Text resize** to 200% works.
- **Automated check:** a test computes the contrast of every token pair in the tables above from the CSS, so a token change cannot silently regress it. The rest is a manual checklist per screen, recorded in `docs/validation/`.
