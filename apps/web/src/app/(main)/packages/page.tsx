'use client';
import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, SlidersHorizontal, X, Loader2 } from 'lucide-react';
import { PackageCard } from '@/components/packages/PackageCard';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { getPackages } from '@/lib/firebase/firestore';
import { getPriceRange, formatPriceRange } from '@/lib/utils/formatters';
import { PACKAGE_CATEGORIES } from '@serendib/shared';
import type { TravelPackage } from '@serendib/shared';
import { cn } from '@/lib/utils/cn';

const DIFFICULTIES = ['easy', 'moderate', 'challenging'] as const;
const DURATION_RANGES = [
  { label: 'Short (1-4 days)', min: 1, max: 4 },
  { label: 'Medium (5-8 days)', min: 5, max: 8 },
  { label: 'Long (9+ days)', min: 9, max: 99 },
];

export default function PackagesPage() {
  const searchParams = useSearchParams();
  const [allPackages, setAllPackages] = useState<TravelPackage[]>([]);
  const [pkgLoading, setPkgLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string[]>([]);
  const [selectedDuration, setSelectedDuration] = useState<string>('');
  const [maxPrice, setMaxPrice] = useState(10000);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'rating' | 'price_asc' | 'price_desc' | 'duration'>('rating');

  useEffect(() => {
    getPackages({ active: true }).then(pkgs => { setAllPackages(pkgs); setPkgLoading(false); });
  }, []);

  useEffect(() => {
    const cat = searchParams.get('category');
    if (cat) setSelectedCategories([cat]);
  }, [searchParams]);

  const filtered = useMemo(() => {
    let pkgs = allPackages;
    if (search) {
      const q = search.toLowerCase();
      pkgs = pkgs.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.destinations.some(d => d.toLowerCase().includes(q))
      );
    }
    if (selectedCategories.length > 0)
      pkgs = pkgs.filter(p => selectedCategories.some(cat => p.category.includes(cat as never)));
    if (selectedDifficulty.length > 0)
      pkgs = pkgs.filter(p => selectedDifficulty.includes(p.difficulty));
    if (selectedDuration) {
      const range = DURATION_RANGES.find(r => r.label === selectedDuration);
      if (range) pkgs = pkgs.filter(p => p.durationDays >= range.min && p.durationDays <= range.max);
    }
    pkgs = pkgs.filter(p => {
      const { min } = getPriceRange(p.pricingTiers);
      const lowestPrice = min > 0 ? min : p.basePrice;
      return lowestPrice <= maxPrice;
    });
    switch (sortBy) {
      case 'price_asc':  return [...pkgs].sort((a, b) => a.basePrice - b.basePrice);
      case 'price_desc': return [...pkgs].sort((a, b) => b.basePrice - a.basePrice);
      case 'duration':   return [...pkgs].sort((a, b) => a.durationDays - b.durationDays);
      default:           return [...pkgs].sort((a, b) => b.rating - a.rating);
    }
  }, [allPackages, search, selectedCategories, selectedDifficulty, selectedDuration, maxPrice, sortBy]);

  const toggleCategory = (cat: string) =>
    setSelectedCategories(prev => prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]);
  const toggleDifficulty = (diff: string) =>
    setSelectedDifficulty(prev => prev.includes(diff) ? prev.filter(d => d !== diff) : [...prev, diff]);
  const clearFilters = () => {
    setSearch(''); setSelectedCategories([]); setSelectedDifficulty([]);
    setSelectedDuration(''); setMaxPrice(10000);
  };

  const hasActiveFilters = search || selectedCategories.length || selectedDifficulty.length || selectedDuration || maxPrice < 10000;

  return (
    <div className="min-h-screen bg-sand-50">
      <div className="bg-gradient-to-br from-ink-950 to-forest-600 py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <ScrollReveal>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Travel Packages</h1>
            <p className="text-white/70 text-lg">
              {pkgLoading ? 'Loading...' : `${allPackages.length} expertly crafted journeys`}
            </p>
          </ScrollReveal>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className={cn('lg:w-72 shrink-0', !showFilters && 'hidden lg:block')}>
            <div className="sticky top-24 bg-white rounded-2xl border border-sand-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-bold text-sand-900">Filters</h2>
                {hasActiveFilters && (
                  <button onClick={clearFilters} className="text-xs text-forest-600 hover:underline flex items-center gap-1">
                    <X className="h-3 w-3" /> Clear all
                  </button>
                )}
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-semibold text-sand-700 mb-3">Experience Type</h3>
                <div className="flex flex-wrap gap-2">
                  {PACKAGE_CATEGORIES.map(({ value, label }) => (
                    <button key={value} onClick={() => toggleCategory(value)}
                      className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                        selectedCategories.includes(value)
                          ? 'bg-forest-600 text-white'
                          : 'bg-sand-100 text-sand-600 hover:bg-forest-50 hover:text-forest-600'
                      )}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-semibold text-sand-700 mb-3">Difficulty</h3>
                <div className="space-y-2">
                  {DIFFICULTIES.map(diff => (
                    <label key={diff} className="flex items-center gap-3 cursor-pointer">
                      <input type="checkbox" checked={selectedDifficulty.includes(diff)}
                        onChange={() => toggleDifficulty(diff)}
                        className="h-4 w-4 rounded accent-forest-600" />
                      <span className="text-sm capitalize text-sand-600">{diff}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="mb-6">
                <h3 className="text-sm font-semibold text-sand-700 mb-3">Duration</h3>
                <div className="space-y-2">
                  {DURATION_RANGES.map(range => (
                    <label key={range.label} className="flex items-center gap-3 cursor-pointer">
                      <input type="radio" name="duration" value={range.label}
                        checked={selectedDuration === range.label}
                        onChange={() => setSelectedDuration(range.label)}
                        className="h-4 w-4 accent-forest-600" />
                      <span className="text-sm text-sand-600">{range.label}</span>
                    </label>
                  ))}
                  {selectedDuration && (
                    <button onClick={() => setSelectedDuration('')} className="text-xs text-forest-600 hover:underline">
                      Clear duration
                    </button>
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-sand-700">Max Price</h3>
                  <span className="text-sm font-bold text-forest-600">${maxPrice.toLocaleString()}</span>
                </div>
                <input type="range" min={200} max={10000} step={100} value={maxPrice}
                  onChange={e => setMaxPrice(Number(e.target.value))}
                  className="w-full h-2 bg-sand-200 rounded-full appearance-none accent-forest-600" />
                <div className="flex justify-between text-xs text-sand-400 mt-1">
                  <span>$200</span><span>$10,000</span>
                </div>
              </div>
            </div>
          </aside>

          {/* Main */}
          <div className="flex-1 min-w-0">
            <div className="flex gap-3 mb-6 flex-col sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-sand-400" />
                <input type="text" placeholder="Search packages, destinations..."
                  value={search} onChange={e => setSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-sand-200 bg-white text-sm text-sand-900 placeholder:text-sand-400 focus:outline-none focus:ring-2 focus:ring-forest-400" />
              </div>
              <select value={sortBy} onChange={e => setSortBy(e.target.value as typeof sortBy)}
                className="w-full sm:w-48 rounded-xl border border-sand-200 bg-white px-4 py-2.5 text-sm text-sand-700 focus:outline-none focus:ring-2 focus:ring-forest-400">
                <option value="rating">Top Rated</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="duration">Duration</option>
              </select>
              <button onClick={() => setShowFilters(!showFilters)}
                className={cn('lg:hidden flex items-center gap-2 px-4 py-2.5 rounded-xl border font-medium text-sm transition-all',
                  showFilters ? 'bg-forest-600 text-white border-forest-600' : 'border-sand-200 text-sand-600')}>
                <SlidersHorizontal className="h-4 w-4" /> Filters
                {hasActiveFilters && <span className="h-2 w-2 rounded-full bg-gold-400" />}
              </button>
            </div>

            {pkgLoading ? (
              <div className="flex items-center justify-center py-24">
                <Loader2 className="h-7 w-7 text-sand-300 animate-spin" />
              </div>
            ) : (
              <>
                <p className="text-sm text-sand-400 mb-6">
                  Showing <span className="font-semibold text-sand-700">{filtered.length}</span> package{filtered.length !== 1 ? 's' : ''}
                </p>
                <AnimatePresence mode="popLayout">
                  {filtered.length > 0 ? (
                    <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                      {filtered.map(pkg => (
                        <motion.div key={pkg.id} layout
                          initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.25 }}>
                          <PackageCard pkg={pkg} />
                        </motion.div>
                      ))}
                    </motion.div>
                  ) : (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-20">
                      <p className="text-4xl mb-4">🔍</p>
                      <h3 className="text-lg font-bold text-sand-700 mb-2">No packages found</h3>
                      <p className="text-sand-400 mb-6">Try adjusting your filters</p>
                      <button onClick={clearFilters} className="btn-primary">Clear filters</button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
