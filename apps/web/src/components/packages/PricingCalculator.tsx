'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Minus, Plus, Tag, Check, X, ChevronDown, ChevronUp } from 'lucide-react';
import { calculatePrice, formatUSD } from '@serendib/shared';
import { validatePromoCode } from '@/lib/firebase/firestore';
import type { TravelPackage, BookingAddon } from '@serendib/shared';
import { cn } from '@/lib/utils/cn';

interface PricingCalculatorProps {
  pkg: TravelPackage;
}

export function PricingCalculator({ pkg }: PricingCalculatorProps) {
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [selectedAddons, setSelectedAddons] = useState<BookingAddon[]>([]);
  const [promoInput, setPromoInput] = useState('');
  const [promoCode, setPromoCode] = useState<{ code: string; discountType: string; discountValue: number } | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const toggleAddon = (addon: typeof pkg.addons[0]) => {
    setSelectedAddons(prev => {
      const exists = prev.find(a => a.addonId === addon.id);
      if (exists) return prev.filter(a => a.addonId !== addon.id);
      return [...prev, { addonId: addon.id, name: addon.name, price: addon.price, priceType: addon.priceType, quantity: 1 }];
    });
  };

  const applyPromo = async () => {
    if (!promoInput.trim()) return;
    setPromoLoading(true);
    setPromoError('');
    try {
      const result = await validatePromoCode(promoInput);
      if (result) {
        setPromoCode({ code: result.code, discountType: result.discountType, discountValue: result.discountValue });
      } else {
        setPromoError('Invalid or expired promo code');
      }
    } catch {
      setPromoError('Could not validate code. Try again.');
    } finally {
      setPromoLoading(false);
    }
  };

  const breakdown = calculatePrice(
    pkg.pricingTiers,
    { adults, children, infants: 0 },
    selectedAddons,
    promoCode as never
  );

  return (
    <div className="bg-surface rounded-2xl border border-default p-6 lg:sticky lg:top-24">
      <h3 className="font-serif font-bold text-xl text-base-content mb-6">Calculate Your Price</h3>

      {/* Travelers */}
      <div className="space-y-4 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-base-content text-sm">Adults</p>
            <p className="text-xs text-muted-content">Ages 13+</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setAdults(Math.max(pkg.minGroupSize || 1, adults - 1))}
              disabled={adults <= (pkg.minGroupSize || 1)}
              className="h-8 w-8 rounded-lg border border-default flex items-center justify-center text-muted-content hover:border-forest-500 hover:text-forest-600 dark:hover:text-forest-400 transition-all disabled:opacity-40"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-6 text-center font-semibold text-base-content">{adults}</span>
            <button
              onClick={() => setAdults(Math.min(pkg.maxGroupSize, adults + 1))}
              disabled={adults >= pkg.maxGroupSize}
              className="h-8 w-8 rounded-lg border border-default flex items-center justify-center text-muted-content hover:border-forest-500 hover:text-forest-600 dark:hover:text-forest-400 transition-all disabled:opacity-40"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-base-content text-sm">Children</p>
            <p className="text-xs text-muted-content">Ages 5–12 (50% off)</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setChildren(Math.max(0, children - 1))} disabled={children === 0} className="h-8 w-8 rounded-lg border border-default flex items-center justify-center text-muted-content hover:border-forest-500 hover:text-forest-600 transition-all disabled:opacity-40">
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="w-6 text-center font-semibold text-base-content">{children}</span>
            <button onClick={() => setChildren(children + 1)} className="h-8 w-8 rounded-lg border border-default flex items-center justify-center text-muted-content hover:border-forest-500 hover:text-forest-600 transition-all">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Addons */}
      {pkg.addons.length > 0 && (
        <div className="mb-6">
          <p className="text-sm font-medium text-base-content mb-3">Add-ons</p>
          <div className="space-y-2">
            {pkg.addons.map(addon => {
              const selected = selectedAddons.some(a => a.addonId === addon.id);
              return (
                <button
                  key={addon.id}
                  onClick={() => toggleAddon(addon)}
                  className={cn(
                    'w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all duration-200',
                    selected
                      ? 'border-forest-500 bg-forest-50 dark:bg-forest-950/20'
                      : 'border-default hover:border-forest-300 dark:hover:border-forest-700'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div className={cn('h-5 w-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all', selected ? 'bg-forest-600 border-forest-700' : 'border-default')}>
                      {selected && <Check className="h-3 w-3 text-white" />}
                    </div>
                    <div>
                      <p className="text-xs font-medium text-base-content">{addon.name}</p>
                      <p className="text-xs text-muted-content">{addon.priceType === 'per_person' ? 'Per person' : 'Per group'}</p>
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-forest-600 dark:text-forest-400">+{formatUSD(addon.price)}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Promo code */}
      <div className="mb-6">
        {promoCode ? (
          <div className="flex items-center justify-between p-3 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 text-green-700 dark:text-green-400">
              <Tag className="h-4 w-4" />
              <span className="text-sm font-medium">{promoCode.code} applied!</span>
            </div>
            <button onClick={() => { setPromoCode(null); setPromoInput(''); }} className="text-green-600 hover:text-green-800">
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="Promo code"
              value={promoInput}
              onChange={e => setPromoInput(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && applyPromo()}
              className="input flex-1 text-sm"
            />
            <button
              onClick={applyPromo}
              disabled={promoLoading || !promoInput}
              className="btn-outline text-sm px-4 disabled:opacity-50"
            >
              {promoLoading ? '...' : 'Apply'}
            </button>
          </div>
        )}
        {promoError && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{promoError}</p>}
      </div>

      {/* Price summary */}
      <div className="border border-default rounded-xl overflow-hidden mb-6">
        <button
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="w-full flex items-center justify-between p-4 hover:bg-surface2 dark:hover:bg-surface2 transition-colors"
        >
          <span className="text-sm font-medium text-base-content">Price Breakdown</span>
          {showBreakdown ? <ChevronUp className="h-4 w-4 text-muted-content" /> : <ChevronDown className="h-4 w-4 text-muted-content" />}
        </button>
        {showBreakdown && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="border-t border-default px-4 pb-4 pt-3 space-y-2"
          >
            <div className="flex justify-between text-sm">
              <span className="text-muted-content">{adults} adult{adults > 1 ? 's' : ''} × {formatUSD(breakdown.basePricePerPerson)}</span>
              <span className="text-base-content">{formatUSD(breakdown.adultSubtotal)}</span>
            </div>
            {children > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-content">{children} child{children > 1 ? 'ren' : ''} × 50%</span>
                <span className="text-base-content">{formatUSD(breakdown.childSubtotal)}</span>
              </div>
            )}
            {breakdown.addonTotal > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-content">Add-ons</span>
                <span className="text-base-content">+{formatUSD(breakdown.addonTotal)}</span>
              </div>
            )}
            {breakdown.promoDiscount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-green-600 dark:text-green-400">Promo discount</span>
                <span className="text-green-600 dark:text-green-400">−{formatUSD(breakdown.promoDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm border-t border-default pt-2">
              <span className="text-muted-content">Subtotal</span>
              <span className="text-base-content">{formatUSD(breakdown.subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-content">VAT (15%)</span>
              <span className="text-base-content">{formatUSD(breakdown.taxes)}</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Total */}
      <div className="flex items-baseline justify-between mb-6">
        <span className="text-sm text-muted-content">Total</span>
        <div className="text-right">
          <span className="text-3xl font-bold text-forest-600 dark:text-forest-400">{formatUSD(breakdown.total)}</span>
          <p className="text-xs text-muted-content">incl. taxes</p>
        </div>
      </div>

      {/* Book CTA */}
      <Link
        href={`/booking?packageId=${pkg.id}&adults=${adults}&children=${children}`}
        className="btn-primary w-full justify-center text-base py-4 mb-3"
      >
        Book This Package
      </Link>
      <p className="text-center text-xs text-muted-content">
        Free cancellation up to 30 days before travel
      </p>
    </div>
  );
}
