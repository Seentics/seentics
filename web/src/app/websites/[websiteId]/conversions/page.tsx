import { ConversionsRoute } from './page-client';

// See src/lib/path-segment.ts for why this wrapper exists and why the
// placeholder below is never the value actually shown to a visitor.
export function generateStaticParams() {
  return [{ websiteId: 'w-leaf' }];
}

export const dynamicParams = false;

export default function Page() {
  // Redirects to the overview while server-side tracking is hidden (lib/features.ts).
  return <ConversionsRoute />;
}
