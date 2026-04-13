import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Star, Clock, Users, MapPin, Check, X, ChevronDown } from 'lucide-react';
import { PricingCalculator } from '@/components/packages/PricingCalculator';
import { PackageGallery } from '@/components/packages/PackageGallery';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { formatDuration, formatPriceRange } from '@/lib/utils/formatters';
import { getPackageBySlug } from '@/lib/firebase/firestore';
import type { TravelPackage } from '@serendib/shared';
import type { Metadata } from 'next';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) return { title: 'Package Not Found' };
  return {
    title: pkg.title,
    description: pkg.tagline,
    openGraph: { title: pkg.title, description: pkg.tagline, images: [{ url: pkg.coverImageUrl }] },
  };
}

export default async function PackageDetailPage({ params }: Props) {
  const { slug } = await params;
  const pkg = await getPackageBySlug(slug);
  if (!pkg) notFound();

  return (
    <div className="bg-page">
      {/* Hero */}
      <div className="relative h-[50vh] md:h-[60vh] overflow-hidden">
        <Image
          src={pkg.coverImageUrl}
          alt={pkg.title}
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 px-4 sm:px-6 lg:px-8 pb-10 max-w-7xl mx-auto">
          <div className="flex flex-wrap gap-2 mb-3">
            {pkg.category.map(cat => (
              <span key={cat} className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-sm text-white capitalize">
                {cat}
              </span>
            ))}
          </div>
          <h1 className="text-3xl md:text-5xl font-serif font-bold text-white mb-3">{pkg.title}</h1>
          <p className="text-white/80 text-lg max-w-2xl mb-4">{pkg.tagline}</p>
          <div className="flex flex-wrap items-center gap-4 text-white/80 text-sm">
            <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-gold-400" />{formatDuration(pkg.durationDays)}</span>
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-gold-400" />{pkg.destinations.join(' · ')}</span>
            <span className="flex items-center gap-1.5"><Star className="h-4 w-4 text-gold-400 fill-gold-400" />{pkg.rating.toFixed(1)} ({pkg.reviewCount} reviews)</span>
            <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-gold-400" />Up to {pkg.maxGroupSize} travelers</span>
            <span className="flex items-center gap-1.5 bg-white/15 backdrop-blur-sm rounded-full px-3 py-1 font-semibold text-white">
              {formatPriceRange(pkg.pricingTiers, pkg.basePrice)}
              <span className="text-white/60 font-normal ml-1">/ person</span>
            </span>
          </div>
        </div>
      </div>

      {/* Image gallery with lightbox */}
      <PackageGallery
        images={pkg.galleryImages ?? []}
        coverUrl={pkg.coverImageUrl}
        title={pkg.title}
      />

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left — content */}
          <div className="lg:col-span-2 space-y-12">
            {/* Description */}
            <ScrollReveal>
              <h2 className="text-2xl font-serif font-bold text-base-content mb-4">About This Journey</h2>
              <p className="text-muted-content leading-relaxed">{pkg.description}</p>
            </ScrollReveal>

            {/* Highlights */}
            <ScrollReveal>
              <h2 className="text-2xl font-serif font-bold text-base-content mb-4">Highlights</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pkg.highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-forest-50 dark:bg-forest-950/20">
                    <div className="h-6 w-6 rounded-full bg-forest-600 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="h-3.5 w-3.5 text-white" />
                    </div>
                    <span className="text-sm text-base-content">{h}</span>
                  </div>
                ))}
              </div>
            </ScrollReveal>

            {/* Itinerary */}
            {pkg.itinerary.length > 0 && (
              <ScrollReveal>
                <h2 className="text-2xl font-serif font-bold text-base-content mb-6">Day-by-Day Itinerary</h2>
                <div className="space-y-4">
                  {pkg.itinerary.map((day) => (
                    <details key={day.day} className="group bg-surface rounded-2xl border border-default overflow-hidden">
                      <summary className="flex items-center justify-between p-5 cursor-pointer list-none">
                        <div className="flex items-center gap-4">
                          <div className="h-10 w-10 rounded-xl bg-forest-600 flex items-center justify-center shrink-0">
                            <span className="text-white font-bold text-sm">{day.day}</span>
                          </div>
                          <div>
                            <p className="font-semibold text-base-content">{day.title}</p>
                            <div className="flex items-center gap-1.5 text-xs text-muted-content mt-0.5">
                              {day.meals.map(m => <span key={m} className="capitalize">{m}</span>).reduce((acc, el, i) => i === 0 ? [el] : [...acc, <span key={`sep-${i}`} className="text-sand-300">·</span>, el], [] as React.ReactNode[])}
                            </div>
                          </div>
                        </div>
                        <ChevronDown className="h-5 w-5 text-muted-content group-open:rotate-180 transition-transform duration-200 shrink-0" />
                      </summary>
                      <div className="px-5 pb-5 pt-0">
                        <p className="text-sm text-muted-content leading-relaxed mb-3">{day.description}</p>
                        {day.highlights.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {day.highlights.map((h, i) => (
                              <span key={i} className="px-3 py-1 rounded-full text-xs bg-forest-50 dark:bg-forest-950/20 text-forest-600 dark:text-forest-400">{h}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </details>
                  ))}
                </div>
              </ScrollReveal>
            )}

            {/* Includes / Excludes */}
            <ScrollReveal>
              <h2 className="text-2xl font-serif font-bold text-base-content mb-6">What&apos;s Included</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold text-base-content mb-4 flex items-center gap-2">
                    <Check className="h-5 w-5 text-green-600" />
                    Included
                  </h3>
                  <ul className="space-y-2">
                    {pkg.includes.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-muted-content">
                        <Check className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold text-base-content mb-4 flex items-center gap-2">
                    <X className="h-5 w-5 text-red-500" />
                    Not Included
                  </h3>
                  <ul className="space-y-2">
                    {pkg.excludes.map((item, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-sm text-muted-content">
                        <X className="h-4 w-4 text-red-400 shrink-0 mt-0.5" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right — pricing calculator */}
          <div className="lg:col-span-1">
            <PricingCalculator pkg={pkg} />
          </div>
        </div>
      </div>
    </div>
  );
}
