/**
 * Local fixture for the SpaceX REST v4 endpoints this app consumes.
 *
 * It exists so the verification probes can drive a *production* build through
 * real HTTP responses (including outages, 5xx and hangs) without touching the
 * public API and without turning on the dev-only simulated dataset. Nothing
 * here ships: it is test infrastructure, and every mission in it is invented.
 *
 *   node scripts/fixture-api.mjs                    # ok mode on an ephemeral port
 *   FIXTURE_PORT=4317 node scripts/fixture-api.mjs  # stable port, for manual QA
 *   FIXTURE_MODE=hang|error500|partial       # misbehave on purpose
 */
import { createServer } from "node:http";

const MODE = process.env.FIXTURE_MODE || "ok";
const HOUR_MS = 60 * 60 * 1000;
const now = Date.now();
const iso = (offsetMs) => new Date(now + offsetMs).toISOString();

const ROCKETS = {
  "fixture-vehicle-alpha": {
    id: "fixture-vehicle-alpha",
    name: "Callisto Alpha",
    type: "rocket",
    active: true,
    stages: 2,
    boosters: 0,
    cost_per_launch: 67000000,
    success_rate_pct: 98,
    first_flight: "2031-02-11",
    country: "Fixture Republic",
    company: "Fixture Launch Services",
    height: { meters: 70, feet: 229.6 },
    diameter: { meters: 3.7, feet: 12 },
    mass: { kg: 549054, lb: 1210547 },
    description: "Two-stage medium-lift vehicle used by this fixture dataset.",
  },
  "fixture-vehicle-beta": {
    id: "fixture-vehicle-beta",
    name: "Vela Heavy",
    type: "rocket",
    active: true,
    stages: 2,
    boosters: 2,
    cost_per_launch: 90000000,
    success_rate_pct: 100,
    first_flight: "2030-11-01",
    country: "Fixture Republic",
    company: "Fixture Launch Services",
    height: { meters: 70, feet: 229.6 },
    diameter: { meters: 12.2, feet: 40 },
    mass: { kg: 1420788, lb: 3132000 },
    description: "Heavy-lift triple-core variant used by this fixture dataset.",
  },
};

const LAUNCHES = [
  {
    id: "fixture-f1",
    flight_number: 101,
    name: "Aurora Relay 1",
    date_utc: iso(26 * HOUR_MS),
    upcoming: true,
    success: null,
    details:
      "Fixture mission: delivers the first Aurora Relay communications satellite to a low-Earth orbit.",
    rocket: "fixture-vehicle-alpha",
    links: { webcast: "https://example.com/aurora-relay-1", patch: { small: null, large: null } },
  },
  {
    id: "fixture-f2",
    flight_number: 100,
    name: "Harbour Survey-3",
    date_utc: iso(9 * 24 * HOUR_MS),
    upcoming: true,
    success: null,
    details: "Fixture mission: ocean-survey constellation replenishment flight.",
    rocket: "fixture-vehicle-beta",
    links: { webcast: null, patch: { small: null, large: null } },
  },
  {
    id: "fixture-f3",
    flight_number: 99,
    name: "Nusantara Comsat",
    date_utc: iso(-3 * 24 * HOUR_MS),
    // Deliberately stale on purpose: the dataset says "upcoming" about a
    // mission that flew three days ago. The UI must not trust this flag.
    upcoming: true,
    success: true,
    details: "Fixture mission: geostationary communications satellite deployment.",
    rocket: "fixture-vehicle-alpha",
    links: { webcast: null, patch: { small: null, large: null } },
  },
  {
    id: "fixture-f4",
    flight_number: 98,
    name: "Kepler Pathfinder",
    date_utc: iso(-11 * 24 * HOUR_MS),
    upcoming: false,
    success: false,
    details: "Fixture mission: second-stage anomaly during ascent; payload lost.",
    rocket: "fixture-vehicle-alpha",
    links: { webcast: null, patch: { small: null, large: null } },
  },
  {
    id: "fixture-f5",
    flight_number: 97,
    name: "Meridian Test Flight",
    date_utc: iso(-20 * 24 * HOUR_MS),
    upcoming: false,
    success: true,
    details: null,
    rocket: "fixture-vehicle-beta",
    links: { webcast: null, patch: { small: null, large: null } },
  },
  {
    id: "fixture-f6",
    flight_number: 96,
    name: "Silent Bell-1",
    date_utc: iso(-40 * 24 * HOUR_MS),
    upcoming: false,
    success: null,
    // No rocket id at all: exercises the "no vehicle on record" fallback.
    rocket: null,
    details: null,
    links: { webcast: null, patch: { small: null, large: null } },
  },
];

function send(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "content-type": "application/json",
    "content-length": Buffer.byteLength(payload),
    "cache-control": "no-store",
  });
  res.end(payload);
}

export function startFixture({ mode = MODE, port = Number(process.env.FIXTURE_PORT) || 0 } = {}) {
  const server = createServer(async (req, res) => {
    const { pathname } = new URL(req.url, "http://127.0.0.1");

    // A hang never answers: it holds the socket open so the probe can prove
    // the app's own timeout bound instead of the fixture's.
    if (mode === "hang") return;
    if (mode === "error500") return send(res, 500, { error: "fixture upstream failure" });

    if (pathname === "/v4/launches") return send(res, 200, LAUNCHES);
    if (pathname === "/v4/launches/next") return send(res, 200, LAUNCHES[0]);

    const rocketMatch = pathname.match(/^\/v4\/rockets\/(.+)$/);
    if (rocketMatch) {
      const id = decodeURIComponent(rocketMatch[1]);
      const rocket = ROCKETS[id];
      // `partial` mode pretends the vehicle catalogue is a 404 while the
      // launch list is healthy: the detail view must degrade honestly.
      if (!rocket || mode === "partial") return send(res, 404, { error: "not found" });
      return send(res, 200, rocket);
    }

    return send(res, 404, { error: `no fixture route for ${pathname}` });
  });

  return new Promise((resolve) => {
    server.listen(port, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, port, close: () => new Promise((done) => server.close(done)) });
    });
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { port } = await startFixture();
  console.log(`fixture api on http://127.0.0.1:${port}/v4 (mode ${MODE})`);
}
