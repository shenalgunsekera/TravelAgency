'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Phone, MapPin, Clock, Send, Check } from 'lucide-react';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/ui/ScrollReveal';
import { Button } from '@/components/ui/Button';
import { createLead } from '@/lib/firebase/firestore';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().optional(),
  subject: z.string().min(5, 'Subject is required'),
  message: z.string().min(20, 'Message must be at least 20 characters'),
  packageInterest: z.string().optional(),
});

type ContactForm = z.infer<typeof contactSchema>;

const CONTACT_INFO = [
  { icon: Mail,  label: 'Email Us',     value: 'hello@serendibtravel.com', sub: 'We reply within 24 hours' },
  { icon: Phone, label: 'Call Us',      value: '+94 11 200 0000',          sub: 'Mon–Sat, 9am–6pm IST' },
  { icon: MapPin,label: 'Visit Us',     value: '42 Galle Road, Colombo 3', sub: 'Sri Lanka' },
  { icon: Clock, label: 'Office Hours', value: 'Mon–Sat: 9am–6pm',        sub: 'Emergency: 24/7' },
];

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
  });

  const onSubmit = async (data: ContactForm) => {
    await createLead({
      name: data.name,
      email: data.email,
      phone: data.phone,
      subject: data.subject,
      message: data.message,
      packageInterest: data.packageInterest,
      source: 'contact_form',
      status: 'new',
    });
    setSent(true);
    reset();
  };

  return (
    <div className="bg-sand-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-ink-950 to-forest-600 py-20 px-4 text-center">
        <ScrollReveal>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">Get in Touch</h1>
          <p className="text-white/70 text-lg max-w-xl mx-auto">
            Ready to plan your Sri Lanka adventure? Our travel experts are here to help you craft the perfect journey.
          </p>
        </ScrollReveal>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Left — contact info */}
          <div className="lg:col-span-2">
            <ScrollReveal>
              <h2 className="text-2xl font-bold text-sand-900 mb-2">Contact Information</h2>
              <p className="text-sand-500 text-sm mb-8 leading-relaxed">
                Our team of Sri Lanka travel experts is ready to help you plan an unforgettable journey.
              </p>
            </ScrollReveal>
            <StaggerContainer className="space-y-5" staggerDelay={0.1}>
              {CONTACT_INFO.map(({ icon: Icon, label, value, sub }) => (
                <StaggerItem key={label}>
                  <div className="flex items-start gap-4">
                    <div className="h-11 w-11 rounded-xl bg-forest-50 flex items-center justify-center shrink-0">
                      <Icon className="h-5 w-5 text-forest-600" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-sand-400 mb-0.5">{label}</p>
                      <p className="font-medium text-sand-800 text-sm">{value}</p>
                      <p className="text-xs text-sand-400 mt-0.5">{sub}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>

            {/* WhatsApp CTA */}
            <ScrollReveal delay={0.4} className="mt-8">
              <a
                href="https://wa.me/94112000000"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-2xl bg-green-50 border border-green-200 hover:bg-green-100 transition-all duration-200"
              >
                <div className="h-10 w-10 rounded-xl bg-green-500 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 24 24" className="h-5 w-5 fill-white">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                    <path d="M11.893 0C5.347 0 0 5.323 0 11.838c0 2.087.546 4.043 1.5 5.749L.057 24l6.587-1.725C8.2 23.26 9.998 23.677 11.893 23.677 18.44 23.677 23.786 18.354 23.786 11.838 23.786 5.323 18.44 0 11.893 0zm0 21.621c-1.801 0-3.519-.484-5.01-1.33l-.359-.213-3.729.977.998-3.636-.235-.374A9.578 9.578 0 012.357 11.838c0-5.298 4.329-9.606 9.536-9.606 5.208 0 9.537 4.308 9.537 9.606 0 5.299-4.329 9.607-9.537 9.607z"/>
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-green-800">Chat on WhatsApp</p>
                  <p className="text-xs text-green-700/70">Get instant replies</p>
                </div>
              </a>
            </ScrollReveal>
          </div>

          {/* Right — form */}
          <ScrollReveal direction="right" className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-sand-200 p-8 shadow-sm">
              {sent ? (
                <div className="text-center py-8">
                  <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-5">
                    <Check className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-bold text-sand-900 mb-2">Message Sent!</h3>
                  <p className="text-sand-500 mb-6">Thank you for reaching out. Our team will get back to you within 24 hours.</p>
                  <button onClick={() => setSent(false)} className="btn-outline">Send Another Message</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <h3 className="text-xl font-bold text-sand-900 mb-6">Send Us a Message</h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-sand-800 mb-1.5">Full Name *</label>
                      <input {...register('name')} placeholder="Jane Smith" className="input" />
                      {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sand-800 mb-1.5">Email Address *</label>
                      <input {...register('email')} type="email" placeholder="you@example.com" className="input" />
                      {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-sand-800 mb-1.5">Phone (optional)</label>
                      <input {...register('phone')} placeholder="+1 555 000 0000" className="input" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-sand-800 mb-1.5">Package Interest</label>
                      <select {...register('packageInterest')} className="input">
                        <option value="">Select a package...</option>
                        <option value="cultural">Cultural Tours</option>
                        <option value="adventure">Adventure</option>
                        <option value="wildlife">Wildlife Safari</option>
                        <option value="beach">Beach Holiday</option>
                        <option value="honeymoon">Honeymoon</option>
                        <option value="custom">Custom Itinerary</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-sand-800 mb-1.5">Subject *</label>
                    <input {...register('subject')} placeholder="What can we help you with?" className="input" />
                    {errors.subject && <p className="mt-1 text-xs text-red-600">{errors.subject.message}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-sand-800 mb-1.5">Message *</label>
                    <textarea
                      {...register('message')}
                      rows={5}
                      placeholder="Tell us about your ideal Sri Lanka experience — travel dates, group size, interests..."
                      className="input resize-none"
                    />
                    {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>}
                  </div>

                  <Button type="submit" loading={isSubmitting} size="lg" rightIcon={<Send className="h-4 w-4" />} className="w-full justify-center">
                    Send Message
                  </Button>
                </form>
              )}
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}
