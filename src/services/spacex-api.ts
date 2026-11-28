import { SPACEX_API_BASE_URL, REVALIDATION_TIME_SECONDS } from '@/lib/constants';
import { Launch } from '@/types/launch';
import { Rocket } from '@/types/rocket';

/**
 * Thrown when the upstream SpaceX API cannot be reached or returns an error.
 * Callers must surface this to the user as an explicit error state and must
 * NEVER substitute fabricated launch data in its place.
 */
export class UpstreamError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'UpstreamError';
  }
}

/**
 * Resolves the upstream base URL.
 *
 * `SPACEX_API_URL` is server-only and therefore read at RUNTIME, which is what
 * lets the verification probes point a production build at a local fixture
 * without rebuilding. `NEXT_PUBLIC_SPACEX_API_URL` is kept for deployments
 * that already set it (it is inlined at build time).
 */
export function getApiBaseUrl(): string {
  return (
    process.env.SPACEX_API_URL ||
    process.env.NEXT_PUBLIC_SPACEX_API_URL ||
    SPACEX_API_BASE_URL
  );
}

/**
 * Simulated data is available ONLY in development and ONLY behind an explicit
 * opt-in env flag (`SPACEX_MOCK_DATA=1`). In production this is always false:
 * upstream failures are propagated as explicit errors instead.
 */
export function isMockDataEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.SPACEX_MOCK_DATA === '1';
}

/**
 * Simulated launch objects for offline development ONLY (see `isMockDataEnabled`).
 * Every record is loudly labeled "SIMULATED DATA" so it can never be mistaken
 * for real launch data in the UI.
 */
const MOCK_NEXT_LAUNCH: Launch = {
  id: 'sim-starship-ift6',
  flight_number: 168,
  name: 'SIMULATED DATA — Starship Flight 6 (Orbital Test)',
  date_utc: '2026-08-28T18:00:00.000Z',
  date_unix: 1787853600,
  date_local: '2026-08-28T13:00:00-05:00',
  date_precision: 'hour',
  static_fire_date_utc: '2026-08-20T14:00:00.000Z',
  static_fire_date_unix: 1787148000,
  tdb: false,
  net: false,
  window: 120,
  rocket: 'starship-v2',
  success: null,
  failures: [],
  upcoming: true,
  details:
    'SIMULATED DATA (not a real mission). Sixth integrated flight test of Starship and Super Heavy. Includes payload bay deployment test, hot-stage ring recovery, and direct ocean splashdown targeting.',
  fairings: null,
  crew: [],
  ships: ['GO Discovery', 'GO Searcher'],
  capsules: [],
  payloads: ['Starlink V2 Heavy Prototype'],
  launchpad: 'Starbase Pad A, Boca Chica, TX',
  cores: [
    {
      core: 'Booster 12',
      flight: 1,
      gridfins: true,
      legs: false,
      reused: false,
      landing_attempt: true,
      landing_success: null,
      landing_type: 'Catch',
      landpad: 'Mechazilla Tower 1',
    },
  ],
  links: {
    patch: {
      small: 'https://images2.imgbox.com/eb/0f/R22T1917_o.png',
      large: 'https://images2.imgbox.com/24/f7/xW8tC2n9_o.png',
    },
    reddit: { campaign: null, launch: null, media: null, recovery: null },
    flickr: { small: [], original: [] },
    presskit: null,
    webcast: 'https://www.youtube.com/@SpaceX',
    youtube_id: null,
    article: null,
    wikipedia: null,
  },
  auto_update: true,
};

const MOCK_ROCKET: Rocket = {
  id: 'sim-starship-v2',
  name: 'SIMULATED DATA — Starship',
  type: 'Rocket',
  active: true,
  stages: 2,
  boosters: 0,
  cost_per_launch: 10000000,
  success_rate_pct: 100,
  first_flight: '2023-04-20',
  country: 'United States',
  company: 'SpaceX',
  height: { meters: 121, feet: 397 },
  diameter: { meters: 9, feet: 29.5 },
  mass: { kg: 5000000, lb: 11000000 },
  first_stage: {
    reusable: true,
    engines: 33,
    fuel_amount_tons: 3400,
    thrust_sea_level: { kN: 74500, lbf: 16700000 },
  },
  second_stage: {
    reusable: true,
    engines: 6,
    fuel_amount_tons: 1500,
  },
  engines: {
    number: 39,
    type: 'Raptor',
    version: '3',
    layout: 'concentric',
    propellant_1: 'liquid methane',
    propellant_2: 'liquid oxygen',
    thrust_sea_level: { kN: 2250, lbf: 500000 },
    thrust_vacuum: { kN: 2530, lbf: 570000 },
    thrust_to_weight: 200,
  },
  landing_legs: { number: 0, material: 'Tower Catch System' },
  flickr_images: [
    'https://live.staticflickr.com/65535/52831821033_9486a422eb_b.jpg',
  ],
  wikipedia: 'https://en.wikipedia.org/wiki/SpaceX_Starship',
  description:
    'SIMULATED DATA (not a real specification). SpaceX Starship is a fully reusable, super heavy-lift launch vehicle designed to carry both crew and cargo to Earth orbit, the Moon, Mars, and beyond.',
};

