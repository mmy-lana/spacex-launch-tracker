# 🚀 SpaceX Launch Tracker & Countdown

A high-performance, real-time SpaceX telemetry dashboard and countdown application built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**.

🌐 **Live Demo:** [spacex-launch-tracker-mu.vercel.app](https://spacex-launch-tracker-mu.vercel.app)

---

## 📌 What Is This Project?

**SpaceX Launch Tracker & Countdown** is a web platform providing real-time flight telemetry, orbital mission countdowns, and historical launch manifests powered by the SpaceX REST V4 API. 

Users can view upcoming missions, monitor live T-Minus countdown timers, filter historical launch records, and inspect rocket vehicle specifications (Starship, Falcon 9, Falcon Heavy).

---

##💡 Why Was This Built? (Engineering Motivation)

Building a real-time tracking application for space launches addresses several frontend architectural challenges:

1. **Hydration-Safe Real-Time State:** Calculating time-sensitive T-Minus countdowns between Server-Side Rendering (SSR) and Client Hydration without triggering React hydration mismatches or cascading render linter warnings.
2. **API Resilience & Proxying:** Preventing browser CORS blocks and upstream Cloudflare errors (HTTP 525) by routing client telemetry requests through an internal Next.js Server Route Handler (`/api/launches`) with automated mock fallback caching.
3. **Atomic & Domain-Driven Design:** Demonstrating strict SOLID design principles by decoupling reusable UI primitives (`Button`, `Card`, `Badge`, `CountdownTimer`) from domain-specific feature modules (`HeroCountdown`, `LaunchFilter`, `LaunchGrid`).
4. **Deep Space Aesthetic:** Delivering a accessible visual theme featuring high-contrast typography, glowing state badges, and responsive telemetry layouts.

---

## ✨ Key Features

- **Real-Time T-Minus Countdown:** Live countdown clock synced to official SpaceX launch schedules.
- **Interactive Flight Manifest:** Client-side search, status filters (`All`, `Upcoming`, `Successful`, `Failed`), and chronological sorting.
- **Dynamic Telemetry Pages:** Dedicated flight detail routes (`/launches/[flightNumber]`) displaying mission logs, static fire dates, and payload specs.
- **Server-Side API Proxy Handler:** Built-in Next.js Route Handler (`/api/launches`) ensuring zero CORS errors and continuous availability during external API downtime.
- **Responsive Deep Space Theme:** High-contrast slate styling with custom glassmorphism components.

---

## 🛠️ Tech Stack

- **Framework:** [Next.js 15+ (App Router)](https://nextjs.org/)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Styling:** [Tailwind CSS](https://tailwindcss.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **Data Source:** [SpaceX REST API V4](https://github.com/r-spacex/SpaceX-API)
- **Deployment:** [Vercel](https://vercel.com)

---

## 🚀 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/mmy-lana/spacex-launch-tracker.git
cd spacex-launch-tracker
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🏛️ Project Architecture

```text
src/
├── app/                  # Next.js App Router (Pages, Layouts, API Routes)
├── components/
│   ├── ui/               # Atomic Primitives (Button, Badge, Card, Spinner, Countdown)
│   ├── common/           # Shared Organisms (Header, Footer, Navbar)
│   └── features/         # Domain Modules (Countdown, Launches, Rockets)
├── hooks/                # Custom React Hooks (useCountdown, useLaunches)
├── services/             # SpaceX Data Fetching & Fallback Cache Services
└── types/                # TypeScript Type Definitions (Launch, Rocket, API)
