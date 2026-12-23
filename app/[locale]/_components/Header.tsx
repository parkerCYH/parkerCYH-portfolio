'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import LanguageSwitcher from './LanguageSwitcher';
import ProjectsDropdown from './ProjectsDropdown';

export default function Header() {
    const t = useTranslations('nav');

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-sm border-b select-none">
            <div className="container mx-auto px-4 py-3 sm:py-4">
                <nav className="flex flex-wrap items-center justify-between gap-y-2">
                    {/* Logo */}
                    <Link href="/" className="text-lg font-semibold cursor-pointer">
                        {t('logoLabel')}
                    </Link>

                    <ul className="order-last flex w-full items-center justify-between sm:order-none sm:ml-auto sm:w-auto sm:gap-6">
                        {/* Home */}
                        <li>
                            <Link
                                href="/"
                                className="text-sm hover:text-gray-600 transition-colors"
                            >
                                {t('home')}
                            </Link>
                        </li>

                        {/* About */}
                        <li>
                            <Link
                                href="/about"
                                className="text-sm hover:text-gray-600 transition-colors"
                            >
                                {t('about')}
                            </Link>
                        </li>

                        {/* Projects with dropdown */}
                        <li>
                            <ProjectsDropdown />
                        </li>

                        <li>
                            <Link
                                href="/blog"
                                className="text-sm hover:text-gray-600 transition-colors"
                            >
                                {t('blog')}
                            </Link>
                        </li>

                        {/* Contact */}
                        <li>
                            <Link
                                href="/contact"
                                className="text-sm hover:text-gray-600 transition-colors"
                            >
                                {t('contact')}
                            </Link>
                        </li>
                    </ul>

                    <div className="sm:ml-6">
                        <LanguageSwitcher />
                    </div>
                </nav>
            </div>
        </header>
    );
}
