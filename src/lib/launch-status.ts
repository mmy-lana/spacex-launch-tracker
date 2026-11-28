import type { Launch } from '@/types/launch';

/**
 * Display status derived from the wall clock first, the upstream flag second
 * (BUG-002). The upstream `upcoming` flag goes stale whenever the data cache
 * revalidates only hourly, so it must never be trusted verbatim.
 */
export type LaunchDisplayStatus = 'upcoming' | 'success' | 'failure' | 'tbd';

/**
 * Grace window for schedule slips: a launch whose `date_utc` is at most this
 * far in the past may still be about to fly (or just slipped), so it keeps
 * rendering as "upcoming". Matches the app's existing 2 h countdown
 * completion threshold.
 */
export const LAUNCH_STATUS_GRACE_MS = 2 * 60 * 60 * 1000;

/**
 * Derive the display status of a launch from `date_utc` versus now:
 *
 * - `date_utc` in the future, or less than the grace window in the past
 *   → `upcoming` (a slip within the window is not yet "past").
 * - `date_utc` solidly in the past → the launch is OVER regardless of the
 *   stale `upcoming` flag; disagreement is treated as completed/TBD:
 *   `success: true` → `success`, `success: false` → `failure`,
 *   `success: null` → `tbd`.
 * - No parseable date → fall back to the upstream flag.
 */
export function getLaunchDisplayStatus(
  launch: Pick<Launch, 'date_utc' | 'upcoming' | 'success'>,
  nowMs: number = Date.now()
): LaunchDisplayStatus {
  const time = Date.parse(launch.date_utc);

  if (!Number.isNaN(time)) {
    if (time > nowMs - LAUNCH_STATUS_GRACE_MS) return 'upcoming';
    return launch.success === true
      ? 'success'
      : launch.success === false
        ? 'failure'
        : 'tbd';
  }

  if (launch.upcoming) return 'upcoming';
  return launch.success === true
    ? 'success'
    : launch.success === false
      ? 'failure'
      : 'tbd';
}
