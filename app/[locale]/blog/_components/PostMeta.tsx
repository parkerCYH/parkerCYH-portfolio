import { useFormatter, useTranslations } from 'next-intl';

export default function PostMeta({
    publishedAt,
    updatedAt,
    readingTime,
    tags,
}: {
    publishedAt: string;
    updatedAt?: string;
    readingTime: number;
    tags: string[];
}) {
    const t = useTranslations('blog');
    const format = useFormatter();
    const formatDate = (value: string) =>
        format.dateTime(new Date(value), { dateStyle: 'medium', timeZone: 'UTC' });

    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-muted-foreground">
            <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
            {updatedAt && <span>{t('updated', { date: formatDate(updatedAt) })}</span>}
            <span>{t('readingTime', { minutes: readingTime })}</span>
            {tags.map((tag) => (
                <span key={tag} className="rounded-md bg-secondary px-2 py-0.5 text-xs">
                    {tag}
                </span>
            ))}
        </div>
    );
}
