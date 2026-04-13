import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-page">
      <div className="text-center px-4">
        <p className="text-8xl font-serif font-bold text-forest-600/20 dark:text-forest-400/20 mb-4">404</p>
        <h1 className="text-3xl font-serif font-bold text-base-content mb-3">Page Not Found</h1>
        <p className="text-muted-content mb-8 max-w-sm mx-auto">
          {"The page you're looking for doesn't exist, but Sri Lanka is waiting for you."}
        </p>
        <Link href="/" className="btn-primary inline-flex">Back to Home</Link>
      </div>
    </main>
  );
}
