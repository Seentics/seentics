'use client';

import { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AuthShell } from '@/components/auth/AuthShell';
import { AuthDivider, OAuthButtons } from '@/components/auth/OAuthButtons';
import { AuthError, AuthField, PasswordField } from '@/components/auth/AuthField';
import { useToast } from '@/hooks/use-toast';
import api from '@/lib/api';
import { useAuth } from '@/stores/useAuthStore';
import { getSafeRedirectUri } from '@/lib/suite-redirect';
import { useT } from '@/lib/i18n';

function SignUpFlow() {
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { setAuth } = useAuth();
  const t = useT().auth;

  /**
   * Signup attribution, read off the URL that sent the user here.
   *
   * `referrer` falls back to `document.referrer` because the products link
   * across origins and a user who arrives without UTM tags still came from
   * somewhere worth knowing. `landing_path` is this page's own path and query,
   * which is what makes a campaign link reconstructable later.
   */
  const attribution = useMemo(() => {
    const value = (key: string) => searchParams.get(key)?.trim() || undefined;
    return {
      product: value('product'),
      utm_source: value('utm_source'),
      utm_medium: value('utm_medium'),
      utm_campaign: value('utm_campaign'),
      referrer: value('referrer') ?? (typeof document !== 'undefined' ? document.referrer || undefined : undefined),
      landing_path:
        typeof window !== 'undefined' ? `${window.location.pathname}${window.location.search}` : undefined,
    };
  }, [searchParams]);

  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const validateForm = () => {
    if (!formData.name.trim()) { setError(t.errors.nameRequired); return false; }
    if (!formData.email.trim()) { setError(t.errors.emailRequired); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) { setError(t.errors.emailInvalid); return false; }
    // The gateway's rule (gateway/validators/auth.ts MIN_PASSWORD_LENGTH). This said 8, so
    // an 8–11 character password passed here and was then refused by the server with a
    // message contradicting the hint under the field.
    if (formData.password.length < 12) { setError(t.errors.passwordShort); return false; }
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) { setError(t.errors.passwordWeak); return false; }
    if (formData.password !== formData.confirmPassword) { setError(t.errors.passwordsDiffer); return false; }
    return true;
  };

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      setError(null);
      setIsLoading(true);

      await api.post('/user/auth/register', {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        // Where this signup came from. The gateway has recorded these since
        // user_attribution was added, but nothing ever sent them, so every
        // account in the table read as having come from core.
        ...attribution,
      });

      // Register does not return tokens, so the account is signed in with a
      // second call. Keep both — dropping the login leaves a created account
      // with no session and drops the user back on this form.
      const loginResponse = await api.post('/user/auth/login', {
        email: formData.email.trim(),
        password: formData.password,
      });

      const authData = loginResponse.data.data;
      if (authData?.tokens && authData?.user) {
        setAuth({
          user: authData.user,
          access_token: authData.tokens.access_token,
          refresh_token: authData.tokens.refresh_token,
          rememberMe: false,
        });
      }

      toast({ title: t.signup.created, description: t.signup.createdBody });
      const target = getSafeRedirectUri(searchParams, '/websites');
      window.location.href = target;
    } catch (error: any) {
      const msg = error.response?.data?.error || error.message || t.signup.failedFallback;
      setError(msg);
      toast({ title: t.signup.failed, description: msg, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      legal
      title={t.signup.title}
      subtitle={t.signup.subtitle}
      footer={
        <>
          {t.signup.haveAccount}{' '}
          <Link href="/signin" className="font-medium text-foreground underline-offset-4 hover:underline">{t.signup.signIn}</Link>
        </>
      }
    >
      <OAuthButtons label={t.oauth.signUp} product={attribution.product} />
      <AuthDivider />

      <form onSubmit={handleAccountSubmit} className="space-y-4">
        {error && <AuthError>{error}</AuthError>}

        <AuthField
          label={t.signup.name}
          name="name"
          autoComplete="name"
          placeholder={t.signup.namePlaceholder}
          value={formData.name}
          onChange={handleInputChange}
          required
        />

        <AuthField
          label={t.fields.email}
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t.fields.emailPlaceholder}
          value={formData.email}
          onChange={handleInputChange}
          required
        />

        <div className="space-y-1.5">
          <PasswordField
            label={t.fields.password}
            name="password"
            autoComplete="new-password"
            placeholder={t.signup.passwordPlaceholder}
            value={formData.password}
            onChange={handleInputChange}
            required
          />
          <p className="text-xs text-muted-foreground">
            {t.signup.passwordHint}
          </p>
        </div>

        <PasswordField
          label={t.signup.confirm}
          name="confirmPassword"
          autoComplete="new-password"
          placeholder={t.signup.confirmPlaceholder}
          value={formData.confirmPassword}
          onChange={handleInputChange}
          required
        />

        <Button type="submit" disabled={isLoading} className="mt-1 w-full font-semibold">
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{t.signup.submit} <ArrowRight className="h-4 w-4" /></>}
        </Button>

        <p className="text-center text-xs text-muted-foreground">{t.signup.footnote}</p>
      </form>
    </AuthShell>
  );
}

export default function SignUpPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-dvh place-items-center bg-muted/30 dark:bg-background">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      }
    >
      <SignUpFlow />
    </Suspense>
  );
}
