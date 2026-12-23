import type { Metadata } from 'next';
import { routing } from '@/i18n/routing';

export const siteUrl = 'https://parker-cyh-portfolio.vercel.app';

export const pagePaths = [
    '',
    '/about',
    '/contact',
    '/projects',
    '/projects/deep-dive',
    '/projects/playground',
    '/projects/showcase',
    '/blog',
];

export function getAlternates(
    locale: string,
    path: string,
    locales: readonly string[] = routing.locales,
): Metadata['alternates'] {
    return {
        canonical: `${siteUrl}/${locale}${path}`,
        languages: Object.fromEntries(
            locales.map((value) => [value, `${siteUrl}/${value}${path}`]),
        ),
    };
}
