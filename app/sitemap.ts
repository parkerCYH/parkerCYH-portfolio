import type { MetadataRoute } from 'next';
import { routing } from '@/i18n/routing';
import { getPosts } from '@/lib/posts';
import { pagePaths, siteUrl } from '@/lib/seo';

export default function sitemap(): MetadataRoute.Sitemap {
    return routing.locales.flatMap((locale) => [
        ...pagePaths.map((path) => ({ url: `${siteUrl}/${locale}${path}` })),
        ...getPosts(locale)
            .filter((post) => !post.draft)
            .map((post) => ({
                url: `${siteUrl}/${locale}/blog/${post.slug}`,
                lastModified: post.updatedAt ?? post.publishedAt,
            })),
    ]);
}
