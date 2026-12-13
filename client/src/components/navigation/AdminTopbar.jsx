import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  Bell,
  ChevronDown,
  ExternalLink,
  LogOut,
  Menu,
  Search,
  Settings,
  UserCheck,
} from 'lucide-react';
import { adminNavGroups } from '@/components/navigation/AdminSidebar';
import { Badge } from '@/components/ui/Badge';
import { PASC_EASE } from '@/components/motion/MotionPrimitives';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/services/api';
import { formatDate } from '@/utils/formatters';

export function AdminTopbar({ onOpenMobileSidebar }) {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();
  const { user, logout } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const dropdownContainerRef = useRef(null);

  const allItems = adminNavGroups.flatMap((g) => g.items);
  const currentNav = allItems.find((i) => i.to === location.pathname);
  const pageTitle = currentNav?.label || 'Admin Portal';

  const initials = (user?.name || 'AD')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  useEffect(() => {
    let active = true;
    api
      .get('/dashboard/admin')
      .then((res) => {
        if (!active) return;
        const activities = res.data?.data?.recentActivities || [];
        setNotifications(
          activities.slice(0, 4).map((act) => ({
            id: act.id,
            title: act.title,
            time: formatDate(act.createdAt),
            unread: true,
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [location.pathname]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownContainerRef.current && !dropdownContainerRef.current.contains(e.target)) {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E5ECE9] bg-white/90 px-4 sm:px-6 backdrop-blur-md">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          aria-label="Open admin menu"
          className="lg:hidden rounded-xl p-2 text-[#064E3B] hover:bg-[#ECFDF5] cursor-pointer"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-lg font-bold text-[#064E3B]">{pageTitle}</h1>
            <Badge variant="emerald" className="hidden sm:inline-flex">
              PASC Admin
            </Badge>
          </div>
        </div>
      </div>

      {/* Right Utility Cluster */}
      <div ref={dropdownContainerRef} className="flex items-center gap-2 sm:gap-3">
        {/* Quick Search (Desktop) */}
        <div className="hidden md:flex items-center gap-2 rounded-xl border border-[#E5ECE9] bg-[#F8FAF9] px-3 py-1.5 text-xs text-[#6B7280] w-56">
          <Search className="h-3.5 w-3.5 text-[#9CA3AF]" />
          <input
            type="search"
            placeholder="Quick jump or search..."
            aria-label="Quick search"
            className="w-full bg-transparent text-xs text-[#1F2937] placeholder:text-[#9CA3AF] focus:outline-none"
          />
        </div>

        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[#E5ECE9] bg-white text-[#374151] hover:bg-[#ECFDF5] hover:text-[#047857] transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#D4AF37] text-[10px] font-bold text-[#022C22]">
                {unreadCount}
              </span>
            )}
          </button>

          <AnimatePresence>
            {notifOpen && (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.18, ease: PASC_EASE }}
                className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E5ECE9] bg-white p-3 shadow-xl z-40"
              >
                <div className="flex items-center justify-between border-b border-[#E5ECE9] pb-2.5 px-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#064E3B]">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllRead}
                      className="text-[11px] font-semibold text-[#047857] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  )}
                </div>

                <div className="mt-2 space-y-1.5">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className="flex items-start gap-2.5 rounded-xl p-2.5 hover:bg-[#F8FAF9] transition-colors"
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          n.unread ? 'bg-[#047857]' : 'bg-gray-300'
                        }`}
                      />
                      <div>
                        <p className="text-xs font-medium text-[#1F2937]">{n.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#6B7280]">{n.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-xl border border-[#E5ECE9] bg-white py-1 pl-1.5 pr-2.5 hover:bg-[#F8FAF9] transition-colors cursor-pointer"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#064E3B] text-xs font-bold text-[#F3E5AB]">
              {initials}
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-xs font-semibold text-[#1F2937]">{user?.name || 'Admin'}</p>
              <p className="text-[10px] text-[#6B7280]">{user?.role || 'Admin'}</p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 text-[#6B7280]" />
          </button>

          <AnimatePresence>
            {profileOpen && (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.18, ease: PASC_EASE }}
                className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#E5ECE9] bg-white p-2 shadow-xl z-40"
              >
                <div className="px-3 py-2 border-b border-[#E5ECE9] mb-1">
                  <p className="text-xs font-bold text-[#064E3B]">{user?.name || 'Admin'}</p>
                  <p className="text-[11px] text-[#6B7280]">{user?.role} • PASC</p>
                </div>

                <Link
                  to="/admin/members"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#374151] hover:bg-[#ECFDF5] hover:text-[#047857]"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  Member Approvals
                </Link>
                <Link
                  to="/admin/settings"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#374151] hover:bg-[#ECFDF5] hover:text-[#047857]"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Club Settings
                </Link>
                <Link
                  to="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-[#374151] hover:bg-[#ECFDF5] hover:text-[#047857]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View Public Website
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setProfileOpen(false);
                    await logout();
                    toast.success('Signed out successfully.');
                    navigate('/login');
                  }}
                  className="mt-1 w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
