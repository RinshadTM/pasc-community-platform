import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { PascLogo } from '@/assets/PascLogo';
import { clubInfo } from '@/data/clubData';

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'About Our Club', to: '/about' },
  { label: 'Executive Committee', to: '/committee' },
  { label: 'Upcoming Events', to: '/events' },
  { label: 'Club Gallery', to: '/gallery' },
  { label: 'Contact Us', to: '/contact' },
];

const governanceLinks = [
  { label: 'Membership Registration', to: '/register' },
  { label: 'Member Login / Portal', to: '/member' },
  { label: 'Club Announcements', to: '/announcements' },
  { label: 'Club Rules (Niyamavali)', to: '/rules' },
  { label: 'Meeting Minutes Archive', to: '/minutes' },
  { label: 'Admin Dashboard', to: '/admin/dashboard' },
];

export function PublicFooter() {
  return (
    <footer id="contact" className="relative bg-[#022C22] text-emerald-50 border-t border-[#D4AF37]/25">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Column */}
          <div className="space-y-4">
            <PascLogo dark size="md" />
            <p className="text-sm leading-relaxed text-emerald-100/75">
              {clubInfo.malayalamSubtitle} — Fostering arts, culture, youth leadership, and
              community welfare in Parakkalmukku since {clubInfo.establishedYear}.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#064E3B]/70 px-3 py-1.5 text-xs text-[#F3E5AB]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
              Reg. No: {clubInfo.registrationNumber}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#D4AF37]">
              Explore PASC
            </h3>
            <ul className="mt-4 space-y-2.5">
              {quickLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1.5 text-sm text-emerald-100/80 hover:text-white transition-colors"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Governance */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#D4AF37]">
              Governance &amp; Portal
            </h3>
            <ul className="mt-4 space-y-2.5">
              {governanceLinks.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="inline-flex items-center gap-1.5 text-sm text-emerald-100/80 hover:text-white transition-colors"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#F3E5AB] hover:text-[#D4AF37] transition-colors"
                >
                  Apply for Membership
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#D4AF37]">
              Club Office
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-emerald-100/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-[#D4AF37] mt-0.5" />
                <span>{clubInfo.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <a href={`tel:${clubInfo.phone.replace(/\s+/g, '')}`} className="hover:text-white">
                  {clubInfo.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D4AF37]" />
                <a href={`mailto:${clubInfo.email}`} className="hover:text-white">
                  {clubInfo.email}
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs text-emerald-200/60">
              Office Hours: Daily 5:00 PM – 8:30 PM (Reading Hall &amp; Helpdesk)
            </p>
          </div>
        </div>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-emerald-100/60">
          <p>
            © {new Date().getFullYear()} {clubInfo.fullName}. All rights reserved.
          </p>
          <p className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
            Annual Membership ₹300 • Cash &amp; UPI Supported
          </p>
        </div>
      </div>
    </footer>
  );
}