/**
 * Simulated launch manifest for offline development ONLY. Callers must check
 * `isMockDataEnabled()` first. Records are loudly labeled "SIMULATED DATA".
 */
export function getSimulatedLaunches(): Launch[] {
  return [
    MOCK_NEXT_LAUNCH,
    {
      ...MOCK_NEXT_LAUNCH,
      id: 'sim-falcon9-sat',
      flight_number: 167,
      name: 'SIMULATED DATA — Falcon 9 | Starlink Group 10-5',
      date_utc: '2026-07-29T04:12:00.000Z',
      upcoming: false,
      success: true,
      details:
        'SIMULATED DATA (not a real mission). Successful deployment of 22 Starlink V2 Mini satellites to low Earth orbit.',
    },
    {
      ...MOCK_NEXT_LAUNCH,
      id: 'sim-falconheavy-usr',
      flight_number: 166,
      name: 'SIMULATED DATA — Falcon Heavy | USSF-124',
      date_utc: '2026-06-15T11:45:00.000Z',
      upcoming: false,
      success: true,
      details:
        'SIMULATED DATA (not a real mission). Classified payload mission for the United States Space Force.',
    },
  ];
}

function toUpstreamError(error: unknown): UpstreamError {
  if (error instanceof UpstreamError) return error;
  const detail = error instanceof Error ? error.message : String(error);
  return new UpstreamError(`SpaceX API unreachable: ${detail}`);
}

/** Per-attempt upstream timeout (REL-001). */
export const FETCH_TIMEOUT_MS = 5000;

/**
 * Hard ceiling on one upstream call, retries included (REL-001 post-fix
 * verification: a black-hole upstream must be answered within ~6 s).
 */
export const FETCH_TOTAL_BUDGET_MS = 6000;

const FETCH_MAX_ATTEMPTS = 2;
const FETCH_RETRY_DELAY_MS = 250;

export interface FetchUpstreamOptions {
  /** Attempts including the first. Use 1 to disable retry entirely. */
  maxAttempts?: number;
  /** Per-attempt timeout override in milliseconds. */
  timeoutMs?: number;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Upstream fetch with a per-attempt `AbortSignal.timeout()` and a bounded
 * retry budget (REL-001). Semantics:
 *
 * - Each attempt gets a FRESH timeout signal (an aborted signal cannot be
 *   reused). A hung upstream (black-hole) is cut at `timeoutMs` and is NOT
 *   retried — retrying a hang would only double the user-facing stall — so a
 *   black-hole answers within `timeoutMs`, honoring the ~6 s bound.
 * - Fast failures (connection refused/reset, DNS) and transient upstream 5xx
 *   responses get one retry, back off briefly, and still finish inside
 *   `FETCH_TOTAL_BUDGET_MS`.
 * - 4xx responses are returned as-is (caller decides); network failures throw
 *   `UpstreamError`.
 *
 * ISR interaction: the per-attempt `signal` opts out of Next's per-render
 * fetch memoization but NOT out of the persistent data cache, so
 * `next.revalidate` caching is preserved. Failed attempts are never written
 * to the data cache, so a retry can never poison it; only the final
 * successful response is cached.
 */
export async function fetchUpstream(
  url: string,
  init?: RequestInit,
  options?: FetchUpstreamOptions
): Promise<Response> {
  const maxAttempts = Math.max(1, options?.maxAttempts ?? FETCH_MAX_ATTEMPTS);
  const timeoutMs = options?.timeoutMs ?? FETCH_TIMEOUT_MS;
  const deadline = Date.now() + FETCH_TOTAL_BUDGET_MS;

  let lastError: unknown = null;
  let lastResponse: Response | null = null;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const remaining = deadline - Date.now();
    if (remaining <= 0) break;

    try {
      const res = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(Math.min(timeoutMs, remaining)),
      });

