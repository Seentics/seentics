'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/stores/useAuthStore';
import api from '@/lib/api';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

function GoogleAuthCallback() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    const code = searchParams.get('code');
    const error = searchParams.get('error');

    if (error) {
      toast({ title: 'Authentication Failed', description: `Error from Google: ${error}`, variant: 'destructive' });
      router.push('/signin');
      return;
    }

    const state = searchParams.get('state');

    if (code) {
      const exchangeCode = async () => {
        try {
          const stateParam = state ? `&state=${encodeURIComponent(state)}` : '';
          const response = await api.get(`/user/auth/google/callback?code=${encodeURIComponent(code)}${stateParam}&format=json`);
          const data = response.data;

          // `format=json` makes gateway answer inline instead of redirecting.
          // It sets the session cookies on this response either way; the tokens
          // in the body are only so the next request need not wait for them.
          if (data.data?.user) {
            setAuth({
              user: data.data.user,
              access_token: data.data.tokens?.access_token ?? null,
              refresh_token: data.data.tokens?.refresh_token ?? null,
              rememberMe: true,
            });
            toast({ title: 'Welcome back!', description: 'Successfully signed in with Google.' });
            window.location.href = '/websites';
          } else {
            throw new Error('Google sign-in returned no profile');
          }
        } catch (error: any) {
          console.error('Google OAuth exchange error:', error);
          toast({ title: 'Sign In Failed', description: error.response?.data?.error || 'Failed to exchange Google code', variant: 'destructive' });
          router.push('/signin');
        }
      };

      exchangeCode();
    } else {
      // No code and no error: nothing to exchange. Tokens never arrive as query
      // params any more — gateway establishes the session as cookies only.
      router.push('/signin');
    }
  }, [searchParams, setAuth, router, toast]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <Loader2 className="animate-spin h-12 w-12 text-muted-foreground mb-4" />
      <p className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground animate-pulse">
        Authenticating with Google...
      </p>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Loader2 className="animate-spin h-10 w-10 text-muted-foreground" />
      </div>
    }>
      <GoogleAuthCallback />
    </Suspense>
  );
}
