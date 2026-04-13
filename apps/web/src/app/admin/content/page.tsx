'use client';
import { useState, useEffect, useRef } from 'react';
import { Save, Plus, Trash2, RefreshCw, ChevronDown, ChevronUp, Upload, Loader2, X } from 'lucide-react';
import { getSiteContent, saveSiteContent, DEFAULT_CONTENT } from '@/lib/firebase/site-content';
import type { SiteContent, HeroSlide, StatItem, WhyFeature, TestimonialItem } from '@/lib/firebase/site-content';
import { cn } from '@/lib/utils/cn';
import Image from 'next/image';
import { uploadToCloudinary } from '@/components/ui/CloudinaryUploader';

type Section = keyof SiteContent;

const SECTIONS: { key: Section; label: string; icon: string }[] = [
  { key: 'hero',             label: 'Hero Banner',        icon: '🖼️' },
  { key: 'stats',            label: 'Stats Bar',          icon: '📊' },
  { key: 'featuredPackages', label: 'Featured Packages',  icon: '✨' },
  { key: 'destinations',     label: 'Destinations',       icon: '📍' },
  { key: 'whyChooseUs',      label: 'Why Choose Us',      icon: '⭐' },
  { key: 'testimonials',     label: 'Testimonials',       icon: '💬' },
  { key: 'cta',              label: 'CTA Banner',         icon: '🚀' },
];

// ─── Small UI helpers ─────────────────────────────────────────────────────────

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-bold text-sand-500 uppercase tracking-wider mb-1.5">{label}</label>
      {children}
    </div>
  );
}

function Input({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <input
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn('w-full px-3 py-2 rounded-xl border border-sand-200 bg-white text-sand-900 text-sm focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent', className)}
    />
  );
}

function Textarea({ value, onChange, placeholder, rows = 3 }: { value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <textarea
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-white text-sand-900 text-sm focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent resize-none"
    />
  );
}

function NumberInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <input
      type="number"
      value={value}
      onChange={e => onChange(Number(e.target.value))}
      className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-white text-sand-900 text-sm focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent"
    />
  );
}

