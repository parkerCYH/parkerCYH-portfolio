import { posts } from '#content';

const isPublic = (draft: boolean) => !draft || process.env.NODE_ENV !== 'production';

export function getPosts(locale: string) {
    return posts
        .filter((post) => post.locale === locale && isPublic(post.draft))
        .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getPost(locale: string, slug: string) {
    return getPosts(locale).find((post) => post.slug === slug);
}
