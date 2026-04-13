import Image from 'next/image';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/ui/ScrollReveal';
import { Award, Heart, Globe, Users } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
  description: 'Learn about Serendib Travel and our passion for crafting unforgettable Sri Lanka journeys.',
};

const TEAM = [
  { name: 'Shenal Arosh De Silva Gunasekera', role: 'Founder & Lead Guide', bio: 'Born and raised in Kandy, Nishan has spent 15 years sharing Sri Lanka\'s wonders with the world.', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80' },
  { name: 'Rivi Seth', role: 'Founder & Lead Guide', bio: 'A naturalist with deep expertise in Sri Lanka\'s national parks and endemic species.', image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&q=80' },
];

const VALUES = [
  { icon: Heart, title: 'Authentic Experiences', desc: 'We connect you with the real Sri Lanka — not a packaged version of it.' },
  { icon: Globe, title: 'Sustainable Travel', desc: 'Every tour contributes to local communities and conservation efforts.' },
  { icon: Users, title: 'Personal Touch', desc: 'Small groups and dedicated guides ensure you are never just a number.' },
  { icon: Award, title: 'Excellence Always', desc: 'Our 4.9-star rating reflects our relentless commitment to exceeding expectations.' },
];

export default function AboutPage() {
  return (
    <div className="bg-page">
      {/* Hero */}
      <div className="relative h-80 overflow-hidden">
        <Image src="https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1920&q=80" alt="Sri Lanka" fill className="object-cover" sizes="100vw" />
        <div className="absolute inset-0 bg-forest-950/70" />
        <div className="absolute inset-0 flex items-center justify-center text-center">
          <ScrollReveal>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Our Story</h1>
            <p className="text-white/80 text-lg max-w-xl">Crafting unforgettable Sri Lanka journeys since 2015</p>
          </ScrollReveal>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        {/* Mission */}
        <ScrollReveal className="max-w-3xl mx-auto text-center mb-20">
          <span className="tag mb-4 inline-flex">Our Mission</span>
          <h2 className="font-serif font-semibold text-base-content text-display-md mb-6">We Don&apos;t Sell Tours.<br /><span className="text-gradient">We Craft Memories.</span></h2>
          <p className="text-muted-content text-lg leading-relaxed">
            Founded by a group of passionate Sri Lankan travel professionals who grew tired of watching travelers experience their beautiful island through the window of a coach bus, Serendib Travel was born to offer something better — intimate, authentic, and deeply personal journeys through every corner of this extraordinary island.
          </p>
        </ScrollReveal>

        {/* Values */}
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-20" staggerDelay={0.1}>
          {VALUES.map(({ icon: Icon, title, desc }) => (
            <StaggerItem key={title}>
              <div className="bg-surface rounded-2xl border border-default p-6 text-center">
                <div className="h-12 w-12 rounded-2xl bg-forest-50 dark:bg-forest-950/30 flex items-center justify-center mx-auto mb-4">
                  <Icon className="h-6 w-6 text-forest-600 dark:text-forest-400" />
                </div>
                <h3 className="font-semibold text-base-content mb-2">{title}</h3>
                <p className="text-sm text-muted-content leading-relaxed">{desc}</p>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>

        {/* Team */}
        <ScrollReveal className="text-center mb-12">
          <h2 className="font-serif font-semibold text-base-content text-display-md">Meet the Team</h2>
          <p className="text-muted-content text-lg leading-relaxed max-w-xl mx-auto mt-3">The passionate people behind every journey</p>
        </ScrollReveal>
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto" staggerDelay={0.15}>
          {TEAM.map(({ name, role, bio, image }) => (
            <StaggerItem key={name}>
              <div className="bg-surface rounded-2xl border border-default overflow-hidden">
                <div className="relative h-56">
                  <Image src={image} alt={name} fill className="object-cover" sizes="400px" />
                </div>
                <div className="p-5">
                  <h3 className="font-serif font-bold text-lg text-base-content">{name}</h3>
                  <p className="text-forest-600 dark:text-forest-400 text-sm font-medium mb-3">{role}</p>
                  <p className="text-sm text-muted-content leading-relaxed">{bio}</p>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </div>
  );
}
