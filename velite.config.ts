import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypePrettyCode from 'rehype-pretty-code';
import rehypeSlug from 'rehype-slug';
import { defineCollection, defineConfig, s } from 'velite';
import { routing } from './i18n/routing';

const posts = defineCollection({
    name: 'Post',
    pattern: 'blog/*.mdx',
    schema: s
        .object({
            path: s.path(),
            title: s.string().min(1),
            summary: s.string().min(1),
            publishedAt: s.isodate(),
            updatedAt: s.isodate().optional(),
            tags: s.array(s.string()).default([]),
            draft: s.boolean().default(false),
            metadata: s.metadata(),
            html: s.markdown({
                rehypePlugins: [
                    rehypeSlug,
                    [rehypeAutolinkHeadings, { behavior: 'wrap' }],
                    [rehypePrettyCode, { theme: 'github-light' }],
                ],
            }),
        })
        .transform(({ path, metadata, ...post }, { addIssue }) => {
            const fileName = path.replace(/^blog\//, '');
            const locale = routing.locales.find((value) => fileName.endsWith(`.${value}`));
            if (!locale) {
                addIssue({ code: 'custom', message: `${fileName}: file name needs a locale` });
            }
            return {
                ...post,
                slug: fileName.slice(0, fileName.lastIndexOf('.')),
                locale: locale ?? routing.defaultLocale,
                readingTime: metadata.readingTime,
            };
        }),
});

export default defineConfig({
    root: process.env.BLOG_CONTENT_DIR ?? 'content',
    collections: { posts },
    prepare: ({ posts }) => {
        for (const { slug } of posts) {
            if (!posts.some((post) => post.slug === slug && post.locale === 'zh-TW')) {
                throw new Error(`${slug}: missing zh-TW version`);
            }
        }
    },
});
