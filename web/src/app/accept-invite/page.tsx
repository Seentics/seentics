'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { acceptInvitation, acceptTeamInvitation } from '@/features/websites/api';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

function AcceptInviteContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get('token');
  // Team invitations say so (`kind=team`); website invitations, and links sent before the
  // marker, do not.
  const kind = searchParams.get('kind');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [joined, setJoined] = useState<'team' | 'website'>('website');
  // An invitation is accepted once: a second call (the effect run again — React does so in
  // development) answered "already accepted" and replaced the success it followed.
  const attempted = useRef<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('No invitation token provided.');
      return;
    }

    // Signed in or not is the session cookie's to say, so the invitation is simply tried and a
    // 401 sends the visitor to sign in. Gated on the UI's own copy of the user, as it was, a
    // signed-in visitor whose copy had not loaded yet (or lived on another domain) was sent to
    // sign in again, and back.
    const toSignIn = () =>
      router.push(`/signin?redirect_uri=${encodeURIComponent(`${window.location.origin}/accept-invite${window.location.search}`)}`);

    if (attempted.current === token) return;
    attempted.current = token;

    const accept = async () => {
      try {
        if (kind === 'team') {
          await acceptTeamInvitation(token);
          setJoined('team');
        } else {
          try {
            await acceptInvitation(token);
          } catch (err: any) {
            // A team link sent without the marker: not a website invitation, so try it as a team's.
            if ((err.status ?? err.response?.status) !== 404) throw err;
            await acceptTeamInvitation(token);
            setJoined('team');
          }
        }
        setStatus('success');
      } catch (err: any) {
        if ((err.status ?? err.response?.status) === 401) return toSignIn();
        setStatus('error');
        setErrorMessage(err.message || 'Failed to accept invitation');
      }
    };

    accept();
  }, [token, kind, router]);

  const goToDashboard = () => {
    window.location.href = '/websites';
  };

  return (
    <div className="max-w-md w-full mx-auto p-8 text-center space-y-6">
      {status === 'loading' && (
        <>
          <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mx-auto" />
          <h1 className="text-xl font-bold">Accepting Invitation...</h1>
          <p className="text-sm text-muted-foreground">Please wait while we process your invitation.</p>
        </>
      )}

      {status === 'success' && (
        <>
          <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
          <h1 className="text-xl font-bold">Invitation Accepted!</h1>
          <p className="text-sm text-muted-foreground">
            {joined === 'team'
              ? "You've joined the team. Its websites and projects are now in your dashboard."
              : 'You now have access to the website. Go to your dashboard to start viewing analytics.'}
          </p>
          <Button onClick={goToDashboard} className="mt-4">
            Go to Dashboard
          </Button>
        </>
      )}

      {status === 'error' && (
        <>
          <XCircle className="h-12 w-12 text-rose-500 mx-auto" />
          <h1 className="text-xl font-bold">Invitation Failed</h1>
          <p className="text-sm text-muted-foreground">{errorMessage}</p>
          <Button variant="outline" onClick={goToDashboard} className="mt-4">
            Go to Dashboard
          </Button>
        </>
      )}
    </div>
  );
}

export default function AcceptInvitePage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Suspense
        fallback={
          <div className="max-w-md w-full mx-auto p-8 text-center space-y-6">
            <Loader2 className="h-12 w-12 animate-spin text-muted-foreground mx-auto" />
            <h1 className="text-xl font-bold">Loading...</h1>
          </div>
        }
      >
        <AcceptInviteContent />
      </Suspense>
    </div>
  );
}
