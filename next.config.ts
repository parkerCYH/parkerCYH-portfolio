import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER, PHASE_PRODUCTION_BUILD } from 'next/constants';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
    typedRoutes: true,
    agentRules: false,
    experimental: {
        agentUpgrade: false,
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'placehold.co',
            },
            {
                protocol: 'https',
                hostname: 'avatars.githubusercontent.com',
            },
        ],
    },
};

export default async function config(phase: string) {
    const isDev = phase === PHASE_DEVELOPMENT_SERVER;
    if (!process.env.VELITE_STARTED && (isDev || phase === PHASE_PRODUCTION_BUILD)) {
        process.env.VELITE_STARTED = '1';
        const { build } = await import('velite');
        await build({ watch: isDev, clean: !isDev, strict: true });
    }
    return withNextIntl(nextConfig);
}
