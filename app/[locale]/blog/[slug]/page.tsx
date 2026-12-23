import type { Metadata } from 'next';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { getPost, getPosts } from '@/lib/posts';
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
    return { title: getPost(locale, slug)?.title };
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

    return (
        <main className="mx-auto min-h-screen max-w-[65ch] px-4 pt-28 pb-12">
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
