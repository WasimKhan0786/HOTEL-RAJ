import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BedDouble,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import type { BookingDraft, CarouselSlide, HotelSettings, RoomType } from '@/types/hotel';

interface HeroSectionProps {
  settings: HotelSettings;
  slides: CarouselSlide[];
  rooms: RoomType[];
  bookingDraft: BookingDraft;
  onUpdateDraft: (draft: BookingDraft) => void;
  onOpenBookingModal: (draft: BookingDraft) => void;
}

function addDaysISO(baseDateStr: string, days: number): string {
  const d = new Date(baseDateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  slides,
  rooms,
  bookingDraft,
  onUpdateDraft,
  onOpenBookingModal,
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [guestMenuOpen, setGuestMenuOpen] = useState(false);
  const guestPopoverRef = useRef<HTMLDivElement | null>(null);

  // Touch swipe support for mobile
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const todayISO = new Date().toISOString().slice(0, 10);

  // Automatic carousel progression — changes image every 5 seconds (5000ms)
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [slides.length, currentSlide]);

  const onTouchStart = (e: React.TouchEvent) => {
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const onTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 40;
    if (distance > minSwipeDistance) {
      // Swiped Left -> Next image
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    } else if (distance < -minSwipeDistance) {
      // Swiped Right -> Previous image
      setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    }
  };

  // Close guest dropdown on outside click
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (guestPopoverRef.current && !guestPopoverRef.current.contains(e.target as Node)) {
        setGuestMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const activeSlide = slides[currentSlide] || {
    id: 0,
    category: 'Rooms',
    title: 'Calm, Air-Conditioned Guest Rooms',
    subtitle: settings.heroSubtitle,
    imageUrl: '/images/hero-deluxe-room.svg',
  };

  const nights = Math.max(
    1,
    Math.round(
      (new Date(bookingDraft.checkOut).getTime() - new Date(bookingDraft.checkIn).getTime()) /
        (1000 * 60 * 60 * 24)
    ) || 1
  );

  const handleCheckInChange = (val: string) => {
    const nextCheckOut = val >= bookingDraft.checkOut ? addDaysISO(val, 1) : bookingDraft.checkOut;
    onUpdateDraft({
      ...bookingDraft,
      checkIn: val,
      checkOut: nextCheckOut,
    });
  };

  const handleCheckOutChange = (val: string) => {
    if (val <= bookingDraft.checkIn) {
      onUpdateDraft({
        ...bookingDraft,
        checkOut: addDaysISO(bookingDraft.checkIn, 1),
      });
      return;
    }
    onUpdateDraft({ ...bookingDraft, checkOut: val });
  };

  const handleSubmitWidget = (e: React.FormEvent) => {
    e.preventDefault();
    setGuestMenuOpen(false);
    onOpenBookingModal(bookingDraft);
  };

  return (
    <section
      id="home"
      className="relative bg-navy-950 text-white pt-20 pb-12 lg:pb-16 overflow-visible"
    >
      {/* Automatic Image Carousel Frame (changes every 5 seconds + touch swipe on mobile) */}
      <div
        className="relative h-[380px] xs:h-[440px] sm:h-[560px] lg:h-[640px] w-full overflow-hidden select-none touch-pan-y"
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={{ opacity: 0.25, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img
              src={activeSlide.imageUrl}
              alt={`${activeSlide.title} — ${activeSlide.category} at ${settings.hotelName}`}
              className="w-full h-full object-cover object-center pointer-events-none select-none"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-transparent to-navy-950/20" />
          </motion.div>
        </AnimatePresence>

        {/* Carousel Category Tabs & Navigation */}
        <div className="relative z-10 max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 flex flex-col justify-end pb-12 sm:pb-20 lg:pb-28">
          <div className="max-w-3xl w-full">
            {/* Clear Carousel Showcase Tabs: Rooms | Lobby | Amenities */}
            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap sm:flex-nowrap">
              {slides.map((slide, idx) => {
                const isActive = idx === currentSlide;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setCurrentSlide(idx)}
                    className={`relative overflow-hidden px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg text-[11px] sm:text-xs md:text-sm font-semibold transition-all border shrink-0 ${
                      isActive
                        ? 'bg-brass-400 text-navy-950 border-brass-300 shadow-brass'
                        : 'bg-navy-900/80 text-stone-200 border-white/20 hover:bg-navy-800 hover:border-brass-300/50'
                    }`}
                  >
                    <span className="relative z-10 sm:hidden">
                      {slide.category}
                    </span>
                    <span className="relative z-10 hidden sm:inline">
                      {slide.category}: {slide.title.split(' ').slice(0, 2).join(' ')}
                    </span>
                    {isActive && (
                      <motion.div
                        key={`bar-${currentSlide}`}
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 5, ease: 'linear' }}
                        className="absolute bottom-0 left-0 h-1 bg-navy-950/50"
                      />
                    )}
                  </button>
                );
              })}

              {slides.length > 1 && (
                <div className="flex items-center gap-1 ml-auto sm:ml-1 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)
                    }
                    aria-label="Previous hero slide"
                    className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-navy-900/80 hover:bg-navy-800 border border-white/20 flex items-center justify-center text-white transition-colors"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
                    aria-label="Next hero slide"
                    className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-navy-900/80 hover:bg-navy-800 border border-white/20 flex items-center justify-center text-white transition-colors"
                  >
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Slide progress dots with 5s animated filler */}
          {slides.length > 1 && (
            <div className="mt-3 sm:mt-5 flex items-center gap-1.5 sm:gap-2">
              {slides.map((s, idx) => {
                const isActive = idx === currentSlide;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setCurrentSlide(idx)}
                    aria-label={`View slide ${idx + 1}: ${s.category}`}
                    className={`relative h-1.5 sm:h-2 rounded-full overflow-hidden transition-all ${
                      isActive ? 'w-8 sm:w-12 bg-white/25' : 'w-2.5 sm:w-3 bg-white/35 hover:bg-white/60'
                    }`}
                  >
                    {isActive && (
                      <motion.div
                        key={`dot-${currentSlide}`}
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 5, ease: 'linear' }}
                        className="h-full bg-brass-400 rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Prominent Booking Widget Bar */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-14 lg:-mt-20">
        <form
          onSubmit={handleSubmitWidget}
          aria-label="Hotel room booking search widget"
          className="rounded-2xl bg-white text-navy-900 shadow-elevated border border-navy-100 p-4 sm:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-stone-200">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-navy-800">
              <Sparkles className="w-4 h-4 text-brass-600" />
              <span>Reserve Your Stay at {settings.hotelName}</span>
            </div>
            <div className="text-xs text-navy-500 font-medium">
              Standard Check-in: <strong className="text-navy-800">{settings.checkInTime}</strong> • Check-out:{' '}
              <strong className="text-navy-800">{settings.checkOutTime}</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end">
            {/* Check-In */}
            <div className="lg:col-span-3">
              <label
                htmlFor="widget-checkin"
                className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-navy-600 mb-1.5"
              >
                <Calendar className="w-3.5 h-3.5 text-brass-600" />
                <span>Check-In Date</span>
              </label>
              <input
                id="widget-checkin"
                type="date"
                min={todayISO}
                value={bookingDraft.checkIn}
                onChange={(e) => handleCheckInChange(e.target.value)}
                required
                className="w-full px-3.5 py-3 rounded-xl bg-stone-50 border border-navy-200 text-sm font-medium text-navy-900 focus:outline-none focus:border-brass-500 focus:ring-2 focus:ring-brass-300/40"
              />
            </div>

            {/* Check-Out */}
            <div className="lg:col-span-3">
              <label
                htmlFor="widget-checkout"
                className="flex items-center justify-between text-xs uppercase tracking-wider font-semibold text-navy-600 mb-1.5"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-brass-600" />
                  <span>Check-Out Date</span>
                </span>
                <span className="text-[11px] normal-case font-semibold px-2 py-0.5 rounded-full bg-brass-100 text-brass-700">
                  {nights} {nights === 1 ? 'Night' : 'Nights'}
                </span>
              </label>
              <input
                id="widget-checkout"
                type="date"
                min={addDaysISO(bookingDraft.checkIn, 1)}
                value={bookingDraft.checkOut}
                onChange={(e) => handleCheckOutChange(e.target.value)}
                required
                className="w-full px-3.5 py-3 rounded-xl bg-stone-50 border border-navy-200 text-sm font-medium text-navy-900 focus:outline-none focus:border-brass-500 focus:ring-2 focus:ring-brass-300/40"
              />
            </div>

            {/* Guest & Room Count Popover */}
            <div className="lg:col-span-2 relative" ref={guestPopoverRef}>
              <span className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-navy-600 mb-1.5">
                <Users className="w-3.5 h-3.5 text-brass-600" />
                <span>Guests &amp; Rooms</span>
              </span>
              <button
                type="button"
                onClick={() => setGuestMenuOpen((o) => !o)}
                aria-expanded={guestMenuOpen}
                className="w-full px-3.5 py-3 rounded-xl bg-stone-50 border border-navy-200 text-left text-sm font-medium text-navy-900 hover:border-navy-400 focus:outline-none focus:border-brass-500 flex items-center justify-between"
              >
                <span className="truncate">
                  {bookingDraft.adults} Adult{bookingDraft.adults > 1 ? 's' : ''}
                  {bookingDraft.children > 0 ? `, ${bookingDraft.children} Child` : ''} •{' '}
                  {bookingDraft.roomsCount} Rm
                </span>
              </button>

              {guestMenuOpen && (
                <div className="absolute left-0 right-0 sm:w-72 mt-2 rounded-2xl bg-white border border-navy-100 shadow-elevated p-4 z-30 space-y-3.5">
                  {[
                    {
                      label: 'Adults',
                      sub: 'Ages 13+',
                      value: bookingDraft.adults,
                      min: 1,
                      max: 12,
                      key: 'adults' as const,
                    },
                    {
                      label: 'Children',
                      sub: 'Ages 0–12',
                      value: bookingDraft.children,
                      min: 0,
                      max: 8,
                      key: 'children' as const,
                    },
                    {
                      label: 'Rooms',
                      sub: 'Number of rooms',
                      value: bookingDraft.roomsCount,
                      min: 1,
                      max: 6,
                      key: 'roomsCount' as const,
                    },
                  ].map((row) => (
                    <div key={row.key} className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-navy-900">{row.label}</p>
                        <p className="text-xs text-navy-500">{row.sub}</p>
                      </div>
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDraft({
                              ...bookingDraft,
                              [row.key]: Math.max(row.min, row.value - 1),
                            })
                          }
                          aria-label={`Decrease ${row.label}`}
                          className="w-8 h-8 rounded-lg border border-navy-200 flex items-center justify-center hover:bg-stone-100"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold">{row.value}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateDraft({
                              ...bookingDraft,
                              [row.key]: Math.min(row.max, row.value + 1),
                            })
                          }
                          aria-label={`Increase ${row.label}`}
                          className="w-8 h-8 rounded-lg border border-navy-200 flex items-center justify-center hover:bg-stone-100"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => setGuestMenuOpen(false)}
                    className="w-full py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold"
                  >
                    Apply Selection
                  </button>
                </div>
              )}
            </div>

            {/* Room Type selector */}
            <div className="lg:col-span-2">
              <label
                htmlFor="widget-roomtype"
                className="flex items-center gap-1.5 text-xs uppercase tracking-wider font-semibold text-navy-600 mb-1.5"
              >
                <BedDouble className="w-3.5 h-3.5 text-brass-600" />
                <span>Room Type</span>
              </label>
              <select
                id="widget-roomtype"
                value={bookingDraft.roomTypeId ?? ''}
                onChange={(e) =>
                  onUpdateDraft({
                    ...bookingDraft,
                    roomTypeId: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full px-3 py-3 rounded-xl bg-stone-50 border border-navy-200 text-sm font-medium text-navy-900 focus:outline-none focus:border-brass-500"
              >
                <option value="">Any Available Room</option>
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>

            {/* CTA */}
            <div className="lg:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm shadow-soft transition-colors"
              >
                <Search className="w-4 h-4 text-brass-300" />
                <span>Book / Inquire</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
};
