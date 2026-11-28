import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { CalendarCheck, Lock, Menu, Phone, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '@/context/AuthContext';
import type { HotelSettings } from '@/types/hotel';

interface NavbarProps {
  settings: HotelSettings;
  activeSection: string;
  onBookClick: () => void;
}

const NAV_TABS = [
  { id: 'home', label: 'Overview' },
  { id: 'rooms', label: 'Rooms & Suites' },
  { id: 'amenities', label: 'Amenities' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'reviews', label: 'Guest Reviews' },
  { id: 'location', label: 'Location & Map' },
];

export const Navbar: React.FC<NavbarProps> = ({ settings, activeSection, onBookClick }) => {
  const { isAdmin } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-navy-100 shadow-soft py-3'
          : 'bg-gradient-to-b from-navy-950/90 via-navy-950/60 to-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('home');
          }}
          aria-label="Hotel Raj Home"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-brass-400 rounded-xl"
        >
          <BrandLogo variant={scrolled ? 'dark' : 'light'} size="sm" />
        </a>

        {/* Clear Desktop Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation tabs">
          {NAV_TABS.map((tab) => {
            const isActive = activeSection === tab.id;
            return (
              <a
                key={tab.id}
                href={`#${tab.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(tab.id);
                }}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-all relative ${
                  scrolled
                    ? isActive
                      ? 'text-navy-900 bg-navy-50 font-semibold'
                      : 'text-navy-600 hover:text-navy-900 hover:bg-stone-100'
                    : isActive
                    ? 'text-white bg-white/15 backdrop-blur-sm font-semibold'
                    : 'text-stone-100/90 hover:text-white hover:bg-white/10'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span
                    className={`absolute bottom-0.5 left-3.5 right-3.5 h-0.5 rounded-full ${
                      scrolled ? 'bg-brass-500' : 'bg-brass-300'
                    }`}
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <a
            href={`tel:${settings.phone}`}
            className={`hidden xl:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold transition-colors ${
              scrolled ? 'text-navy-700 hover:text-navy-950' : 'text-stone-100 hover:text-brass-300'
            }`}
          >
            <Phone className="w-3.5 h-3.5 text-brass-400" />
            <span>{settings.phone}</span>
          </a>
          {isAdmin && (
            <Link
              to="/admin"
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors ${
                scrolled
                  ? 'border-navy-200 text-navy-700 hover:bg-navy-50'
                  : 'border-white/25 text-stone-100 hover:bg-white/10'
              }`}
              title="Hotel Management Portal"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin Panel</span>
            </Link>
          )}
          <button
            type="button"
            onClick={onBookClick}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-brass-400 hover:bg-brass-300 text-navy-950 shadow-brass transition-all"
          >
            <CalendarCheck className="w-4 h-4" />
            <span>Book Stay</span>
          </button>
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className={`lg:hidden p-2.5 rounded-xl border transition-colors cursor-pointer touch-manipulation pointer-events-auto active:scale-95 ${
            scrolled
              ? 'border-navy-200 text-navy-900 bg-white'
              : 'border-white/30 text-white bg-navy-950/50 backdrop-blur-sm'
          }`}
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden overflow-hidden bg-white border-b border-navy-100 shadow-elevated pointer-events-auto"
          >
            <div className="px-4 py-5 space-y-2 max-w-7xl mx-auto">
              <div className="grid grid-cols-2 gap-2">
                {NAV_TABS.map((tab) => (
                  <a
                    key={tab.id}
                    href={`#${tab.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(tab.id);
                    }}
                    className={`px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer touch-manipulation pointer-events-auto ${
                      activeSection === tab.id
                        ? 'bg-navy-900 text-white'
                        : 'bg-stone-100 text-navy-800 hover:bg-stone-200'
                    }`}
                  >
                    {tab.label}
                  </a>
                ))}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 rounded-xl text-sm font-medium bg-stone-100 text-navy-800 inline-flex items-center gap-2 cursor-pointer touch-manipulation pointer-events-auto"
                  >
                    <Lock className="w-4 h-4 text-brass-600" />
                    Admin Panel
                  </Link>
                )}
              </div>
              <div className="pt-3 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onBookClick();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-navy-900 text-white font-semibold text-sm cursor-pointer touch-manipulation pointer-events-auto active:scale-95"
                >
                  <CalendarCheck className="w-4 h-4 text-brass-300" />
                  Book a Room
                </button>
                <a
                  href={`tel:${settings.phone}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-navy-200 bg-stone-50 text-navy-900 font-semibold text-sm cursor-pointer touch-manipulation pointer-events-auto active:scale-95"
                >
                  <Phone className="w-4 h-4 text-brass-600" />
                  Call {settings.phone}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
