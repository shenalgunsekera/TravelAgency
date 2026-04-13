'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Plus, Trash2, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PackageGalleryManager } from '@/components/ui/PackageGalleryManager';
import { getPackageById, updatePackage } from '@/lib/firebase/firestore';
import type { TravelPackage } from '@serendib/shared';

const CATEGORIES = ['cultural','adventure','wildlife','beach','heritage','honeymoon','family','luxury'] as const;

const editSchema = z.object({
  title:         z.string().min(5),
  tagline:       z.string().min(10),
  description:   z.string().min(50),
  durationDays:  z.coerce.number().min(1),
  durationNights:z.coerce.number().min(0),
  minGroupSize:  z.coerce.number().min(1),
  maxGroupSize:  z.coerce.number().min(1),
  basePrice:     z.coerce.number().min(1),
  difficulty:    z.enum(['easy','moderate','challenging']),
  featured:      z.boolean(),
  active:        z.boolean(),
  destinations:  z.string().min(1),
  includes:      z.string(),
  excludes:      z.string(),
  highlights:    z.string(),
  categories:    z.array(z.string()).min(1),
  pricingTiers:  z.array(z.object({
    minPax:         z.coerce.number(),
    maxPax:         z.coerce.number(),
    pricePerPerson: z.coerce.number(),
  })).min(1),
});

type EditForm = z.infer<typeof editSchema>;

const label = 'block text-sm font-medium text-sand-800 mb-1.5';
const inp   = 'w-full rounded-xl border border-sand-200 bg-sand-50 px-4 py-2.5 text-sm text-sand-900 placeholder:text-sand-400 focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent transition-all';

