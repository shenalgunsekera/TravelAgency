'use client';
import { Suspense, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { getPackageById } from '@/lib/firebase/firestore';
import type { TravelPackage, ContactDetails } from '@serendib/shared';
import { calculatePrice } from '@serendib/shared';
import { createBooking } from '@/lib/firebase/firestore';
import { generateBookingRef } from '@serendib/shared';
import { formatCurrency } from '@/lib/utils/formatters';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { Check, ArrowRight } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const contactSchema = z.object({
  firstName: z.string().min(2),
  lastName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  country: z.string().min(2),
  specialRequests: z.string().optional(),
});

type ContactForm = z.infer<typeof contactSchema>;

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const packageId = searchParams.get('packageId');
  const adults = Number(searchParams.get('adults') || 2);
  const children = Number(searchParams.get('children') || 0);

  const [pkg, setPkg] = useState<TravelPackage | null>(null);
  const [step, setStep] = useState<'contact' | 'review' | 'confirmed'>('contact');
  const [submitting, setSubmitting] = useState(false);
  const [contactData, setContactData] = useState<ContactForm | null>(null);

  useEffect(() => {
    if (!packageId) return;
    getPackageById(packageId).then(p => p && setPkg(p));
  }, [packageId]);

  const { register, handleSubmit, formState: { errors } } = useForm<ContactForm>({ resolver: zodResolver(contactSchema) });

  if (!pkg) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <p className="text-muted-content mb-4">No package selected</p>
        <Link href="/packages" className="btn-primary">Browse Packages</Link>
      </div>
    </div>
  );

  const breakdown = calculatePrice(pkg.pricingTiers, { adults, children, infants: 0 }, []);

  const onContactSubmit = (data: ContactForm) => {
    setContactData(data);
    setStep('review');
  };

  const handleConfirm = async () => {
    if (!user || !contactData) { router.push('/login?redirect=/booking'); return; }
    setSubmitting(true);
    try {
      const travelDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
      await createBooking({
        bookingRef: generateBookingRef(),
        userId: user.uid,
        packageId: pkg.id,
        packageTitle: pkg.title,
        packageSlug: pkg.slug,
        coverImageUrl: pkg.coverImageUrl,
        travelDate,
        returnDate: new Date(travelDate.getTime() + pkg.durationDays * 24 * 60 * 60 * 1000),
        travelers: { adults, children, infants: 0 },
        selectedAddons: [],
        contactDetails: contactData,
        priceBreakdown: breakdown,
        status: 'pending',
        paymentStatus: 'unpaid',
      });
      setStep('confirmed');
    } catch { alert('Booking failed. Please try again.'); }
    finally { setSubmitting(false); }
  };

  if (step === 'confirmed') return (
    <div className="max-w-lg mx-auto px-4 py-20 text-center">
      <div className="h-20 w-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
        <Check className="h-10 w-10 text-green-600" />
      </div>
      <h1 className="text-3xl font-serif font-bold text-base-content mb-4">Booking Confirmed!</h1>
      <p className="text-muted-content mb-3">Your request for <strong>{pkg.title}</strong> has been received. Our team will confirm your booking within 24 hours.</p>
      <p className="text-muted-content mb-8">A confirmation email will be sent to <strong>{contactData?.email}</strong>.</p>
      <Link href="/dashboard" className="btn-primary">View My Bookings</Link>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-serif font-bold text-base-content mb-2">Complete Your Booking</h1>
      <p className="text-muted-content mb-8">{pkg.title}</p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {step === 'contact' && (
            <form onSubmit={handleSubmit(onContactSubmit)} className="bg-surface rounded-2xl border border-default p-6 space-y-4">
              <h2 className="font-semibold text-base-content text-lg mb-5">Contact Information</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-base-content mb-1.5">First Name</label>
                  <input {...register('firstName')} className="input" />
                  {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-base-content mb-1.5">Last Name</label>
                  <input {...register('lastName')} className="input" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-base-content mb-1.5">Email</label>
                <input {...register('email')} type="email" className="input" />
                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-base-content mb-1.5">Phone</label>
                  <input {...register('phone')} className="input" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-base-content mb-1.5">Country</label>
                  <input {...register('country')} className="input" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-base-content mb-1.5">Special Requests (optional)</label>
                <textarea {...register('specialRequests')} rows={3} className="input resize-none" placeholder="Dietary requirements, accessibility needs..." />
              </div>
              <Button type="submit" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />} className="w-full justify-center">
                Continue to Review
              </Button>
            </form>
          )}

          {step === 'review' && contactData && (
            <div className="bg-surface rounded-2xl border border-default p-6 space-y-6">
              <h2 className="font-semibold text-base-content text-lg">Review & Confirm</h2>
              <div>
                <h3 className="text-sm font-medium text-muted-content mb-3">Contact Details</h3>
                <p className="text-base-content">{contactData.firstName} {contactData.lastName}</p>
                <p className="text-muted-content text-sm">{contactData.email} · {contactData.phone} · {contactData.country}</p>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep('contact')}>Edit Details</Button>
                <Button loading={submitting} onClick={handleConfirm} className="flex-1 justify-center">
                  Confirm Booking
                </Button>
              </div>
              <p className="text-xs text-muted-content text-center">By confirming, you agree to our booking terms. Free cancellation up to 30 days before travel.</p>
            </div>
          )}
        </div>

        {/* Price summary */}
        <div className="bg-surface rounded-2xl border border-default p-5 h-fit">
          <h3 className="font-semibold text-base-content mb-4">Price Summary</h3>
          <p className="font-semibold text-base-content text-sm mb-4">{pkg.title}</p>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-content">{adults} adults × {formatCurrency(breakdown.basePricePerPerson)}</span><span>{formatCurrency(breakdown.adultSubtotal)}</span></div>
            {children > 0 && <div className="flex justify-between"><span className="text-muted-content">{children} children (50%)</span><span>{formatCurrency(breakdown.childSubtotal)}</span></div>}
            <div className="flex justify-between text-xs text-muted-content"><span>VAT (15%)</span><span>{formatCurrency(breakdown.taxes)}</span></div>
            <div className="flex justify-between font-semibold text-base border-t border-default pt-3 mt-3">
              <span>Total</span>
              <span className="text-forest-600 dark:text-forest-400">{formatCurrency(breakdown.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center"><div className="h-8 w-8 rounded-full border-2 border-forest-700 border-t-transparent animate-spin" /></div>}>
      <BookingContent />
    </Suspense>
  );
}
