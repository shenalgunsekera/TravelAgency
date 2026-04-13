'use client';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { MapPin, ArrowUpRight } from 'lucide-react';
import { DESTINATIONS } from '@serendib/shared';
import { useSiteContent } from '@/contexts/SiteContentContext';

const GRID_SPANS = [
  'col-span-2 row-span-2',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
  'col-span-2 row-span-1',
  'col-span-1 row-span-1',
  'col-span-1 row-span-1',
];

export function DestinationsSection() {
  const { destinations: c } = useSiteContent();
  const destinations = DESTINATIONS.slice(0, 8);

  return (
    <section className="section-pad bg-page-2 dark:bg-surface">
      <div className="container-wide">

        <div className="text-center mb-14">
          <div className="eyebrow justify-center mb-3">
            <span className="eyebrow-dot" />
            {c.eyebrow}
          </div>
          <h2 className="font-serif font-semibold text-base-content leading-tight" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
            <span className="text-gradient">{c.headline}</span>
          </h2>
          <p className="text-muted-content mt-4 max-w-xl mx-auto leading-relaxed">
            {c.subtext}
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4" style={{ gridAutoRows: '180px' }}>
          {destinations.map((dest, i) => (
            <Link
              key={dest.id}
              href={`/packages?destination=${dest.id}`}
              className={`relative overflow-hidden rounded-2xl group cursor-pointer ${GRID_SPANS[i] ?? 'col-span-1 row-span-1'}`}
            >
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0"
              >
                <Image
                  src={dest.imageUrl}
                  alt={dest.name}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                  sizes="(max-width: 768px) 50vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                <div className="absolute inset-0 bg-forest-950/0 group-hover:bg-forest-950/20 transition-colors duration-300" />
              </motion.div>

              <div className="absolute bottom-0 left-0 right-0 p-4">
                <div className="flex items-center gap-1.5 text-white/65 text-xs mb-1">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span>{dest.region}</span>
                </div>
                <div className="flex items-end justify-between gap-2">
                  <h3 className="text-white font-serif font-semibold text-lg leading-tight">{dest.name}</h3>
                  <ArrowUpRight className="h-4 w-4 text-white/0 group-hover:text-white/80 transition-all duration-300 shrink-0 translate-y-1 group-hover:translate-y-0" />
                </div>
                {i === 0 && (
                  <p className="text-white/65 text-xs mt-1.5 line-clamp-2 group-hover:text-white/80 transition-colors">
                    {dest.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>

        <div className="text-center mt-10">
          <Link href="/destinations" className="btn-outline btn-md">
            Explore All Destinations
          </Link>
        </div>
      </div>
    </section>
  );
}