export default function EditPackagePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [pkg, setPkg]       = useState<TravelPackage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]   = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [coverImageUrl, setCoverImageUrl] = useState('');

  const { register, handleSubmit, control, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm<EditForm>({
    resolver: zodResolver(editSchema),
  });

  const { fields, append, remove } = useFieldArray({ control, name: 'pricingTiers' });
  const selectedCategories = watch('categories') || [];

  function toggleCategory(cat: string) {
    const current = selectedCategories;
    setValue('categories', current.includes(cat) ? current.filter(c => c !== cat) : [...current, cat], { shouldValidate: true });
  }

  useEffect(() => {
    async function load() {
      try {
        const p = await getPackageById(params.id);
        if (p) {
          setPkg(p);
          setGalleryImages(p.galleryImages ?? []);
          setCoverImageUrl(p.coverImageUrl ?? '');
          reset({
            title: p.title,
            tagline: p.tagline,
            description: p.description,
            durationDays: p.durationDays,
            durationNights: p.durationNights,
            minGroupSize: p.minGroupSize,
            maxGroupSize: p.maxGroupSize,
            basePrice: p.basePrice,
            difficulty: p.difficulty,
            featured: p.featured,
            active: p.active,
            destinations: p.destinations.join(', '),
            includes: p.includes.join('\n'),
            excludes: p.excludes.join('\n'),
            highlights: p.highlights.join('\n'),
            categories: Array.isArray(p.category) ? p.category as unknown as string[] : [p.category as unknown as string],
            pricingTiers: p.pricingTiers,
          });
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id, reset]);

  const onSubmit = async (data: EditForm) => {
    setError('');
    try {
      const lowestTierPrice = Math.min(...data.pricingTiers.map(t => t.pricePerPerson).filter(p => p > 0));
      await updatePackage(params.id, {
        title: data.title,
        tagline: data.tagline,
        description: data.description,
        coverImageUrl: coverImageUrl || data.coverImageUrl,
        galleryImages,
        basePrice: lowestTierPrice || data.basePrice,
        durationDays: data.durationDays,
        durationNights: data.durationNights,
        minGroupSize: data.minGroupSize,
        maxGroupSize: data.maxGroupSize,
        basePrice: data.basePrice,
        difficulty: data.difficulty,
        featured: data.featured,
        active: data.active,
        destinations: data.destinations.split(',').map(d => d.trim()),
        includes: data.includes.split('\n').filter(Boolean),
        excludes: data.excludes.split('\n').filter(Boolean),
        highlights: data.highlights.split('\n').filter(Boolean),
        category: data.categories as unknown as TravelPackage['category'],
        pricingTiers: data.pricingTiers,
      });
      router.push('/admin/packages');
    } catch {
      setError('Failed to update package. Please try again.');
    }
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center min-h-[60vh]">
      <Loader2 className="h-8 w-8 text-sand-300 animate-spin" />
    </div>
  );

  if (!pkg) return (
    <div className="p-8 text-center">
      <p className="text-sand-500 mb-4">Package not found</p>
      <Link href="/admin/packages" className="btn-primary inline-flex">Back to Packages</Link>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-3xl">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/packages" className="h-9 w-9 flex items-center justify-center rounded-xl border border-sand-200 hover:bg-sand-100 transition-all">
          <ArrowLeft className="h-4 w-4 text-sand-500" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-sand-900">Edit Package</h1>
          <p className="text-sm text-sand-400 truncate max-w-sm">{pkg.title}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">{error}</div>}

        {/* Basic Info */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6 space-y-4">
          <h2 className="font-bold text-sand-900">Basic Information</h2>
          <div>
            <label className={label}>Title *</label>
            <input {...register('title')} className={inp} />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
          </div>
          <div>
            <label className={label}>Tagline *</label>
            <input {...register('tagline')} className={inp} />
          </div>
          <div>
            <label className={label}>Description *</label>
            <textarea {...register('description')} rows={4} className={`${inp} resize-none`} />
            {errors.description && <p className="mt-1 text-xs text-red-600">{errors.description.message}</p>}
          </div>
          <div>
            <label className={label}>Images & Gallery</label>
            <PackageGalleryManager
              images={galleryImages}
              coverUrl={coverImageUrl}
              onChange={(imgs, cover) => { setGalleryImages(imgs); setCoverImageUrl(cover); }}
            />
            {!coverImageUrl && <p className="mt-1 text-xs text-red-600">At least one image required</p>}
          </div>
          <div>
            <label className={label}>Destinations (comma-separated)</label>
            <input {...register('destinations')} className={inp} />
          </div>
          <div>
            <label className={label}>Categories *</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold border capitalize transition-all ${
                    selectedCategories.includes(cat)
                      ? 'bg-forest-600 text-white border-forest-600'
                      : 'bg-white text-sand-600 border-sand-200 hover:border-forest-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {errors.categories && <p className="mt-1 text-xs text-red-600">{errors.categories.message}</p>}
          </div>
        </div>

        {/* Package Details */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6 space-y-4">
          <h2 className="font-bold text-sand-900">Package Details</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={label}>Duration (days)</label>
              <input {...register('durationDays')} type="number" className={inp} />
            </div>
            <div>
              <label className={label}>Nights</label>
              <input {...register('durationNights')} type="number" className={inp} />
            </div>
            <div>
              <label className={label}>Min Group</label>
              <input {...register('minGroupSize')} type="number" className={inp} />
            </div>
            <div>
              <label className={label}>Max Group</label>
              <input {...register('maxGroupSize')} type="number" className={inp} />
            </div>
            <div>
              <label className={label}>Base Price (USD)</label>
              <input {...register('basePrice')} type="number" className={inp} />
            </div>
            <div>
              <label className={label}>Difficulty</label>
              <select {...register('difficulty')} className={inp}>
                <option value="easy">Easy</option>
                <option value="moderate">Moderate</option>
                <option value="challenging">Challenging</option>
              </select>
            </div>
          </div>
          <div className="flex gap-6 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register('featured')} type="checkbox" className="h-4 w-4 rounded accent-forest-600" />
              <span className="text-sm text-sand-700 font-medium">Featured</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input {...register('active')} type="checkbox" className="h-4 w-4 rounded accent-forest-600" />
              <span className="text-sm text-sand-700 font-medium">Active</span>
            </label>
          </div>
        </div>

        {/* Pricing Tiers */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-sand-900">Pricing Tiers</h2>
            <button
              type="button"
              onClick={() => append({ minPax: 1, maxPax: 10, pricePerPerson: 0 })}
              className="flex items-center gap-1.5 text-sm text-forest-600 font-semibold hover:text-forest-700"
            >
              <Plus className="h-3.5 w-3.5" /> Add tier
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2 text-xs font-semibold text-sand-400 px-1">
            <span>Min pax</span><span>Max pax</span><span>Price / person (USD)</span>
          </div>
          {fields.map((field, i) => (
            <div key={field.id} className="flex gap-2 items-center">
              <input {...register(`pricingTiers.${i}.minPax`)} type="number" className={`${inp} flex-1`} />
              <input {...register(`pricingTiers.${i}.maxPax`)} type="number" className={`${inp} flex-1`} />
              <input {...register(`pricingTiers.${i}.pricePerPerson`)} type="number" className={`${inp} flex-1`} />
              {fields.length > 1 && (
                <button type="button" onClick={() => remove(i)} className="h-10 w-10 flex items-center justify-center rounded-xl hover:bg-red-50 text-sand-300 hover:text-red-500 transition-all shrink-0">
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Content */}
        <div className="bg-white rounded-2xl border border-sand-200 p-6 space-y-4">
          <h2 className="font-bold text-sand-900">Content</h2>
          <div>
            <label className={label}>Highlights (one per line)</label>
            <textarea {...register('highlights')} rows={4} className={`${inp} resize-none`} />
          </div>
          <div>
            <label className={label}>Included (one per line)</label>
            <textarea {...register('includes')} rows={4} className={`${inp} resize-none`} />
          </div>
          <div>
            <label className={label}>Excluded (one per line)</label>
            <textarea {...register('excludes')} rows={3} className={`${inp} resize-none`} />
          </div>
        </div>

        <div className="flex gap-4 pb-8">
          <Button type="submit" loading={isSubmitting} leftIcon={<Save className="h-4 w-4" />} size="lg">
            Save Changes
          </Button>
          <Link href="/admin/packages" className="btn-outline">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
