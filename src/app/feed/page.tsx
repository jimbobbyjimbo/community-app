import { Suspense } from 'react';

import { LoadingTimeline } from '@/components/feed/timeline/loading-frame';
import TimelineFrame from '@/components/feed/timeline/timeline-frame';

export default async function FeedPage() {
  return (
    <Suspense fallback={<LoadingTimeline />}>
      <TimelineFrame />
    </Suspense>
  );
}
