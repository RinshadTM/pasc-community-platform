import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X, ArrowUpRight, Shield } from 'lucide-react';
import { PascLogo } from '@/assets/PascLogo';
import { Button } from '@/components/ui/Button';
import { useScrollPosition } from '@/hooks/useScrollPosition';
import { cn } from '@/utils/cn';
import { PASC_EASE } from '@/components/motion/MotionPrimitives';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Committee', to: '/committee' },
  { label: 'Events', to: '/events' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Contact', to: '/contact' },
];

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useScrollPosition(24);
  const prefersReduced = useReducedMotion();
  const navigate = useNavigate();
  const location = useLocation();

  // Subpages also use a dark emerald PageHero header, so transparent-until-scroll works uniformly
  const isSolid = scrolled || mobileOpen;

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        isSolid
          ? 'bg-white/95 backdrop-blur-md border-b border-[#E5ECE9] shadow-sm py-3'
          : 'bg-transparent py-4'
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="focus:outline-none rounded-xl"
          aria-label="PASC Home"
        >
          <PascLogo dark={!isSolid} size="md" />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary Navigation">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                cn(
                  'relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors',
                  isSolid
                    ? isActive
                      ? 'text-[#047857] bg-[#ECFDF5] font-semibold'
                      : 'text-[#374151] hover:bg-[#ECFDF5]/70 hover:text-[#047857]'
                    : isActive
                      ? 'text-[#F3E5AB] bg-white/12 font-semibold'
                      : 'text-emerald-50/90 hover:bg-white/10 hover:text-white'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-3">
          <Button
            variant={isSolid ? 'outline' : 'ghost'}
            size="sm"
            onClick={() => navigate('/admin/dashboard')}
            className={cn(
              !isSolid && 'text-emerald-50 border border-white/20 hover:bg-white/10 hover:text-white'
            )}
          >
            <Shield className="h-3.5 w-3.5 text-[#D4AF37]" />
            Admin Portal
          </Button>
          <Button variant="gold" size="sm" onClick={() => navigate('/register')}>
            Join Club
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          className={cn(
            'lg:hidden inline-flex items-center justify-center rounded-xl p-2.5 transition-colors cursor-pointer',
            isSolid ? 'text-[#064E3B] hover:bg-[#ECFDF5]' : 'text-white hover:bg-white/10'
          )}
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key={location.pathname}
            initial={prefersReduced ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: PASC_EASE }}
            className="lg:hidden overflow-hidden border-b border-[#E5ECE9] bg-white/95 backdrop-blur-lg shadow-xl"
          >
            <div className="mx-auto max-w-7xl space-y-1 px-4 py-4">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'block rounded-xl px-4 py-2.5 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-[#ECFDF5] text-[#047857] font-semibold'
                        : 'text-[#1F2937] hover:bg-[#ECFDF5] hover:text-[#047857]'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2.5 pt-3 border-t border-[#E5ECE9]">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate('/admin/dashboard');
                  }}
                >
                  <Shield className="h-3.5 w-3.5 text-[#D4AF37]" />
                  Admin Portal
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate('/register');
                  }}
                >
                  Join Club
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
