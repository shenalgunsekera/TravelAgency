'use client';
import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Star, Clock, Users, MapPin, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { formatDuration, formatPriceRange, getPriceRange } from '@/lib/utils/formatters';
import type { TravelPackage } from '@serendib/shared';

interface PackageCardProps {
  pkg: TravelPackage;
  className?: string;
  variant?: 'default' | 'compact';
}

const CATEGORY_TAGS: Record<string, string> = {
  cultural:  'tag-gold',
  adventure: 'tag-green',
  wildlife:  'tag-green',
  beach:     'tag-sand',
  heritage:  'tag-gold',
  honeymoon: 'tag-sand',
  luxury:    'tag-gold',
  family:    'tag-sand',
};

export function PackageCard({ pkg, className, variant = 'default' }: PackageCardProps) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] }}
      className={cn('h-full', className)}
    >
      <Link href={`/packages/${pkg.slug}`} className="block group h-full">
        <div className="card h-full flex flex-col shadow-card hover:shadow-lift transition-all duration-300">

          {/* Image */}
          <div className={cn('relative overflow-hidden shrink-0', variant === 'compact' ? 'h-44' : 'h-56')}>
            <Image
              src={pkg.coverImageUrl}
              alt={pkg.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-700"
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />

            {/* Badges top */}
            <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {pkg.category.slice(0, 1).map(cat => (
                  <span key={cat} className={cn(
                    'px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize backdrop-blur-sm',
                    CATEGORY_TAGS[cat] ?? 'tag tag-sand'
                  )}>
                    {cat}
                  </span>
                ))}
              </div>
              {pkg.featured && (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-gold-500 text-white backdrop-blur-sm shrink-0">
                  Featured
                </span>
              )}
            </div>

            {/* Bottom image info */}
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
              <div className="flex items-center gap-1.5 text-white/90 min-w-0">
                <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <span className="text-xs font-medium truncate">
                  {pkg.destinations.slice(0, 2).join(' · ')}
                  {pkg.destinations.length > 2 && ` +${pkg.destinations.length - 2}`}
                </span>
              </div>
              <div className="flex items-center gap-1 bg-black/45 rounded-lg px-2 py-1 backdrop-blur-sm shrink-0">
                <Star className="h-3 w-3 text-gold-400 fill-gold-400" />
                <span className="text-white text-xs font-bold">{pkg.rating.toFixed(1)}</span>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex flex-col flex-1 p-5">
            <h3 className="font-serif font-semibold text-lg text-base-content group-hover:text-forest-600 dark:group-hover:text-forest-400 transition-colors leading-tight mb-1.5">
              {pkg.title}
            </h3>
            <p className="text-sm text-muted-content line-clamp-2 mb-4 leading-relaxed flex-1">
              {pkg.tagline}
            </p>

            {/* Meta row */}
            <div className="flex items-center gap-3 text-xs text-muted-content mb-4 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-forest-600 dark:text-forest-400" />
                {formatDuration(pkg.durationDays)}
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-forest-600 dark:text-forest-400" />
                {pkg.minGroupSize === pkg.maxGroupSize
                  ? `${pkg.minGroupSize} pax`
                  : `${pkg.minGroupSize}–${pkg.maxGroupSize} pax`}
              </span>
              <span className="text-subtle-content">({pkg.reviewCount} reviews)</span>
            </div>

            {/* Price + Arrow */}
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-default">
              <div>
                {(() => {
                  const { min, max } = getPriceRange(pkg.pricingTiers);
                  const hasRange = min > 0 && max > min;
                  return (
                    <>
                      <p className="text-[11px] text-subtle-content uppercase tracking-wide">
                        {hasRange ? 'Price range' : 'From'}
                      </p>
                      <p className="text-xl font-bold text-forest-600 dark:text-forest-400 leading-tight">
                        {formatPriceRange(pkg.pricingTiers, pkg.basePrice)}
                        <span className="text-xs font-normal text-muted-content ml-1">/ person</span>
                      </p>
                    </>
                  );
                })()}
              </div>
              <div className="h-9 w-9 rounded-xl bg-forest-50 dark:bg-forest-950/30 flex items-center justify-center text-forest-600 dark:text-forest-400 group-hover:bg-forest-600 group-hover:text-white transition-all duration-200 shrink-0">
                <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
