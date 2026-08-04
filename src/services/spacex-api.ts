import { SPACEX_API_BASE_URL, REVALIDATION_TIME_SECONDS } from '@/lib/constants';
import { Launch } from '@/types/launch';
import { Rocket } from '@/types/rocket';

/**
 * Fallback mock launch object for offline development / API outages.
 */
const MOCK_NEXT_LAUNCH: Launch = {
  id: 'mock-starship-ift6',
  flight_number: 168,
  name: 'Starship Flight 6 (Orbital Test)',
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
    'Sixth integrated flight test of Starship and Super Heavy. Includes payload bay deployment test, hot-stage ring recovery, and direct ocean splashdown targeting.',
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
  id: 'starship-v2',
  name: 'Starship',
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
    'SpaceX Starship is a fully reusable, super heavy-lift launch vehicle designed to carry both crew and cargo to Earth orbit, the Moon, Mars, and beyond.',
};

/**
 * Central Data Fetching Service for SpaceX Launches.
 */
export class SpaceXApiService {
  public static async getNextLaunch(): Promise<Launch> {
    try {
      const res = await fetch(`${SPACEX_API_BASE_URL}/launches/next`, {
        next: { revalidate: REVALIDATION_TIME_SECONDS },
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch {
      return MOCK_NEXT_LAUNCH;
    }
  }

  public static async getAllLaunches(): Promise<Launch[]> {
    try {
      // Proxy through internal Next.js route handler when running on client to bypass CORS
      const endpoint =
        typeof window !== 'undefined'
          ? '/api/launches'
          : `${SPACEX_API_BASE_URL}/launches`;

      const res = await fetch(endpoint, {
        next: { revalidate: REVALIDATION_TIME_SECONDS },
      });

      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      const rawData = await res.json();
      const launches: Launch[] = Array.isArray(rawData) ? rawData : rawData.data || [];

      return launches.sort((a, b) => b.flight_number - a.flight_number);
    } catch {
      return [
        MOCK_NEXT_LAUNCH,
        {
          ...MOCK_NEXT_LAUNCH,
          id: 'mock-falcon9-sat',
          flight_number: 167,
          name: 'Falcon 9 | Starlink Group 10-5',
          date_utc: '2026-07-29T04:12:00.000Z',
          upcoming: false,
          success: true,
          details: 'Successful deployment of 22 Starlink V2 Mini satellites to low Earth orbit.',
        },
        {
          ...MOCK_NEXT_LAUNCH,
          id: 'mock-falconheavy-usr',
          flight_number: 166,
          name: 'Falcon Heavy | USSF-124',
          date_utc: '2026-06-15T11:45:00.000Z',
          upcoming: false,
          success: true,
          details: 'Classified payload mission for the United States Space Force.',
        },
      ];
    }
  }

  public static async getLaunchByFlightNumber(flightNumber: string | number): Promise<Launch | null> {
    try {
      const launches = await this.getAllLaunches();
      const match = launches.find((l) => String(l.flight_number) === String(flightNumber));
      return match || null;
    } catch {
      return MOCK_NEXT_LAUNCH;
    }
  }

  public static async getRocketById(rocketId: string): Promise<Rocket> {
    try {
      const res = await fetch(`${SPACEX_API_BASE_URL}/rockets/${rocketId}`, {
        next: { revalidate: REVALIDATION_TIME_SECONDS },
      });
      if (!res.ok) throw new Error(`HTTP error ${res.status}`);
      return await res.json();
    } catch {
      return MOCK_ROCKET;
    }
  }
}