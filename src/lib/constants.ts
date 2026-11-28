export const SPACEX_API_BASE_URL = 'https://api.spacexdata.com/v4';

/**
 * Canonical origin for metadata, the sitemap and robots.txt. One constant so a
 * deployment only has to set `NEXT_PUBLIC_SITE_URL` once.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://spacex-launch-tracker-mu.vercel.app'
).replace(/\/+$/, '');

export const REVALIDATION_TIME_SECONDS = 3600; // 1 hour SWR revalidation

export const MISSION_STATUS = {
  UPCOMING: 'upcoming',
  SUCCESS: 'success',
  FAILED: 'failed',
} as const;

export const SOCIAL_LINKS = {
  SPACEX_OFFICIAL: 'https://www.spacex.com',
  X_TWITTER: 'https://x.com/SpaceX',
  YOUTUBE: 'https://www.youtube.com/@SpaceX',
  API_DOCS: 'https://github.com/r-spacex/SpaceX-API',
} as const;