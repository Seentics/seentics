'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthShell } from '@/components/auth/AuthShell';
import { AuthError, PasswordField } from '@/components/auth/AuthField';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';
import { useT } from '@/lib/i18n';

function BackToSignIn() {
  const t = useT().auth;
  return (
    <Link href="/signin" className="inline-flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline">
      <ArrowLeft className="h-3.5 w-3.5" />
      {t.forgot.back}
    </Link>
  );
}
const backToSignIn = <BackToSignIn />;

function ResetPasswordForm() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const { toast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const t = useT().auth;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!token) {
      setError(t.errors.invalidToken);
      return;
    }
    // The gateway's minimum (gateway/validators/auth.ts); 8 here let a reset through that
    // the server then refused.
    if (password.length < 12) {
      setError(t.errors.passwordShort);
      return;
    }
    if (password !== confirmPassword) {
      setError(t.errors.passwordsDiffer);
      return;
    }

    try {
      setError(null);
      setIsLoading(true);
      await api.post('/auth/reset-password', { token, newPassword: password });
      setIsDone(true);
      toast({ title: t.reset.toast, description: t.reset.toastBody });
      setTimeout(() => router.push('/signin'), 3000);
    } catch (error: any) {
      setError(error.response?.data?.error || error.message || t.reset.failed);
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return (
      <AuthShell
        title={t.reset.invalidTitle}
        subtitle={t.reset.invalidSubtitle}
        footer={backToSignIn}
      >
        <div className="flex flex-col items-center text-center">
          <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertCircle className="h-6 w-6" />
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t.reset.invalidBody}
          </p>
          <Link href="/forgot-password" className="mt-6 w-full">
            <Button variant="outline" className="w-full font-medium">{t.reset.requestNew}</Button>
          </Link>
        </div>
      </AuthShell>
    );
  }

  if (isDone) {
    return (
      <AuthShell title={t.reset.doneTitle} subtitle={t.reset.doneSubtitle}>
        <div className="flex flex-col items-center text-center">
          <span className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </span>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {t.reset.doneBody}
          </p>
          <Link href="/signin" className="mt-6 w-full">
            <Button className="w-full font-semibold">{t.reset.signInNow}</Button>
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={t.reset.title}
      subtitle={t.reset.subtitle}
      footer={backToSignIn}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && <AuthError>{error}</AuthError>}

        <PasswordField
          label={t.reset.newPassword}
          autoComplete="new-password"
          placeholder={t.reset.newPlaceholder}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading}
          required
        />

        <PasswordField
          label={t.reset.confirm}
          autoComplete="new-password"
          placeholder={t.reset.confirmPlaceholder}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          disabled={isLoading}
          required
        />

        <Button type="submit" disabled={isLoading} className="mt-1 w-full font-semibold">
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : t.reset.submit}
        </Button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-muted/30 dark:bg-background">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
