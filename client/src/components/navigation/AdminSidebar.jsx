import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BarChart3,
  Bell,
  BookMarked,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileText,
  FolderOpen,
  Image as ImageIcon,
  LayoutDashboard,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react';
import { PascLogo } from '@/assets/PascLogo';
import { cn } from '@/utils/cn';
import { PASC_EASE } from '@/components/motion/MotionPrimitives';

export const adminNavGroups = [
  {
    group: 'Overview',
    items: [{ label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard }],
  },
  {
    group: 'Community',
    items: [
      { label: 'Members', to: '/admin/members', icon: Users },
      { label: 'Committee', to: '/admin/committee', icon: Shield },
      { label: 'Events', to: '/admin/events', icon: CalendarDays },
      { label: 'Gallery', to: '/admin/gallery', icon: ImageIcon },
      { label: 'Announcements', to: '/admin/announcements', icon: Bell },
    ],
  },
  {
    group: 'Finance & Governance',
    items: [
      { label: 'Payments', to: '/admin/payments', icon: CreditCard },
      { label: 'Meeting Minutes', to: '/admin/minutes', icon: FileText },
      { label: 'Rules & Niyamavali', to: '/admin/rules', icon: BookMarked },
      { label: 'Documents', to: '/admin/documents', icon: FolderOpen },
    ],
  },
  {
    group: 'System',
    items: [
      { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
      { label: 'Settings', to: '/admin/settings', icon: Settings },
    ],
  },
];

function SidebarContent({ collapsed, onToggleCollapse, onCloseMobile }) {
  const prefersReduced = useReducedMotion();
  const location = useLocation();

  return (
    <div className="flex h-full flex-col bg-[#022C22] text-emerald-50 border-r border-[#D4AF37]/20">
      {/* Header */}
      <div className="flex h-16 items-center justify-between px-4 border-b border-white/10">
        <Link to="/admin/dashboard" className="overflow-hidden" onClick={onCloseMobile}>
          <PascLogo dark size="sm" showWordmark={!collapsed} />
        </Link>

        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-emerald-100 hover:bg-white/15 transition-colors cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        )}

        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden rounded-lg p-1.5 text-emerald-100 hover:bg-white/10 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Admin Navigation">
        {adminNavGroups.map((section) => (
          <div key={section.group}>
            {!collapsed && (
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[#D4AF37]/80">
                {section.group}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.to;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onCloseMobile}
                    title={collapsed ? item.label : undefined}
                    className={cn(
                      'relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                      collapsed && 'justify-center px-2',
                      active
                        ? 'text-[#022C22] font-semibold'
                        : 'text-emerald-100/80 hover:text-white hover:bg-white/8'
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : 'adminSidebarPill'}
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#F3E5AB] to-[#D4AF37] shadow-sm"
                      />
                    )}
                    <Icon className="relative z-10 h-4 w-4 shrink-0" />
                    {!collapsed && <span className="relative z-10 truncate">{item.label}</span>}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer Link to Public Site */}
      <div className="border-t border-white/10 p-3">
        <Link
          to="/"
          onClick={onCloseMobile}
          title={collapsed ? 'Public Website' : undefined}
          className={cn(
            'flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-[#F3E5AB] hover:bg-white/10 transition-colors',
            collapsed && 'justify-center px-2'
          )}
        >
          <ExternalLink className="h-4 w-4 shrink-0 text-[#D4AF37]" />
          {!collapsed && <span>Public Website</span>}
        </Link>
      </div>
    </div>
  );
}

export function AdminSidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const prefersReduced = useReducedMotion();

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 80 : 264 }}
        transition={prefersReduced ? { duration: 0 } : { duration: 0.28, ease: PASC_EASE }}
        className="hidden lg:block shrink-0 sticky top-0 h-screen z-30"
      >
        <SidebarContent collapsed={collapsed} onToggleCollapse={onToggleCollapse} />
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={prefersReduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={prefersReduced ? false : { x: -272 }}
              animate={{ x: 0 }}
              exit={prefersReduced ? undefined : { x: -272 }}
              transition={{ duration: 0.25, ease: PASC_EASE }}
              className="relative z-10 h-full w-68 max-w-[85vw]"
            >
              <SidebarContent collapsed={false} onCloseMobile={onCloseMobile} />
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
