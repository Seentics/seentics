'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { Logo } from '@/components/ui/logo';
import { ThemeToggle } from '@/components/theme-toggle';
import { useT } from '@/lib/i18n';

/** The frame every auth page sits in. Single column, deliberately narrow, on the
 *  landing page's ground and type. */
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  legal = false,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  legal?: boolean;
}) {
  const t = useT().auth;

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-hidden bg-background px-4 py-10">

      <div className="absolute right-4 top-4 z-10 flex items-center gap-1 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-[420px] sm:max-w-[464px]">
        <Link
          href="/"
          className="mb-7 flex items-center justify-center gap-2.5 rounded-lg transition-opacity hover:opacity-80"
        >
          <Logo size="md" />
          <span className="text-lg font-semibold tracking-tight text-foreground">Seentics</span>
        </Link>

        {/* A soft edge, not a drawn box: the same panel the dashboard uses (--panel-edge). */}
        <div className="rounded-2xl bg-card p-6 shadow-[var(--panel-edge)] sm:p-8">
          <div className="mb-6">
            <h1 className="text-2xl font-semibold tracking-[-0.025em] text-foreground">{title}</h1>
            {subtitle && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>}
          </div>

          {children}
        </div>

        {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}

        {legal && (
          <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground/80">
            {t.shell.agree}{' '}
            <a href={'/terms'} className="underline decoration-border underline-offset-2 hover:text-foreground">
              {t.shell.terms}
            </a>{' '}
            {t.shell.and}{' '}
            <a href={'/privacy'} className="underline decoration-border underline-offset-2 hover:text-foreground">
              {t.shell.privacy}
            </a>
            .
          </p>
        )}
      </div>
    </main>
  );
}
