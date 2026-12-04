import type { MetadataRoute } from 'next';
import { SITE_URL, routes } from '@/lib/routes';

export const dynamic = 'force-static';

/** Every page on the site. */
export default function sitemap(): MetadataRoute.Sitemap {
  return Object.values(routes).map((path) => ({ url: `${SITE_URL}${path === '/' ? '' : path}` }));
}
