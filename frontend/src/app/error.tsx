'use client';

import { MessagePage } from '@/components/sections/message-page';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <MessagePage
      title="Oops"
      summary="Something went wrong"
      message="This page could not be shown. Please try again."
      onRetry={reset}
    />
  );
}
