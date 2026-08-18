import type { MetadataRoute } from 'next';
import { SITE } from '@/config/site';
import { fetchLives } from '@/lib/events';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lives = await fetchLives();
  return [
    { url: SITE.url, priority: 1 },
    { url: `${SITE.url}/live`, priority: 0.8 },
    { url: `${SITE.url}/store`, priority: 0.5 },
    ...lives.map((e) => ({
      url: `${SITE.url}/live/${e.id}`,
      lastModified: e.updated_at,
      priority: 0.6,
    })),
  ];
}
