import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import HeroSection from './_components/sections/HeroSection';
import AboutSection from './_components/sections/AboutSection';
import SkillsSection from './_components/sections/SkillsSection';
import ProjectsSection from './_components/sections/ProjectsSection';
import { routing } from '@/i18n/routing';
import { getAlternates } from '@/lib/seo';

export function generateStaticParams() {
    return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    return { alternates: getAlternates(locale, '') };
}

export default async function HomePage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    setRequestLocale(locale);

    return (
        <main>
            <HeroSection />
            <AboutSection />
            <SkillsSection />
            <ProjectsSection />
        </main>
    );
}
