import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/constants';

/**
 * Only the routes that are genuinely linkable without an upstream call: a
 * flight detail URL is discovered from the manifest, not from the sitemap.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: 'hourly', priority: 1 },
    { url: `${SITE_URL}/launches`, changeFrequency: 'hourly', priority: 0.8 },
  ];
}
