import { redirect } from 'next/navigation';

export default function HomePage() {
  // Redirect home page to buyers list as specified
  redirect('/buyers');
}
