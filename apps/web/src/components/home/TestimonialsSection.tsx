'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { useSiteContent } from '@/contexts/SiteContentContext';

export function TestimonialsSection() {
  const { testimonials: c } = useSiteContent();
  const items = c.items;
  const [current, setCurrent] = useState(0);

  const prev = () => setCurrent(c => (c - 1 + items.length) % items.length);
  const next = () => setCurrent(c => (c + 1) % items.length);
  const t = items[current];

  if (!t) return null;

  return (
    <section className="section-pad relative overflow-hidden bg-forest-950">
      <div className="absolute top-0 right-0 w-[500px] h-[500px] rounded-full bg-gold-500/8 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] rounded-full bg-forest-400/8 blur-3xl pointer-events-none" />

      <div className="container-narrow relative z-10">

        <div className="text-center mb-14">
          <div className="eyebrow justify-center text-forest-200 mb-4">
            <span className="eyebrow-dot" />
            Traveler Stories
          </div>
          <h2 className="font-serif font-semibold text-white leading-tight" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            {c.heading}
          </h2>
        </div>

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 32 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -32 }}
              transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="bg-white/6 backdrop-blur-md border border-white/10 rounded-3xl p-8 md:p-12"
            >
              <Quote className="h-12 w-12 text-gold-400/30 mb-6" />

              <p className="text-white/88 text-lg md:text-xl leading-relaxed mb-8 font-light italic">
                &ldquo;{t.quote}&rdquo;
              </p>

              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-4">
                  <div className="relative h-14 w-14 rounded-full overflow-hidden border-2 border-gold-400/40 shrink-0">
                    <Image src={t.avatar} alt={t.name} fill className="object-cover" sizes="56px" />
                  </div>
                  <div>
                    <p className="font-semibold text-white">{t.name}</p>
                    <p className="text-white/45 text-sm">{t.country} · {t.date}</p>
                    <p className="text-forest-300 text-xs mt-0.5">{t.tour}</p>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className={`h-4 w-4 ${i <= t.rating ? 'text-gold-400 fill-gold-400' : 'text-white/15'}`} />
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-center gap-5 mt-8">
            <button
              onClick={prev}
              aria-label="Previous"
              className="h-11 w-11 rounded-xl bg-white/8 hover:bg-white/16 border border-white/15 flex items-center justify-center text-white/70 hover:text-white transition-all duration-200"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex gap-2">
              {items.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  aria-label={`Testimonial ${i + 1}`}
                  className={`transition-all duration-300 rounded-full ${
                    i === current ? 'w-8 h-2 bg-gold-400' : 'w-2 h-2 bg-white/25 hover:bg-white/45'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={next}
              aria-label="Next"
              className="h-11 w-11 rounded-xl bg-white/8 hover:bg-white/16 border border-white/15 flex items-center justify-center text-white/70 hover:text-white transition-all duration-200"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
