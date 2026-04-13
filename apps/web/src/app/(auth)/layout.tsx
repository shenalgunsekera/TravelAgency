import Link from 'next/link';
import Image from 'next/image';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel — decorative (desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1200&q=90"
          alt="Sri Lanka"
          fill
          className="object-cover"
          priority
          sizes="50vw"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-ink-950/80 to-forest-600/50" />
        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <span className="font-bold text-xl text-white">Serendib Travel</span>
          </Link>
          <div>
            <blockquote className="text-white/90 text-2xl font-light italic leading-relaxed mb-4">
              &ldquo;The world is a book, and those who do not travel read only one page.&rdquo;
            </blockquote>
            <p className="text-white/50 text-sm">— Saint Augustine</p>
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col bg-white">
        <div className="flex items-center p-6 lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-xl bg-forest-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="font-bold text-forest-600">Serendib</span>
          </Link>
        </div>

        <div className="flex-1 flex items-center justify-center px-4 sm:px-8 lg:px-12 py-8">
          <div className="w-full max-w-md">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
