'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);

  return (
    <html>
      <body className="bg-page">
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-5" />
            <h2 className="text-2xl font-serif font-bold text-base-content mb-3">Something Went Wrong</h2>
            <p className="text-muted-content mb-8 leading-relaxed">
              An unexpected error occurred. Please try again or return home.
            </p>
            <div className="flex gap-3 justify-center">
              <button onClick={reset} className="btn-primary">Try Again</button>
              <Link href="/" className="btn-outline">Go Home</Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
