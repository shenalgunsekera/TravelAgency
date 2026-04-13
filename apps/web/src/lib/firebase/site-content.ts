import { doc, getDoc, setDoc, onSnapshot, type Unsubscribe } from 'firebase/firestore';
import { db } from './config';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface HeroSlide {
  image: string;
  location: string;
  headline: string;
  accent: string;
  sub: string;
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
  description: string;
}

export interface WhyFeature {
  title: string;
  description: string;
}

export interface TestimonialItem {
  id: number;
  name: string;
  country: string;
  avatar: string;
  rating: number;
  tour: string;
  quote: string;
  date: string;
}

export interface SiteContent {
  hero: {
    slides: HeroSlide[];
  };
  stats: {
    items: StatItem[];
  };
  whyChooseUs: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    body1: string;
    body2: string;
    statTravelers: string;
    statSatisfaction: string;
    statYears: string;
    features: WhyFeature[];
  };
  cta: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    subtext: string;
    bgImage: string;
    primaryBtnText: string;
    secondaryBtnText: string;
  };
  testimonials: {
    heading: string;
    items: TestimonialItem[];
  };
  destinations: {
    eyebrow: string;
    headline: string;
    subtext: string;
  };
  featuredPackages: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    subtext: string;
  };
}

// ─── Defaults (fallback when Firestore has no data yet) ───────────────────────

