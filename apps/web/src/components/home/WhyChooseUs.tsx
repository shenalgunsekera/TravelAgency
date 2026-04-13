'use client';
import { Shield, Compass, HeartHandshake, Clock, Users, Star } from 'lucide-react';
import { useSiteContent } from '@/contexts/SiteContentContext';

const ICONS = [Compass, Shield, HeartHandshake, Clock, Users, Star];

export function WhyChooseUs() {
  const { whyChooseUs: c } = useSiteContent();

  return (
    <section className="section-pad bg-page">
      <div className="container-wide">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* Left — text */}
          <div>
            <div className="eyebrow mb-4">
              <span className="eyebrow-dot" />
              {c.eyebrow}
            </div>
            <h2 className="font-serif font-semibold text-base-content leading-tight mb-6" style={{ fontSize: 'clamp(2rem, 4vw, 3rem)' }}>
              {c.headline}
              <br />
              <span className="text-gradient">{c.headlineAccent}</span>
            </h2>
            <p className="text-muted-content text-lg leading-relaxed mb-6">{c.body1}</p>
            <p className="text-muted-content leading-relaxed">{c.body2}</p>

            <div className="flex gap-8 mt-10">
              <div>
                <p className="font-serif font-semibold text-forest-600 dark:text-forest-400 text-3xl">{c.statTravelers}<span className="text-gold-500">+</span></p>
                <p className="text-sm text-muted-content mt-0.5">Happy travelers</p>
              </div>
              <div className="w-px bg-border-default self-stretch" />
              <div>
                <p className="font-serif font-semibold text-forest-600 dark:text-forest-400 text-3xl">{c.statSatisfaction}<span className="text-gold-500">%</span></p>
                <p className="text-sm text-muted-content mt-0.5">Satisfaction rate</p>
              </div>
              <div className="w-px bg-border-default self-stretch" />
              <div>
                <p className="font-serif font-semibold text-forest-600 dark:text-forest-400 text-3xl">{c.statYears}<span className="text-gold-500">+</span></p>
                <p className="text-sm text-muted-content mt-0.5">Years experience</p>
              </div>
            </div>
          </div>

          {/* Right — features grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {c.features.map(({ title, description }, i) => {
              const Icon = ICONS[i % ICONS.length];
              return (
                <div
                  key={title}
                  className="group p-5 rounded-2xl bg-surface border border-default hover:border-forest-300 dark:hover:border-forest-700 hover:shadow-card transition-all duration-300 animate-fade-up fill-mode-both"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="h-10 w-10 rounded-xl bg-forest-50 dark:bg-forest-950/30 flex items-center justify-center mb-4 group-hover:bg-forest-600 transition-all duration-300 shrink-0">
                    <Icon className="h-5 w-5 text-forest-600 dark:text-forest-400 group-hover:text-white transition-colors" />
                  </div>
                  <h3 className="font-semibold text-base-content mb-1.5">{title}</h3>
                  <p className="text-sm text-muted-content leading-relaxed">{description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
