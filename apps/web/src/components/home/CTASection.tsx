'use client';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Phone } from 'lucide-react';
import { useSiteContent } from '@/contexts/SiteContentContext';

export function CTASection() {
  const { cta: c } = useSiteContent();

  return (
    <section className="relative py-28 overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src={c.bgImage}
          alt="Background"
          fill
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-forest-950/88" />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-800/30 via-transparent to-gold-900/20" />
      </div>

      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gold-500/8 blur-3xl rounded-full pointer-events-none" />

      <div className="relative z-10 container-narrow text-center">
        <div className="eyebrow justify-center text-gold-400/80 mb-6">
          <span className="eyebrow-dot bg-gold-400" />
          {c.eyebrow}
        </div>

        <h2 className="font-serif font-semibold text-white mb-6 leading-tight" style={{ fontSize: 'clamp(2rem, 5vw, 3.5rem)' }}>
          {c.headline}
          <br />
          <span className="text-gradient-gold">{c.headlineAccent}</span>
        </h2>

        <p className="text-white/65 text-lg mb-10 leading-relaxed max-w-xl mx-auto">
          {c.subtext}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/packages" className="btn-accent btn-lg gap-2">
            {c.primaryBtnText}
            <ArrowRight className="h-5 w-5" />
          </Link>
          <Link href="/contact" className="btn btn-lg border-2 border-white/25 text-white hover:bg-white/8 hover:border-white/45 gap-2">
            <Phone className="h-5 w-5" />
            {c.secondaryBtnText}
          </Link>
        </div>
      </div>
    </section>
  );
}
