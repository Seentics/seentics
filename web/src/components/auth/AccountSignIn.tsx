'use client';

import { useState } from 'react';
import Link from 'next/link';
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

/** Account sign-in: email and password, or Google. `/signin` shows it unless an agency's client page applies. */
export function AccountSignIn() {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  // Shown only after /signin has read the URL in the browser, so the query is there to read.
  const [searchParams] = useState(() => new URLSearchParams(window.location.search));
  // Someone who lands here from a product's CTA and decides to create an
  // account instead should still be attributed to that product.
  const product = searchParams.get('product')?.trim();
  // And where they were going: someone sent to sign in by an invitation who creates an
  // account instead must still land back on it, not on an empty dashboard.
  const signupParams = new URLSearchParams();
  if (product) signupParams.set('product', product);
  const redirectUri = searchParams.get('redirect_uri');
  if (redirectUri) signupParams.set('redirect_uri', redirectUri);
  const signupQuery = signupParams.toString();
  const signupHref = signupQuery ? `/signup?${signupQuery}` : '/signup';
  const { setAuth } = useAuth();
  const t = useT().auth;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  };

  const validateForm = () => {
    if (!formData.email.trim()) { setError(t.errors.emailRequired); return false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) { setError(t.errors.emailInvalid); return false; }
    if (!formData.password) { setError(t.errors.passwordRequired); return false; }
    return true;
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      setError(null);
      setIsLoading(true);
      const response = await api.post('/user/auth/login', {
        email: formData.email.trim(),
        password: formData.password,
      });
      const data = response.data;
      if (data.data?.tokens && data.data?.user) {
        setAuth({
          user: data.data.user,
          access_token: data.data.tokens.access_token,
          refresh_token: data.data.tokens.refresh_token,
          rememberMe: false,
        });
      }
      toast({ title: t.signin.welcome, description: t.signin.welcomeBody });
      // Gateway already set the shared-domain session cookie on this same
      // response, so a full navigation to wherever the user came from is
      // already authenticated — no token has to travel in the URL.
      const target = getSafeRedirectUri(searchParams, '/websites');
      window.location.href = target;
    } catch (error: any) {
      setError(error.message || t.signin.failedFallback);
      toast({ title: t.signin.failed, description: error.message || t.signin.failedFallback, variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      legal
      title={t.signin.title}
      subtitle={t.signin.subtitle}
      footer={
        <>
          {t.signin.noAccount}{' '}
          <Link href={signupHref} className="font-medium text-foreground underline-offset-4 hover:underline">{t.signin.signUp}</Link>
        </>
      }
    >
      <OAuthButtons />
      <AuthDivider />

      <form onSubmit={handleEmailSignIn} className="space-y-4">
        {error && <AuthError>{error}</AuthError>}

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

        <PasswordField
          label={t.fields.password}
          name="password"
          autoComplete="current-password"
          placeholder={t.signin.passwordPlaceholder}
          value={formData.password}
          onChange={handleInputChange}
          required
          action={
            <Link href="/forgot-password" className="shrink-0 text-xs font-medium text-foreground underline-offset-4 hover:underline">
              {t.signin.forgot}
            </Link>
          }
        />

        <Button type="submit" disabled={isLoading} className="mt-1 w-full font-semibold">
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{t.signin.submit} <ArrowRight className="h-4 w-4" /></>}
        </Button>
      </form>
    </AuthShell>
  );
}
