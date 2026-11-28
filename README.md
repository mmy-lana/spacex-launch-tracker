# 🚀 SpaceX Launch Tracker

A launch-schedule and countdown dashboard for SpaceX missions, built with **Next.js 16 (App Router)**, **TypeScript**, and **Tailwind CSS v4**.

🌐 **Live demo:** [spacex-launch-tracker-mu.vercel.app](https://spacex-launch-tracker-mu.vercel.app)

---

## 📌 What this project is

A browsable record of the published SpaceX launch schedule: the next scheduled flight with a live countdown, a searchable/sortable manifest of past and upcoming missions, and a detail route per flight with its mission notes, payload figure and the specifications of the vehicle that actually flew it.

> **What it does not claim.** This is *schedule and manifest data*, not live flight telemetry. There is no telemetry feed, no engine data and no host tracking: the countdown is derived from the published `date_utc` of the next scheduled launch. Where the upstream API has no data (a mission with no linked rocket, no mission notes, no payload mass), the UI says so explicitly instead of filling the gap.

---

## ⚠️ Data source and failure semantics

- All launch and vehicle data comes from the public [SpaceX REST API (v4)](https://github.com/r-spacex/SpaceX-API), fetched server-side and revalidated hourly (ISR, `revalidate = 3600`). It is **not** a real-time feed.
- The upstream is intermittent — HTTP 525 (Cloudflare) responses and outright hangs have both been observed. The app never fabricates data to paper over an outage:
  - `/api/launches` answers **503** when the upstream is unreachable and **502** when it answers with an unreadable payload. It is `cache: 'no-store'` on purpose, so a cached list can never hide an outage.
  - Pages render explicit states: "Launch schedule unavailable" (home, build-time/ISR outage), "MANIFEST UNAVAILABLE" with a **Retry** action (manifest), "UPSTREAM DATA UNAVAILABLE" (flight detail). A 404 is only produced when the upstream dataset was readable and genuinely does not contain the flight.
- Upstream fetches are bounded: 5 s per attempt, 6 s total budget, 2 attempts, 250 ms backoff. A hung upstream cannot hang a page, a build, or an API route.
- Launch state is derived from the wall clock first and the upstream `upcoming` flag second (with a 2 h grace window after the scheduled time), so a stale flag cannot label a three-day-old mission "upcoming".
- **Local development only:** `SPACEX_MOCK_DATA=1` opts into a simulated dataset in which every record is prefixed **"SIMULATED DATA"** and the API route sets `X-Simulated-Data: true`. The flag is ignored in production builds.

---

## ✅ Verification

Every number below was measured in this repository on Node 24.16.0. The gate is `npm run verify`.

| Gate | Command | Measured result |
|---|---|---|
| Lint | `npm run lint` | ESLint 9 + `eslint-config-next`, 0 problems |
| Types | `tsc --noEmit` | 0 errors (strict) |
| Unit tests | `npm test` | **12/12** passing (`node --test`, native TS type stripping, no bundler) |
| Production build | `npm run build` | 8 routes: `/`, `/launches`, `/launches/[flightNumber]`, `/api/launches`, `/robots.txt`, `/sitemap.xml`, `/_not-found` |
| UI regression | `npm run verify:ui` | **297/297** checks — 3 routes × 9 viewports (320→1920 px) + headers/SEO/outage/latency phases |
| Flow regression | `npm run verify:flows` | **23/23** checks — search, filters, sort, navigation, skip link, countdown tick, mobile layout |
| Dependency audit | `npm audit --omit=dev` | **0 vulnerabilities** in production dependencies |

The two browser probes run a **production build** (`next build` + `next start`) against a local fixture upstream (`scripts/fixture-api.mjs`, invented mission and vehicle names), so nothing in the verification path touches the real API or the network. What they assert, per route and viewport:

- **axe-core 4.14.1** with `wcag2a, wcag2aa, wcag21a, wcag21aa, best-practice` → 0 violations.
- No horizontal document overflow; every interactive target ≥ 24×24 px; every control has an accessible name; exactly one `h1`; `header`/`main`/`footer` landmarks.
- A self-compositing **text-contrast walk** over every text node (alpha-composited against resolved backgrounds, 4.5:1 normal / 3:1 large) → 0 failures.
- A visible **focus ring of ≥ 2 px** on every focusable element it can reach.
- Response headers (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`), no `X-Powered-By`, canonical/OG/description metadata, a fetchable favicon, `robots.txt`, `sitemap.xml`, and a 404 for an unknown flight.
- Degradation: a server pointed at a dead upstream must render the outage panels, and a server pointed at a hanging upstream must answer `/api/launches` with 503 in under 8 s.

**Honest limits of this verification.** The probes are headless: they measure layout, computed styles and DOM state, but they do not evaluate rendered pixels, pointer gestures, or a real screen reader. Real-device rendering, Safari/Firefox, and the live Vercel deployment depend on the upstream API's availability and are not covered here.

### Running the probes yourself

```bash
npm run verify                 # lint → types → tests → build → both browser probes
npm run verify:ui              # UI/contrast/header/outage probe only
npm run verify:flows           # interaction probe only
npm run fixture                # the fixture upstream on :4317, for manual poking
```

The probes need a Chromium binary: set `CHROME_BIN` to one, or let them find a Playwright browser cache (`PLAYWRIGHT_BROWSERS_PATH` or the default caches).

---

## 🎨 Palette

The theme is **closed**: `src/app/globals.css` starts with `--color-*: initial`, which deletes every stock Tailwind hue, then declares only the five families this app uses. There are no `slate`/`cyan`/`emerald`/`rose` tokens left in the source — a mistyped colour class fails loudly instead of quietly inheriting someone else's palette.

| Family | Role |
|---|---|
| `graphite` (50–950) | The neutral ramp: a dark console surface, from page canvas (`graphite-950`) through borders to body text (`graphite-50`) |
| `plume` (50–950) | Ignition copper — the single accent: primary actions, links, focus rings, live state |
| `dusk` (50–950) | Scheduled/upcoming state (violet), deliberately distinct from "live" |
| `go` (50–950) | Successful flights |
| `abort` (50–950) | Failed flights and destructive affordances |

Measured contrast of the pairings the UI actually ships (WCAG 2.x ratio, higher is better):

| Pair | Ratio | Use |
|---|---:|---|
| `graphite-50` on `graphite-950` | 17.67:1 | primary body text |
| `graphite-200` on `graphite-950` | 12.61:1 | secondary text |
| `graphite-300` on `graphite-950` | 8.49:1 | labels, captions |
| `graphite-400` on `graphite-950` | 5.74:1 | muted metadata (still AA) |
| `graphite-950` on `plume-400` | 8.40:1 | primary button label |
| `plume-300` on `graphite-950` | 10.36:1 | links, live accent text |
| `dusk-300` on `dusk-950` | 7.78:1 | "upcoming" badge |
| `go-300` on `go-950` | 7.55:1 | "successful" badge |
| `abort-200` on `abort-950` | 9.50:1 | "failed" badge |

`graphite-400` on `graphite-800` measures 3.82:1 and is therefore **not** used for text — only for icon strokes and muted borders (which need 3:1).

All motion respects `prefers-reduced-motion`, and `:focus-visible` is a single global 2 px `plume-400` outline with a 2 px offset.

---

## ✨ Features

- **Countdown to the next published launch**, with an honest state machine — `NEXT MISSION`, `LIVE LAUNCH IN PROGRESS` (inside the launch window), `MISSION COMPLETE`, `TBD` — instead of a zeroed grid when there is nothing to count down to.
- **Flight manifest** with labelled search, a status filter group (`aria-pressed` buttons, All / Upcoming / Successful / Failed), chronological sort, and a polite live count of results.
- **Flight detail route** (`/launches/[flightNumber]`) with mission notes, payload mass, static-fire date, and the specifications of the vehicle linked to *that* mission — or "NO VEHICLE SPECIFICATIONS ON RECORD" when the API has none.
- **Server-side API proxy** (`/api/launches`) that exists because the browser cannot call the upstream directly (CORS) and because honest error propagation belongs in one place.
- **Accessible by construction:** skip link, one `h1` per route, ordered headings, visible focus, 24 px minimum targets, labelled controls, `aria-live` result counts, and AA contrast measured in CI.

---

## 🛠️ Tech stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript 5 (strict) · Tailwind CSS v4 (`@theme`, no `tailwind.config`) · framer-motion · lucide-react · date-fns · clsx + tailwind-merge · Node's built-in test runner · Playwright + axe-core (dev only)

---

## 🚀 Getting started

Requires **Node ≥ 20.9** (declared in `engines`) and npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

### Environment (all optional)

Copy `.env.example` to `.env.local`.

| Variable | Scope | Purpose | Default |
|---|---|---|---|
| `SPACEX_API_URL` | server-only, runtime | Override the upstream API base URL at runtime (used by the probes to point a production build at a local fixture) | `https://api.spacexdata.com/v4` |
| `NEXT_PUBLIC_SPACEX_API_URL` | build-time | Same override, but inlined into the client bundle — prefer `SPACEX_API_URL` | unset |
| `NEXT_PUBLIC_SITE_URL` | build-time | Canonical origin for metadata, `robots.txt` and `sitemap.xml` | `https://spacex-launch-tracker-mu.vercel.app` |
| `SPACEX_MOCK_DATA` | dev only | `1` serves the "SIMULATED DATA" dataset; ignored in production | unset |

---

## 🏛️ Project structure

```text
src/
├── app/                  # routes: /, /launches, /launches/[flightNumber], /api/launches,
│                         #         robots.ts, sitemap.ts, layout, error boundaries
├── components/
│   ├── ui/               # primitives: Button, Badge, Card, Spinner, CountdownTimer
│   ├── common/           # Header, Navbar, Footer
│   └── features/         # countdown, launches (card/grid/filter/detail), rockets
├── hooks/                # useCountdown (hydration-safe tick), useLaunches
├── lib/                  # constants, display-status derivation, formatters
├── services/             # SpaceX API client: bounded fetch, typed errors, no silent fallbacks
└── types/                # Launch, Rocket, API shapes
scripts/
├── fixture-api.mjs       # local SpaceX-v4 fixture (ok | hang | error500 | partial)
├── browser.mjs           # Chromium resolution + viewport matrix
├── ui-probe.mjs          # axe/layout/contrast/header/outage/latency probe
└── flow-probe.mjs        # interaction probe
tests/                    # node:test unit tests for the pure derivations
```

---

## 🔧 Tooling notes

- `AGENTS.md` / `CLAUDE.md` carry a `nextjs-agent-rules` block that `next dev` regenerates automatically. Treat them as tooling artifacts: edits inside that block are rewritten on the next `dev` run (INFRA-001).
- `npm audit` reports 7 moderate advisories in **dev-only** dependencies (the ESLint/bundler chain). Production dependencies are clean; the dev-only advisories are disclosed here rather than suppressed.

---

## 📜 License and trademark disclaimer

- **Source code:** MIT — see [LICENSE](LICENSE) and [NOTICE](NOTICE).
- This is an **unofficial, personal project**. It is not affiliated with, endorsed by, or sponsored by Space Exploration Technologies Corp. ("SpaceX").
- "SpaceX", "Falcon", "Falcon Heavy", "Starship" and related names and marks are trademarks of Space Exploration Technologies Corp. The MIT license covers this source code only and grants no rights to those marks.
- Mission names, dates and vehicle data are retrieved from the public SpaceX REST API. Mission imagery would be hot-linked from URLs that API provides and remains the property of its respective owners.
