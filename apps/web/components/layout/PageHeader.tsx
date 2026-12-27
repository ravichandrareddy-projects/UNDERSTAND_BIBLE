'use client';

import { useParams } from 'next/navigation';
import { Link, usePathname } from '../../i18n/navigation';
import type { Locale } from '../../i18n/config';
import styles from './PageHeader.module.css';

const DISCOVER_SUBROUTES = new Set([
  '/people',
  '/vamsavali',
  '/geography',
  '/timeline',
  '/culture',
  '/concordance',
  '/commentaries',
  '/perspectives',
  '/qa',
  '/library',
  '/videos',
  '/wallpapers',
  '/widget',
  '/history',
  '/bookmarks',
]);

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backHref?: string;
  backLabel?: string;
}

export function PageHeader({
  title,
  subtitle,
  backHref,
  backLabel,
}: PageHeaderProps) {
  const params = useParams();
  const locale = (params?.locale as Locale) ?? 'en';
  const pathname = usePathname();

  const isDiscoverSubroute = DISCOVER_SUBROUTES.has(pathname);
  const resolvedBackHref =
    backHref ?? (isDiscoverSubroute ? '/explore' : undefined);
  const resolvedBackLabel =
    backLabel ?? (isDiscoverSubroute ? 'Back to Discover' : 'Back');

  return (
    <header className={styles.header}>
      {resolvedBackHref && (
        <div className={styles.backRow}>
          <Link
            href={resolvedBackHref}
            locale={locale}
            className={styles.backLink}
            data-testid="page-back-btn"
          >
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>{resolvedBackLabel}</span>
          </Link>
        </div>
      )}
      <h1 className={styles.title}>{title}</h1>
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </header>
  );
}
