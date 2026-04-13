'use client';
import { useState } from 'react';
import Image from 'next/image';
import { X, ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  images: string[];
  coverUrl: string;
  title: string;
}

export function PackageGallery({ images, coverUrl, title }: Props) {
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Deduplicate and put cover first
  const allImages = [coverUrl, ...images.filter(img => img !== coverUrl)].filter(Boolean);
  if (allImages.length === 0) return null;

  const prev = () => setLightboxIdx(i => (i === null ? 0 : (i - 1 + allImages.length) % allImages.length));
  const next = () => setLightboxIdx(i => (i === null ? 0 : (i + 1) % allImages.length));

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
    if (e.key === 'Escape') setLightboxIdx(null);
  };

  return (
    <>
      {/* Gallery grid */}
      <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-4">
        {allImages.length === 1 ? null : (
          <div className={`grid gap-2 ${allImages.length === 2 ? 'grid-cols-2' : allImages.length === 3 ? 'grid-cols-3' : 'grid-cols-2 md:grid-cols-4'}`}>
            {allImages.slice(1, 5).map((img, i) => {
              const isLast = i === 3 && allImages.length > 5;
              return (
                <div
                  key={img}
                  className="relative aspect-video rounded-xl overflow-hidden cursor-pointer group bg-sand-100"
                  onClick={() => setLightboxIdx(i + 1)}
                >
                  <Image
                    src={img}
                    alt={`${title} ${i + 2}`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 50vw, 25vw"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors duration-200" />
                  <ZoomIn className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                  {isLast && (
                    <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                      <p className="text-white font-bold text-xl">+{allImages.length - 5}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
        {allImages.length > 1 && (
          <button
            onClick={() => setLightboxIdx(0)}
            className="mt-2 text-xs text-forest-600 font-semibold hover:underline flex items-center gap-1"
          >
            <ZoomIn className="h-3.5 w-3.5" />
            View all {allImages.length} photos
          </button>
        )}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={() => setLightboxIdx(null)}
            onKeyDown={handleKey}
            tabIndex={0}
          >
            {/* Close */}
            <button
              className="absolute top-4 right-4 h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
              onClick={() => setLightboxIdx(null)}
            >
              <X className="h-5 w-5" />
            </button>

            {/* Counter */}
            <p className="absolute top-5 left-1/2 -translate-x-1/2 text-white/60 text-sm font-semibold">
              {lightboxIdx + 1} / {allImages.length}
            </p>

            {/* Prev */}
            {allImages.length > 1 && (
              <button
                className="absolute left-4 h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
                onClick={e => { e.stopPropagation(); prev(); }}
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
            )}

            {/* Image */}
            <AnimatePresence mode="wait">
              <motion.div
                key={lightboxIdx}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="relative w-full max-w-5xl max-h-[80vh] mx-16 aspect-video"
                onClick={e => e.stopPropagation()}
              >
                <Image
                  src={allImages[lightboxIdx]}
                  alt={`${title} photo ${lightboxIdx + 1}`}
                  fill
                  className="object-contain"
                  sizes="90vw"
                  unoptimized
                  priority
                />
              </motion.div>
            </AnimatePresence>

            {/* Next */}
            {allImages.length > 1 && (
              <button
                className="absolute right-4 h-12 w-12 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors z-10"
                onClick={e => { e.stopPropagation(); next(); }}
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            )}

            {/* Thumbnail strip */}
            {allImages.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 overflow-x-auto max-w-[90vw] px-2">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={e => { e.stopPropagation(); setLightboxIdx(i); }}
                    className={`relative h-14 w-20 shrink-0 rounded-lg overflow-hidden border-2 transition-all ${i === lightboxIdx ? 'border-gold-400 opacity-100' : 'border-transparent opacity-50 hover:opacity-80'}`}
                  >
                    <Image src={img} alt="" fill className="object-cover" sizes="80px" unoptimized />
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
