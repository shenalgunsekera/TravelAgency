import { redirect } from 'next/navigation';

// Destinations redirects to packages with no filter — all packages shown
export default function DestinationsPage() {
  redirect('/packages');
}
