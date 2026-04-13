import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import { Providers } from '@/components/providers/Providers';
import './globals.css';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Serendib Travel — Discover Sri Lanka',
    template: '%s | Serendib Travel',
  },
  description: 'Luxury travel packages to Sri Lanka. Ancient temples, misty highlands, pristine beaches, and wildlife. Expert-curated tours, fully personalised.',
  keywords: ['Sri Lanka travel', 'Sri Lanka tour packages', 'Sigiriya', 'Ella', 'Yala safari', 'Galle Fort', 'Ceylon tours', 'luxury Sri Lanka'],
  authors: [{ name: 'Serendib Travel' }],
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Serendib Travel',
    title: 'Serendib Travel — Discover Sri Lanka',
    description: 'Luxury curated travel packages to the Pearl of the Indian Ocean.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'Serendib Travel' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Serendib Travel — Discover Sri Lanka',
    description: 'Luxury curated travel packages to the Pearl of the Indian Ocean.',
    images: ['/og-image.jpg'],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#fff4ee',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={jakarta.variable}>
      <body className="bg-page text-base-content antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
