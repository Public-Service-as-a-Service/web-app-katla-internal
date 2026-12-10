import { startPageUrl } from '@utils/start-page-url';
import { redirect } from 'next/navigation';

/** The app has no start page of its own; forms are opened from the kommun's start page. */
export default function RootIndex() {
  redirect(startPageUrl);
}
