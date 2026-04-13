'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PackageCard } from '@/components/packages/PackageCard';
import { getPackages } from '@/lib/firebase/firestore';
import { useSiteContent } from '@/contexts/SiteContentContext';
import type { TravelPackage } from '@serendib/shared';

interface FeaturedPackagesProps {
  packages?: TravelPackage[];
}

export function FeaturedPackages({ packages: propPackages }: FeaturedPackagesProps) {
  const { featuredPackages: c } = useSiteContent();
  const [packages, setPackages] = useState<TravelPackage[]>(propPackages ?? []);

  useEffect(() => {
    if (propPackages) return;
    getPackages({ active: true, featured: true, limitCount: 4 }).then(setPackages);
  }, [propPackages]);

  if (packages.length === 0) return null;

  return (
    <section className="section-pad bg-page">
      <div className="container-wide">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div>
            <div className="eyebrow mb-3">
              <span className="eyebrow-dot" />
              {c.eyebrow}
            </div>
            <h2 className="font-serif font-semibold text-base-content leading-tight" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
              {c.headline}
              <br />
              <span className="text-gradient">{c.headlineAccent}</span>
            </h2>
            <p className="text-muted-content mt-4 max-w-lg leading-relaxed">
              {c.subtext}
            </p>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-2 text-forest-600 font-semibold text-sm hover:gap-3 transition-all duration-200 whitespace-nowrap group"
          >
            View all packages
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {packages.map((pkg, i) => (
            <div key={pkg.id} className="animate-fade-up fill-mode-both" style={{ animationDelay: `${i * 100}ms` }}>
              <PackageCard pkg={pkg} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
