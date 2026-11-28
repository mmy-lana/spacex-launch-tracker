import { NextResponse } from 'next/server';
import {
  fetchUpstream,
  getApiBaseUrl,
  getSimulatedLaunches,
  isMockDataEnabled,
} from '@/services/spacex-api';

const NO_STORE = { 'Cache-Control': 'no-store' };

export async function GET() {
  let res: Response;
  try {
    // Bounded timeout + retry lives in fetchUpstream (REL-001); a hanging
    // upstream can no longer stall this route for tens of seconds. Failed
    // upstream fetches never enter the Next data cache, so the bounded retry
    // cannot poison the `next.revalidate` cache entry below.
    res = await fetchUpstream(`${getApiBaseUrl()}/launches`, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      // Deliberately uncached: this route exists so the manifest reflects the
      // upstream right now (and so an outage surfaces as 503 instead of a
      // cached list that hides it). Page-level ISR caching is untouched.
      cache: 'no-store',
    });
  } catch (error) {
    // Upstream unreachable: propagate an explicit error (never fabricated data).
    if (isMockDataEnabled()) {
      // Dev-only opt-in simulated dataset; every record is labeled "SIMULATED DATA".
      return NextResponse.json(getSimulatedLaunches(), {
        status: 200,
        headers: { ...NO_STORE, 'X-Simulated-Data': 'true' },
      });
    }
    const detail = error instanceof Error ? error.message : 'unknown error';
    return NextResponse.json(
      { error: 'Upstream SpaceX API is unreachable', detail },
      { status: 503, headers: NO_STORE },
    );
  }

  if (!res.ok) {
    return NextResponse.json(
      { error: 'Upstream SpaceX API returned an error', upstream_status: res.status },
      { status: 502, headers: NO_STORE },
    );
  }

  try {
    const data = await res.json();
    return NextResponse.json(data, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Upstream SpaceX API returned an unreadable payload' },
      { status: 502, headers: NO_STORE },
    );
  }
}