function ImageField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      const url = await uploadToCloudinary(file);
      onChange(url);
    } catch {
      alert('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label className="block text-xs font-bold text-sand-500 uppercase tracking-wider mb-1.5">{label}</label>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder="https://... or upload →"
          className="flex-1 px-3 py-2 rounded-xl border border-sand-200 bg-white text-sand-900 text-sm focus:outline-none focus:ring-2 focus:ring-forest-400 focus:border-transparent"
        />
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])} />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="h-9 px-3 rounded-xl border border-sand-200 bg-sand-50 hover:bg-forest-50 hover:border-forest-400 text-sand-500 hover:text-forest-600 transition-all flex items-center gap-1.5 shrink-0 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Upload className="h-3.5 w-3.5" />}
          <span className="text-xs font-semibold">{uploading ? 'Uploading…' : 'Upload'}</span>
        </button>
      </div>
      {value && (
        <div className="relative mt-2 rounded-xl overflow-hidden bg-sand-100 group" style={{ height: '90px' }}>
          <Image src={value} alt="preview" fill className="object-cover" sizes="400px" unoptimized />
          <button
            type="button"
            onClick={() => onChange('')}
            className="absolute top-1.5 right-1.5 h-6 w-6 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}

function CollapsibleCard({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-sand-200 rounded-2xl overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-3.5 bg-sand-50 hover:bg-sand-100 transition-colors text-left"
      >
        <span className="font-semibold text-sand-800 text-sm">{title}</span>
        {open ? <ChevronUp className="h-4 w-4 text-sand-400" /> : <ChevronDown className="h-4 w-4 text-sand-400" />}
      </button>
      {open && <div className="p-5 space-y-4 bg-white">{children}</div>}
    </div>
  );
}

// ─── Section editors ──────────────────────────────────────────────────────────

function HeroEditor({ data, onChange }: { data: SiteContent['hero']; onChange: (d: SiteContent['hero']) => void }) {
  const updateSlide = (i: number, field: keyof HeroSlide, value: string) => {
    const slides = [...data.slides];
    slides[i] = { ...slides[i], [field]: value };
    onChange({ slides });
  };

  const addSlide = () => onChange({ slides: [...data.slides, { image: '', location: '', headline: '', accent: '', sub: '' }] });
  const removeSlide = (i: number) => onChange({ slides: data.slides.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-4">
      {data.slides.map((slide, i) => (
        <CollapsibleCard key={i} title={`Slide ${i + 1}${slide.location ? ` — ${slide.location}` : ''}`} defaultOpen={i === 0}>
          <ImageField label="Background Image" value={slide.image} onChange={v => updateSlide(i, 'image', v)} />
          <Field label="Location Badge">
            <Input value={slide.location} onChange={v => updateSlide(i, 'location', v)} placeholder="e.g. Sigiriya, Cultural Triangle" />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Headline">
              <Input value={slide.headline} onChange={v => updateSlide(i, 'headline', v)} placeholder="Main heading line" />
            </Field>
            <Field label="Accent (gradient)">
              <Input value={slide.accent} onChange={v => updateSlide(i, 'accent', v)} placeholder="Highlighted text" />
            </Field>
          </div>
          <Field label="Subtext">
            <Textarea value={slide.sub} onChange={v => updateSlide(i, 'sub', v)} rows={2} placeholder="Short description below the headline" />
          </Field>
          {data.slides.length > 1 && (
            <button type="button" onClick={() => removeSlide(i)} className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-semibold">
              <Trash2 className="h-3.5 w-3.5" /> Remove Slide
            </button>
          )}
        </CollapsibleCard>
      ))}
      <button type="button" onClick={addSlide} className="flex items-center gap-2 text-sm text-forest-600 font-semibold hover:text-forest-700">
        <Plus className="h-4 w-4" /> Add Slide
      </button>
    </div>
  );
}

function StatsEditor({ data, onChange }: { data: SiteContent['stats']; onChange: (d: SiteContent['stats']) => void }) {
  const update = (i: number, field: keyof StatItem, value: string | number) => {
    const items = [...data.items];
    items[i] = { ...items[i], [field]: value };
    onChange({ items });
  };

  const add = () => onChange({ items: [...data.items, { value: 0, suffix: '+', label: '', description: '' }] });
  const remove = (i: number) => onChange({ items: data.items.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-4">
      {data.items.map((item, i) => (
        <CollapsibleCard key={i} title={`Stat ${i + 1}${item.label ? ` — ${item.label}` : ''}`} defaultOpen={i === 0}>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Number Value">
              <NumberInput value={item.value} onChange={v => update(i, 'value', v)} />
            </Field>
            <Field label="Suffix (+, %, etc)">
              <Input value={item.suffix} onChange={v => update(i, 'suffix', v)} placeholder="+" />
            </Field>
          </div>
          <Field label="Label">
            <Input value={item.label} onChange={v => update(i, 'label', v)} placeholder="e.g. Happy Travelers" />
          </Field>
          <Field label="Description">
            <Input value={item.description} onChange={v => update(i, 'description', v)} placeholder="e.g. From 60+ countries" />
          </Field>
          {data.items.length > 1 && (
            <button type="button" onClick={() => remove(i)} className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-semibold">
              <Trash2 className="h-3.5 w-3.5" /> Remove
            </button>
          )}
        </CollapsibleCard>
      ))}
      <button type="button" onClick={add} className="flex items-center gap-2 text-sm text-forest-600 font-semibold hover:text-forest-700">
        <Plus className="h-4 w-4" /> Add Stat
      </button>
    </div>
  );
}

function FeaturedPackagesEditor({ data, onChange }: { data: SiteContent['featuredPackages']; onChange: (d: SiteContent['featuredPackages']) => void }) {
  const set = (field: keyof SiteContent['featuredPackages'], v: string) => onChange({ ...data, [field]: v });
  return (
    <div className="space-y-4">
      <p className="text-xs text-sand-400 bg-sand-50 rounded-xl px-4 py-3">The packages shown here are controlled by the Featured toggle on each package in the Packages section.</p>
      <Field label="Eyebrow Label"><Input value={data.eyebrow} onChange={v => set('eyebrow', v)} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Headline"><Input value={data.headline} onChange={v => set('headline', v)} /></Field>
        <Field label="Accent (gradient)"><Input value={data.headlineAccent} onChange={v => set('headlineAccent', v)} /></Field>
      </div>
      <Field label="Subtext"><Textarea value={data.subtext} onChange={v => set('subtext', v)} /></Field>
    </div>
  );
}

function DestinationsEditor({ data, onChange }: { data: SiteContent['destinations']; onChange: (d: SiteContent['destinations']) => void }) {
  const set = (field: keyof SiteContent['destinations'], v: string) => onChange({ ...data, [field]: v });
  return (
    <div className="space-y-4">
      <Field label="Eyebrow Label"><Input value={data.eyebrow} onChange={v => set('eyebrow', v)} /></Field>
      <Field label="Headline"><Input value={data.headline} onChange={v => set('headline', v)} /></Field>
      <Field label="Subtext"><Textarea value={data.subtext} onChange={v => set('subtext', v)} /></Field>
    </div>
  );
}

function WhyChooseUsEditor({ data, onChange }: { data: SiteContent['whyChooseUs']; onChange: (d: SiteContent['whyChooseUs']) => void }) {
  const set = (field: keyof SiteContent['whyChooseUs'], v: string) => onChange({ ...data, [field]: v });

  const updateFeature = (i: number, field: keyof WhyFeature, value: string) => {
    const features = [...data.features];
    features[i] = { ...features[i], [field]: value };
    onChange({ ...data, features });
  };
  const addFeature = () => onChange({ ...data, features: [...data.features, { title: '', description: '' }] });
  const removeFeature = (i: number) => onChange({ ...data, features: data.features.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-4">
      <Field label="Eyebrow Label"><Input value={data.eyebrow} onChange={v => set('eyebrow', v)} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Headline"><Input value={data.headline} onChange={v => set('headline', v)} /></Field>
        <Field label="Accent (gradient)"><Input value={data.headlineAccent} onChange={v => set('headlineAccent', v)} /></Field>
      </div>
      <Field label="Body Paragraph 1"><Textarea value={data.body1} onChange={v => set('body1', v)} /></Field>
      <Field label="Body Paragraph 2"><Textarea value={data.body2} onChange={v => set('body2', v)} /></Field>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Travelers Stat"><Input value={data.statTravelers} onChange={v => set('statTravelers', v)} placeholder="2,400" /></Field>
        <Field label="Satisfaction %"><Input value={data.statSatisfaction} onChange={v => set('statSatisfaction', v)} placeholder="98" /></Field>
        <Field label="Years Exp"><Input value={data.statYears} onChange={v => set('statYears', v)} placeholder="10" /></Field>
      </div>

      <div className="border-t border-sand-100 pt-4">
        <p className="text-xs font-bold text-sand-500 uppercase tracking-wider mb-3">Feature Cards</p>
        <div className="space-y-3">
          {data.features.map((f, i) => (
            <CollapsibleCard key={i} title={f.title || `Feature ${i + 1}`}>
              <Field label="Title"><Input value={f.title} onChange={v => updateFeature(i, 'title', v)} /></Field>
              <Field label="Description"><Textarea value={f.description} onChange={v => updateFeature(i, 'description', v)} rows={2} /></Field>
              {data.features.length > 1 && (
                <button type="button" onClick={() => removeFeature(i)} className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-semibold">
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </CollapsibleCard>
          ))}
        </div>
        <button type="button" onClick={addFeature} className="mt-3 flex items-center gap-2 text-sm text-forest-600 font-semibold hover:text-forest-700">
          <Plus className="h-4 w-4" /> Add Feature Card
        </button>
      </div>
    </div>
  );
}

function TestimonialsEditor({ data, onChange }: { data: SiteContent['testimonials']; onChange: (d: SiteContent['testimonials']) => void }) {
  const setHeading = (heading: string) => onChange({ ...data, heading });

  const updateItem = (i: number, field: keyof TestimonialItem, value: string | number) => {
    const items = [...data.items];
    items[i] = { ...items[i], [field]: value };
    onChange({ ...data, items });
  };
  const addItem = () => onChange({ ...data, items: [...data.items, { id: Date.now(), name: '', country: '', avatar: '', rating: 5, tour: '', quote: '', date: '' }] });
  const removeItem = (i: number) => onChange({ ...data, items: data.items.filter((_, idx) => idx !== i) });

  return (
    <div className="space-y-4">
      <Field label="Section Heading"><Input value={data.heading} onChange={setHeading} /></Field>

      <div className="border-t border-sand-100 pt-4">
        <p className="text-xs font-bold text-sand-500 uppercase tracking-wider mb-3">Testimonials</p>
        <div className="space-y-3">
          {data.items.map((t, i) => (
            <CollapsibleCard key={i} title={t.name || `Testimonial ${i + 1}`}>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Name"><Input value={t.name} onChange={v => updateItem(i, 'name', v)} /></Field>
                <Field label="Country"><Input value={t.country} onChange={v => updateItem(i, 'country', v)} /></Field>
              </div>
              <ImageField label="Avatar Image" value={t.avatar} onChange={v => updateItem(i, 'avatar', v)} />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Tour Name"><Input value={t.tour} onChange={v => updateItem(i, 'tour', v)} /></Field>
                <Field label="Date"><Input value={t.date} onChange={v => updateItem(i, 'date', v)} placeholder="March 2026" /></Field>
              </div>
              <Field label="Rating (1-5)">
                <select
                  value={t.rating}
                  onChange={e => updateItem(i, 'rating', Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-sand-200 bg-white text-sand-900 text-sm focus:outline-none focus:ring-2 focus:ring-forest-400"
                >
                  {[5,4,3,2,1].map(r => <option key={r} value={r}>{r} stars</option>)}
                </select>
              </Field>
              <Field label="Quote"><Textarea value={t.quote} onChange={v => updateItem(i, 'quote', v)} rows={4} /></Field>
              {data.items.length > 1 && (
                <button type="button" onClick={() => removeItem(i)} className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 font-semibold">
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              )}
            </CollapsibleCard>
          ))}
        </div>
        <button type="button" onClick={addItem} className="mt-3 flex items-center gap-2 text-sm text-forest-600 font-semibold hover:text-forest-700">
          <Plus className="h-4 w-4" /> Add Testimonial
        </button>
      </div>
    </div>
  );
}

function CTAEditor({ data, onChange }: { data: SiteContent['cta']; onChange: (d: SiteContent['cta']) => void }) {
  const set = (field: keyof SiteContent['cta'], v: string) => onChange({ ...data, [field]: v });
  return (
    <div className="space-y-4">
      <Field label="Eyebrow Label"><Input value={data.eyebrow} onChange={v => set('eyebrow', v)} /></Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Headline"><Input value={data.headline} onChange={v => set('headline', v)} /></Field>
        <Field label="Accent (gradient)"><Input value={data.headlineAccent} onChange={v => set('headlineAccent', v)} /></Field>
      </div>
      <Field label="Subtext"><Textarea value={data.subtext} onChange={v => set('subtext', v)} /></Field>
      <ImageField label="Background Image" value={data.bgImage} onChange={v => set('bgImage', v)} />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Primary Button Text"><Input value={data.primaryBtnText} onChange={v => set('primaryBtnText', v)} /></Field>
        <Field label="Secondary Button Text"><Input value={data.secondaryBtnText} onChange={v => set('secondaryBtnText', v)} /></Field>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────

export default function AdminContentPage() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_CONTENT);
  const [active, setActive] = useState<Section>('hero');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSiteContent().then(c => { setContent(c); setLoading(false); });
  }, []);

  const updateSection = <K extends Section>(key: K, value: SiteContent[K]) => {
    setContent(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  async function handleSave() {
    setSaving(true);
    try {
      await saveSiteContent(active, content[active]);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      alert('Failed to save. Please try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    if (!confirm('Reset this section to default content? This will overwrite your saved changes.')) return;
    setContent(prev => ({ ...prev, [active]: DEFAULT_CONTENT[active] }));
    setSaved(false);
  }

  const renderEditor = () => {
    if (loading) return (
      <div className="space-y-3">
        {[1,2,3,4].map(i => <div key={i} className="h-16 bg-sand-100 rounded-xl animate-pulse" />)}
      </div>
    );

    switch (active) {
      case 'hero':            return <HeroEditor data={content.hero} onChange={v => updateSection('hero', v)} />;
      case 'stats':           return <StatsEditor data={content.stats} onChange={v => updateSection('stats', v)} />;
      case 'featuredPackages':return <FeaturedPackagesEditor data={content.featuredPackages} onChange={v => updateSection('featuredPackages', v)} />;
      case 'destinations':    return <DestinationsEditor data={content.destinations} onChange={v => updateSection('destinations', v)} />;
      case 'whyChooseUs':     return <WhyChooseUsEditor data={content.whyChooseUs} onChange={v => updateSection('whyChooseUs', v)} />;
      case 'testimonials':    return <TestimonialsEditor data={content.testimonials} onChange={v => updateSection('testimonials', v)} />;
      case 'cta':             return <CTAEditor data={content.cta} onChange={v => updateSection('cta', v)} />;
    }
  };

  const activeSection = SECTIONS.find(s => s.key === active);

  return (
    <div className="p-6 lg:p-8 max-w-[1400px]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-sand-900">Homepage Content</h1>
          <p className="text-sand-500 text-sm mt-0.5">Edit every section of the homepage — changes go live instantly</p>
        </div>
        <div className="flex items-center gap-2">
          <a href="/" target="_blank" rel="noreferrer" className="h-9 px-4 rounded-xl bg-white border border-sand-200 text-sand-600 text-sm font-semibold hover:border-sand-300 transition-all">
            Preview Site ↗
          </a>
          <button
            type="button"
            onClick={handleReset}
            className="h-9 w-9 flex items-center justify-center rounded-xl bg-white border border-sand-200 text-sand-500 hover:text-sand-900 transition-all"
            title="Reset to default"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={cn(
              'h-9 px-4 rounded-xl text-sm font-bold flex items-center gap-2 transition-all',
              saved
                ? 'bg-green-500 text-white'
                : 'bg-forest-600 hover:bg-forest-700 text-white',
              saving && 'opacity-60 cursor-not-allowed'
            )}
          >
            <Save className="h-4 w-4" />
            {saving ? 'Saving…' : saved ? 'Saved!' : 'Save Section'}
          </button>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Section tabs */}
        <div className="w-52 shrink-0 space-y-1">
          {SECTIONS.map(({ key, label, icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => { setActive(key); setSaved(false); }}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-left transition-all',
                active === key
                  ? 'bg-forest-600 text-white shadow-sm'
                  : 'text-sand-600 hover:bg-white hover:text-sand-900'
              )}
            >
              <span className="text-base leading-none">{icon}</span>
              {label}
            </button>
          ))}
        </div>

        {/* Editor panel */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-2xl border border-sand-200 shadow-soft">
            <div className="px-6 py-4 border-b border-sand-100 flex items-center gap-3">
              <span className="text-xl">{activeSection?.icon}</span>
              <div>
                <h2 className="font-bold text-sand-900">{activeSection?.label}</h2>
                <p className="text-xs text-sand-400">Edit content below, then click Save Section</p>
              </div>
            </div>
            <div className="p-6 space-y-4">
              {renderEditor()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
