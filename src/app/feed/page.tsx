import { Suspense } from 'react';

import TimelineFrame from '@/components/feed/timeline/timeline-frame';

export default async function FeedPage() {
  return (
    <Suspense fallback={<p>Loading...</p>}>
      <TimelineFrame />
    </Suspense>
  );
}
