import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getPost, getPosts } from '@/lib/posts';
import { getAlternates, siteUrl } from '@/lib/seo';
import PostMeta from '../_components/PostMeta';

export const dynamicParams = false;

export function generateStaticParams() {
    return routing.locales.flatMap((locale) =>
        getPosts(locale).map(({ slug }) => ({ locale, slug })),
    );
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
    const { locale, slug } = await params;
    const post = getPost(locale, slug);

    if (!post) {
        return {};
    }

    const locales = routing.locales.filter((value) => getPost(value, slug));

    return {
        title: post.title,
        description: post.summary,
        alternates: getAlternates(locale, `/blog/${slug}`, locales),
    };
}

export default async function PostPage({
    params,
}: {
    params: Promise<{ locale: string; slug: string }>;
}) {
    const { locale, slug } = await params;
    setRequestLocale(locale);
    const post = getPost(locale, slug);

    if (!post) {
        notFound();
    }

    const t = await getTranslations('blog');
    const structuredData = {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.summary,
        datePublished: post.publishedAt,
        dateModified: post.updatedAt ?? post.publishedAt,
        inLanguage: locale,
        url: `${siteUrl}/${locale}/blog/${slug}`,
    };

    return (
        <main className="mx-auto min-h-screen max-w-[65ch] px-4 pt-28 pb-12">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
                }}
            />
            <article className="space-y-6">
                <h1 className="text-3xl font-bold wrap-anywhere">{post.title}</h1>
                <PostMeta
                    publishedAt={post.publishedAt}
                    updatedAt={post.updatedAt}
                    readingTime={post.readingTime}
                    tags={post.tags}
                />
                <div className="post-body" dangerouslySetInnerHTML={{ __html: post.html }} />
            </article>
            <Link href="/blog" className="mt-10 inline-block text-sm underline underline-offset-4">
                {t('back')}
            </Link>
        </main>
    );
}
