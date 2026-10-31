'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthShell } from '@/components/auth/AuthShell';
import api from '@/lib/api';
import { useT } from '@/lib/i18n';

/**
 * The "Confirm my email" link from the welcome email. Confirming proves the
 * address is the account holder's — until then, signing in with Google or
 * GitHub as that address takes the account over (see gateway db/sql/022).
 */
function VerifyEmail() {
  const token = useSearchParams().get('token');
  const [state, setState] = useState<'working' | 'done' | 'failed'>(token ? 'working' : 'failed');
  const [error, setError] = useState<string | null>(null);
  const sent = useRef(false);
  const t = useT().auth;

  useEffect(() => {
    // Once, even under React's double-invoked effects in development.
    if (!token || sent.current) return;
    sent.current = true;
    api
      .post('/auth/verify-email', { token })
      .then(() => setState('done'))
      .catch((e: any) => {
        setError(e.response?.data?.error ?? null);
        setState('failed');
      });
  }, [token]);

  if (state === 'working') {
    return (
      <AuthShell title={t.verify.workingTitle} subtitle={t.verify.workingSubtitle}>
        <div className="flex justify-center py-6">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </AuthShell>
    );
  }

  if (state === 'done') {
    return (
      <AuthShell title={t.verify.doneTitle} subtitle={t.verify.doneSubtitle}>
        <div className="flex flex-col items-center text-center">
          <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <Link href="/signin" className="mt-2 w-full">
            <Button className="w-full font-semibold">{t.verify.continue}</Button>
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t.verify.failedTitle} subtitle={error ?? t.verify.failedSubtitle}>
      <div className="flex flex-col items-center text-center">
        <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <AlertCircle className="h-6 w-6" />
        </span>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {t.verify.failedBody}
        </p>
        <Link href="/signin" className="mt-6 w-full">
          <Button variant="outline" className="w-full font-medium">{t.verify.goToSignIn}</Button>
        </Link>
      </div>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmail />
    </Suspense>
  );
}
