import { redirect } from 'next/navigation';

// Alias /dashboard → /profile
export default function DashboardPage() {
  redirect('/profile');
}
