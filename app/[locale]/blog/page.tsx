import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getPosts } from '@/lib/posts';
import PostMeta from './_components/PostMeta';
import { getAlternates } from '@/lib/seo';

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'blog' });
    return {
        title: t('title'),
        description: t('description'),
        alternates: getAlternates(locale, '/blog'),
    };
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    setRequestLocale(locale);
    const t = await getTranslations('blog');
    const posts = getPosts(locale);

    return (
        <main className="mx-auto min-h-screen max-w-[65ch] px-4 pt-28 pb-12">
            <h1 className="text-3xl font-bold">{t('title')}</h1>
            {posts.length === 0 ? (
                <p className="mt-8 text-muted-foreground">{t('empty')}</p>
            ) : (
                <ul className="mt-8 space-y-10">
                    {posts.map((post) => (
                        <li key={post.slug} className="space-y-2">
                            <h2 className="text-xl font-semibold">
                                <Link
                                    href={`/blog/${post.slug}`}
                                    className="hover:text-gray-600 transition-colors"
                                >
                                    {post.title}
                                </Link>
                            </h2>
                            <PostMeta
                                publishedAt={post.publishedAt}
                                readingTime={post.readingTime}
                                tags={post.tags}
                            />
                            <p className="text-sm">{post.summary}</p>
                        </li>
                    ))}
                </ul>
            )}
        </main>
    );
}
