import Link from 'next/link';
import { Mail, Phone, MapPin, Instagram, Facebook, Twitter, Youtube } from 'lucide-react';

const FOOTER_LINKS = {
  destinations: [
    { href: '/packages?category=cultural', label: 'Cultural Tours' },
    { href: '/packages?category=adventure', label: 'Adventure' },
    { href: '/packages?category=wildlife', label: 'Wildlife Safaris' },
    { href: '/packages?category=beach', label: 'Beach Holidays' },
    { href: '/packages?category=honeymoon', label: 'Honeymoons' },
  ],
  company: [
    { href: '/about', label: 'About Us' },
    { href: '/contact', label: 'Contact' },
    { href: '/blog', label: 'Travel Blog' },
    { href: '/careers', label: 'Careers' },
  ],
  support: [
    { href: '/faq', label: 'FAQ' },
    { href: '/booking-policy', label: 'Booking Policy' },
    { href: '/cancellation', label: 'Cancellation Policy' },
    { href: '/privacy', label: 'Privacy Policy' },
    { href: '/terms', label: 'Terms of Service' },
  ],
};

const SOCIAL = [
  { icon: Instagram, href: '#', label: 'Instagram' },
  { icon: Facebook, href: '#', label: 'Facebook' },
  { icon: Twitter, href: '#', label: 'X (Twitter)' },
  { icon: Youtube, href: '#', label: 'YouTube' },
];

export function Footer() {
  return (
    <footer className="bg-ink-950 text-sand-300">

      {/* Main content */}
      <div className="container-wide py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">

          {/* Brand column */}
          <div className="lg:col-span-2">
            <Link href="/" className="inline-flex items-center gap-3 mb-6">
              <div className="h-10 w-10 rounded-xl bg-forest-600 flex items-center justify-center shrink-0">
                <span className="text-white font-bold text-base font-serif">S</span>
              </div>
              <div className="leading-none">
                <span className="font-serif font-semibold text-xl text-white leading-none block">Serendib</span>
                <span className="text-[9px] font-semibold tracking-[0.2em] uppercase text-forest-400 leading-none">Travel</span>
              </div>
            </Link>

            <p className="text-sand-500 text-sm leading-relaxed max-w-xs mb-7">
              Crafting unforgettable journeys through the Pearl of the Indian Ocean since 2015. Local expertise, global standards.
            </p>

            <div className="space-y-3">
              <a href="mailto:hello@serendibtravel.com" className="flex items-center gap-3 text-sm text-sand-500 hover:text-forest-400 transition-colors">
                <Mail className="h-4 w-4 text-forest-500 shrink-0" />
                hello@serendibtravel.com
              </a>
              <a href="tel:+94112000000" className="flex items-center gap-3 text-sm text-sand-500 hover:text-forest-400 transition-colors">
                <Phone className="h-4 w-4 text-forest-500 shrink-0" />
                +94 11 200 0000
              </a>
              <div className="flex items-start gap-3 text-sm text-sand-500">
                <MapPin className="h-4 w-4 text-forest-500 shrink-0 mt-0.5" />
                <span>42 Galle Road, Colombo 3, Sri Lanka</span>
              </div>
            </div>
          </div>

          {/* Link columns */}
          <div>
            <h3 className="font-semibold text-white text-xs uppercase tracking-[0.14em] mb-5">Experiences</h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.destinations.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-sand-500 hover:text-forest-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white text-xs uppercase tracking-[0.14em] mb-5">Company</h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.company.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-sand-500 hover:text-forest-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-white text-xs uppercase tracking-[0.14em] mb-5">Support</h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.support.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-sm text-sand-500 hover:text-forest-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/6">
        <div className="container-wide py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-sand-600">
            © {new Date().getFullYear()} Serendib Travel (Pvt) Ltd. All rights reserved.
          </p>
          <div className="flex items-center gap-1.5">
            {SOCIAL.map(({ icon: Icon, href, label }) => (
              <a
                key={label}
                href={href}
                aria-label={label}
                className="h-9 w-9 flex items-center justify-center rounded-xl bg-white/5 hover:bg-forest-600/60 text-sand-600 hover:text-white transition-all duration-200"
              >
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