export const DEFAULT_CONTENT: SiteContent = {
  hero: {
    slides: [
      {
        image: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1920&q=90',
        location: 'Sigiriya, Cultural Triangle',
        headline: 'Where Ancient Kingdoms',
        accent: 'Meet the Sky',
        sub: 'Climb the legendary Lion Rock and unlock 1,500 years of history in a single breathtaking view.',
      },
      {
        image: 'https://images.unsplash.com/photo-1586810724476-c294fb7ac01b?w=1920&q=90',
        location: 'Ella, Hill Country',
        headline: 'Misty Mountains &',
        accent: 'Emerald Tea Valleys',
        sub: "Ride the world's most scenic train through cloud-kissed peaks and rolling tea gardens.",
      },
      {
        image: 'https://images.unsplash.com/photo-1566552881560-0be862a7c445?w=1920&q=90',
        location: 'Kandy, Central Province',
        headline: 'Sacred Temples &',
        accent: 'Highland Culture',
        sub: 'Discover the ancient Kandyan kingdom, home to the sacred Temple of the Tooth Relic.',
      },
    ],
  },
  stats: {
    items: [
      { value: 2400, suffix: '+', label: 'Happy Travelers', description: 'From 60+ countries' },
      { value: 98,   suffix: '%', label: 'Satisfaction Rate', description: 'Based on verified reviews' },
      { value: 24,   suffix: '+', label: 'Curated Packages', description: 'Across all of Sri Lanka' },
      { value: 10,   suffix: '+', label: 'Years Experience', description: 'Crafting island journeys' },
    ],
  },
  whyChooseUs: {
    eyebrow: 'Why Serendib',
    headline: 'Travel Done',
    headlineAccent: 'Properly',
    body1: "We don't just sell holidays. We craft experiences that change perspectives, create lasting memories, and support the communities you visit.",
    body2: 'Founded in 2015 by a team of passionate Sri Lankan travel professionals, Serendib Travel has grown from a small Colombo operation into a nationally recognised travel company — while keeping the personal touch that started it all.',
    statTravelers: '2,400',
    statSatisfaction: '98',
    statYears: '10',
    features: [
      { title: 'Local Expertise', description: 'Our guides are born and raised in Sri Lanka. Every recommendation comes from personal knowledge, not a script.' },
      { title: 'Fully Insured', description: 'All tours operate with comprehensive travel insurance and strict safety protocols for your complete peace of mind.' },
      { title: 'Tailor-Made', description: 'Every journey is crafted around your interests, pace, and budget. No rigid itineraries — just your perfect trip.' },
      { title: '24/7 Support', description: 'From the moment you book until you arrive home, our team is reachable around the clock for any assistance.' },
      { title: 'Small Groups', description: 'We keep group sizes intimate — a maximum of 15 travelers — so you receive genuine personal attention.' },
      { title: 'Rated 4.9 / 5', description: 'Over 2,400 verified reviews from travelers across 60 countries confirm what we strive to deliver every day.' },
    ],
  },
  cta: {
    eyebrow: 'Ready to Begin?',
    headline: 'Your Sri Lanka Journey',
    headlineAccent: 'Starts With One Click',
    subtext: 'Browse our curated packages or contact our team to design a completely bespoke experience tailored to your dreams and budget.',
    bgImage: 'https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1920&q=80',
    primaryBtnText: 'Browse All Packages',
    secondaryBtnText: 'Talk to an Expert',
  },
  testimonials: {
    heading: 'Stories From Our Travelers',
    items: [
      {
        id: 1,
        name: 'Sarah Mitchell',
        country: 'United Kingdom',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80',
        rating: 5,
        tour: 'Complete Sri Lanka Grand Tour',
        quote: 'Serendib Travel exceeded every expectation. Our guide Priya had an encyclopedic knowledge of local history and made every moment feel personal. The sunrise at Sigiriya and watching blue whales breach off Mirissa were once-in-a-lifetime experiences. Absolutely flawless organisation.',
        date: 'March 2026',
      },
      {
        id: 2,
        name: 'Marcus & Julia Weber',
        country: 'Germany',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80',
        rating: 5,
        tour: 'Honeymoon in Serendib',
        quote: 'We chose Serendib for our honeymoon and it was the best decision we made. The private beach dinner in Mirissa with candles and fresh seafood, the couples spa at the Kandy hill hotel — every detail was crafted with such care. Sri Lanka is magical and Serendib made it perfect.',
        date: 'February 2026',
      },
      {
        id: 3,
        name: 'James Patterson',
        country: 'Australia',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&q=80',
        rating: 5,
        tour: 'Yala Wildlife Safari',
        quote: "As a wildlife photographer, I've been to many safaris. Yala with Serendib's expert naturalist guide was on another level. We spotted 4 different leopards in 2 days. The tented camp accommodation was luxurious and the food was incredible. Already planning my return for the Wilpattu season.",
        date: 'January 2026',
      },
      {
        id: 4,
        name: 'Priya Sharma',
        country: 'India',
        avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80',
        rating: 5,
        tour: 'Ella & Hill Country Adventure',
        quote: "The train journey from Kandy to Ella is everything people say it is and more. Serendib arranged first-class seats and the guide knew exactly which side of the train to sit on for the best views. Little Adam's Peak at sunrise was breathtaking. A trip I'll tell my grandchildren about.",
        date: 'December 2025',
      },
    ],
  },
  destinations: {
    eyebrow: 'The Pearl of the Indian Ocean',
    headline: "Explore Sri Lanka's Iconic Destinations",
    subtext: "From ancient rock fortresses to whale-watching shores, every corner of Sri Lanka tells a story waiting to be discovered.",
  },
  featuredPackages: {
    eyebrow: 'Curated Experiences',
    headline: 'Discover Our',
    headlineAccent: 'Signature Journeys',
    subtext: 'Every package is crafted by local experts who live and breathe Sri Lanka — ensuring you experience the island the way it deserves to be seen.',
  },
};

// ─── Firestore helpers ────────────────────────────────────────────────────────

const CONTENT_DOC = 'homepage';

export async function getSiteContent(): Promise<SiteContent> {
  const snap = await getDoc(doc(db, 'site_content', CONTENT_DOC));
  if (!snap.exists()) return DEFAULT_CONTENT;
  return { ...DEFAULT_CONTENT, ...snap.data() } as SiteContent;
}

export async function saveSiteContent(section: keyof SiteContent, data: SiteContent[keyof SiteContent]): Promise<void> {
  await setDoc(doc(db, 'site_content', CONTENT_DOC), { [section]: data }, { merge: true });
}

export function subscribeSiteContent(callback: (content: SiteContent) => void): Unsubscribe {
  return onSnapshot(doc(db, 'site_content', CONTENT_DOC), snap => {
    if (!snap.exists()) { callback(DEFAULT_CONTENT); return; }
    callback({ ...DEFAULT_CONTENT, ...snap.data() } as SiteContent);
  });
}
