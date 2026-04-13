'use client';
import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronDown, MapPin, Star } from 'lucide-react';
import { useSiteContent } from '@/contexts/SiteContentContext';

export function HeroSection() {
  const { hero } = useSiteContent();
  const slides = hero.slides;

  const [current, setCurrent] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end start'] });
  const bgY      = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const contentO = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  // Reset current slide index if slides change and index is out of bounds
  useEffect(() => {
    if (current >= slides.length) setCurrent(0);
  }, [slides.length, current]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => setCurrent(c => (c + 1) % slides.length), 6500);
    return () => clearInterval(t);
  }, [slides.length]);

  const slide = slides[current] ?? slides[0];
  if (!slide) return null;

  return (
    <section ref={containerRef} className="relative min-h-[100svh] flex items-center overflow-hidden">

      {/* Parallax background */}
      <motion.div className="absolute inset-0" style={{ y: bgY }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <Image src={slide.image} alt={slide.location} fill priority className="object-cover" sizes="100vw" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/20 to-black/65" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950/25 to-transparent" />
      </motion.div>

      {/* Content */}
      <motion.div style={{ opacity: contentO }} className="relative z-10 w-full container-wide pt-32 pb-24">
        <div className="max-w-2xl">

          <AnimatePresence mode="wait">
            <motion.div
              key={`loc-${current}`}
              initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 14 }}
              transition={{ duration: 0.4 }}
              className="mb-6"
            >
              <span className="inline-flex items-center gap-1.5 bg-white/12 backdrop-blur-md border border-white/20 rounded-full px-4 py-1.5">
                <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <span className="text-white/90 text-xs font-semibold tracking-wide">{slide.location}</span>
              </span>
            </motion.div>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.h1
              key={`h-${current}`}
              initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.65, delay: 0.07, ease: [0.16, 1, 0.3, 1] }}
              className="font-extrabold text-white leading-[1.1] mb-4"
              style={{ fontSize: 'clamp(2.4rem, 6vw, 4.5rem)' }}
            >
              {slide.headline}<br />
              <span className="text-gold-400">{slide.accent}</span>
            </motion.h1>
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.p
              key={`sub-${current}`}
              initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.5, delay: 0.16 }}
              className="text-white/72 text-lg leading-relaxed mb-10 max-w-lg"
            >
              {slide.sub}
            </motion.p>
          </AnimatePresence>

          <motion.div
            initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.42 }}
            className="flex flex-wrap gap-3"
          >
            <Link href="/packages" className="btn-accent btn-lg font-bold">Explore Packages</Link>
            <Link href="/contact" className="btn btn-lg border-2 border-white/30 text-white hover:bg-white/10 hover:border-white/50 font-semibold">
              Plan Custom Trip
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.65 }}
            className="flex flex-wrap items-center gap-x-5 gap-y-2 mt-10"
          >
            <div className="flex items-center gap-2">
              {[1,2,3,4,5].map(i => <Star key={i} className="h-3.5 w-3.5 text-gold-400 fill-gold-400" />)}
              <span className="text-white/75 text-sm font-semibold">4.9 from 2,400+ reviews</span>
            </div>
            <div className="h-3 w-px bg-white/20 hidden sm:block" />
            <span className="text-white/50 text-sm">10+ years of Sri Lanka journeys</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Slide dots */}
      {slides.length > 1 && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
          {slides.map((_, i) => (
            <button
              key={i} onClick={() => setCurrent(i)} aria-label={`Slide ${i + 1}`}
              className={`transition-all duration-300 rounded-full ${i === current ? 'w-8 h-2 bg-gold-400' : 'w-2 h-2 bg-white/35 hover:bg-white/60'}`}
            />
          ))}
        </div>
      )}

      <motion.div
        className="absolute bottom-10 right-8 z-10 hidden lg:block"
        animate={{ y: [0, 6, 0] }} transition={{ duration: 2, repeat: Infinity }}
      >
        <ChevronDown className="h-5 w-5 text-white/40" />
      </motion.div>
    </section>
  );
}