      if (res.status >= 500 && attempt < maxAttempts && deadline - Date.now() > FETCH_RETRY_DELAY_MS) {
        // Transient upstream 5xx: bounded retry within the overall budget.
        lastResponse = res;
        await sleep(FETCH_RETRY_DELAY_MS);
        continue;
      }
      return res;
    } catch (error) {
      lastError = error;
      const isTimeout =
        error instanceof Error &&
        (error.name === 'TimeoutError' || error.name === 'AbortError');
      // A timeout means the upstream is hanging: terminal for this call.
      if (isTimeout || attempt >= maxAttempts) break;
      if (deadline - Date.now() <= FETCH_RETRY_DELAY_MS) break;
      await sleep(FETCH_RETRY_DELAY_MS);
    }
  }

  // Prefer the last real upstream response (e.g. a 5xx) over a bare error.
  if (lastResponse) return lastResponse;
  throw toUpstreamError(lastError ?? new Error('upstream fetch budget exhausted'));
}

/**
 * Central Data Fetching Service for SpaceX Launches.
 *
 * Upstream failures are propagated as `UpstreamError` so every caller can
 * render an explicit, honest error state. Fabricated data is never returned
 * in production; simulated data exists only behind the dev-only opt-in flag
 * and is always labeled "SIMULATED DATA".
 */
export class SpaceXApiService {
  public static async getNextLaunch(): Promise<Launch> {
    try {
      const res = await fetchUpstream(`${getApiBaseUrl()}/launches/next`, {
        next: { revalidate: REVALIDATION_TIME_SECONDS },
      });

      if (!res.ok) throw new UpstreamError(`HTTP error ${res.status}`);
      return await res.json();
    } catch (error) {
      if (isMockDataEnabled()) return MOCK_NEXT_LAUNCH;
      throw toUpstreamError(error);
    }
  }

  public static async getAllLaunches(): Promise<Launch[]> {
    try {
      // Proxy through internal Next.js route handler when running on client to bypass CORS
      const isClient = typeof window !== 'undefined';
      const endpoint = isClient ? '/api/launches' : `${getApiBaseUrl()}/launches`;

      const res = await fetchUpstream(
        endpoint,
        { next: { revalidate: REVALIDATION_TIME_SECONDS } },
        isClient
          ? {
              // The `/api/launches` route already applies the bounded upstream
              // retry, so the client fetch must NOT stack another retry on top
              // of it; it only needs a timeout that covers the route's own
              // ~6 s budget (REL-002: the manifest may never hang the page).
              maxAttempts: 1,
              timeoutMs: FETCH_TOTAL_BUDGET_MS + 2000,
            }
          : undefined
      );

      if (!res.ok) throw new UpstreamError(`HTTP error ${res.status}`);
      const rawData = await res.json();
      const launches: Launch[] = Array.isArray(rawData) ? rawData : rawData.data || [];

      return launches.sort((a, b) => b.flight_number - a.flight_number);
    } catch (error) {
      if (isMockDataEnabled()) return getSimulatedLaunches();
      throw toUpstreamError(error);
    }
  }

  public static async getLaunchByFlightNumber(flightNumber: string | number): Promise<Launch | null> {
    // Upstream errors propagate as UpstreamError; `null` means the flight
    // genuinely does not exist in the upstream dataset (a real 404).
    const launches = await this.getAllLaunches();
    const match = launches.find((l) => String(l.flight_number) === String(flightNumber));
    return match || null;
  }

  /**
   * Resolves a rocket by its upstream id (BUG-003: callers must pass the
   * mission's own `launch.rocket`, never a hard-coded id). Accepts either the
   * bare id or the already-populated `Rocket` object some upstream responses
   * carry in `launch.rocket`.
   *
   * Returns `null` when the upstream is healthy but the id is unknown or
   * missing (a genuine 404 — callers render an honest "not on record"
   * fallback). Upstream outages still throw `UpstreamError`.
   */
  public static async getRocketById(rocketRef: string | Rocket): Promise<Rocket | null> {
    if (rocketRef && typeof rocketRef === 'object') return rocketRef;
    const rocketId = rocketRef;
    if (!rocketId) return null;
    try {
      const res = await fetchUpstream(`${getApiBaseUrl()}/rockets/${rocketId}`, {
        next: { revalidate: REVALIDATION_TIME_SECONDS },
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new UpstreamError(`HTTP error ${res.status}`);
      return await res.json();
    } catch (error) {
      if (isMockDataEnabled()) return MOCK_ROCKET;
      throw toUpstreamError(error);
    }
  }
}
