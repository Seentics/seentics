'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/stores/useAuthStore';
import api from '@/lib/api';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

/**
 * OAuth landing page.
 *
 * The session is already established when we get here: gateway set HttpOnly
 * access/refresh cookies on the redirect. This page only has to load the user
 * profile those cookies authorise and hand off to the app.
 *
 * It used to read `access_token`/`refresh_token` from the query string and copy
 * them into localStorage. Gateway no longer puts them there — a 7-day refresh
 * token in a URL ends up in browser history, the Referer of whatever loads
 * next, and every access log along the way, and the localStorage copy put it
 * back within reach of any XSS the HttpOnly cookie exists to defend against.
 */
function AuthCallback() {
  const router = useRouter();
  const { setAuth } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    let cancelled = false;

    const finalizeAuth = async () => {
      try {
        // Sent with the cookie (api has withCredentials), no bearer token needed.
        const response = await api.get('/user/auth/me');
        const user = response.data?.data?.user;
        if (!user) throw new Error('Failed to fetch user profile');
        if (cancelled) return;

        setAuth({ user, access_token: null, refresh_token: null, rememberMe: true });
        toast({ title: 'Welcome!', description: 'Successfully signed in.' });
        window.location.href = '/websites';
      } catch (error) {
        if (cancelled) return;
        console.error('OAuth callback error:', error);
        toast({
          title: 'Authentication Failed',
          description: 'Could not finalize sign-in. Please try again.',
          variant: 'destructive',
        });
        router.push('/signin');
      }
    };

    void finalizeAuth();
    return () => {
      cancelled = true;
    };
  }, [setAuth, router, toast]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background">
      <Loader2 className="animate-spin h-12 w-12 text-muted-foreground mb-4" />
      <p className="text-sm font-black uppercase tracking-[0.2em] text-muted-foreground animate-pulse">
        Finalizing authentication...
      </p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return <AuthCallback />;
}
