'use client';

import { getGatewayBaseUrlForRedirect } from '@/lib/config';
import { useT } from '@/lib/i18n';

const BUTTON =
  'flex h-11 w-full items-center justify-center gap-2.5 rounded-lg border border-input bg-[hsl(var(--input-fill))] ' +
  'text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';

/**
 * `product` is forwarded to the OAuth start route, which folds it into the
 * signed state so it survives the round trip to Google and back. Without it
 * every social signup is attributed to core, whichever product's page the
 * button was on.
 *
 * Google only: GitHub sign-in was taken off the pages. The gateway still has
 * its routes, unused while GITHUB_CLIENT_ID is unset.
 */
/** `label` is the verb before "with Google"; the language's "Continue" by default. */
export function OAuthButtons({ label, product }: { label?: string; product?: string }) {
  const t = useT().auth;
  const base = getGatewayBaseUrlForRedirect();
  const query = product ? `?product=${encodeURIComponent(product)}` : '';

  return (
    <div className="space-y-2.5">
      <button type="button" onClick={() => { window.location.href = `${base}/user/auth/google${query}`; }} className={BUTTON}>
        <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 24 24" aria-hidden>
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        {t.oauth.withGoogle(label ?? t.oauth.continue)}
      </button>
    </div>
  );
}

export function AuthDivider({ label }: { label?: string }) {
  const t = useT().auth;
  return (
    <div className="relative my-5">
      <span className="absolute inset-0 flex items-center" aria-hidden>
        <span className="w-full border-t border-border" />
      </span>
      <span className="relative flex justify-center">
        <span className="bg-card px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {label ?? t.oauth.divider}
        </span>
      </span>
    </div>
  );
}
