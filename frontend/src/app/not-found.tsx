import type { Metadata } from 'next';
import { MessagePage } from '@/components/sections/message-page';

export const metadata: Metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <MessagePage
      title="404"
      summary="Page not found"
      message="This page doesn’t exist, or it was moved."
    />
  );
}
