import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { BookingDraft, HotelPayload, RoomType } from '@/types/hotel';
import { LoadingScreen } from '@/components/LoadingScreen';
import { Navbar } from '@/components/Navbar';
import { HeroSection } from '@/components/HeroSection';
import { RoomsSection } from '@/components/RoomsSection';
import { AmenitiesSection } from '@/components/AmenitiesSection';
import { GallerySection } from '@/components/GallerySection';
import { ReviewsSection } from '@/components/ReviewsSection';
import { ContactSection } from '@/components/ContactSection';
import { Footer } from '@/components/Footer';
import { BookingModal } from '@/components/BookingModal';
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp';

interface HomePageProps {
  initialSection?: string;
}

function getDefaultDates() {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  return {
    checkIn: today.toISOString().slice(0, 10),
    checkOut: tomorrow.toISOString().slice(0, 10),
  };
}

const SECTION_META: Record<string, { title: string; description: string }> = {
  home: {
    title: 'Hotel Raj | Comfortable Rooms, Lobby & Hospitality in Mughalsarai',
    description:
      'Stay at Hotel Raj on GT Road, LBS Katra, Pandit Deen Dayal Upadhyaya Nagar, Mughalsarai. Air-conditioned rooms, high-speed Wi-Fi, and on-site parking.',
  },
  rooms: {
    title: 'Rooms & Suites | Hotel Raj Mughalsarai',
    description:
      'Explore Standard AC Rooms, Deluxe King Rooms, Executive Suites, and Family Double Suites at Hotel Raj, Mughalsarai.',
  },
  amenities: {
    title: 'Hotel Amenities — AC, Wi-Fi & Parking | Hotel Raj',
    description:
      'View Hotel Raj amenities including split AC, complimentary Wi-Fi, guest parking, 24-hour front desk, and power backup.',
  },
  gallery: {
    title: 'Rooms & Lobby Photo Gallery | Hotel Raj Mughalsarai',
    description:
      'Browse guest rooms, lobby reception, and stay facilities at Hotel Raj in Pandit Deen Dayal Upadhyaya Nagar.',
  },
  reviews: {
    title: 'Guest Reviews & Google Listing | Hotel Raj Mughalsarai',
    description:
      'View verified guest feedback and Google Maps ratings for Hotel Raj in Mughalsarai.',
  },
  location: {
    title: 'Location Map & Contact | Hotel Raj, GT Road, Mughalsarai',
    description:
      'Directions, map preview, check-in timings, and front desk contact for Hotel Raj (74JC+HWF, GT Road, LBS Katra, Mughalsarai 232101).',
  },
};

export const HomePage: React.FC<HomePageProps> = ({ initialSection }) => {
  const [data, setData] = useState<HotelPayload | null>(null);
  const [error, setError] = useState('');
  const [activeSection, setActiveSection] = useState(initialSection || 'home');
  const [bookingOpen, setBookingOpen] = useState(false);

  const defaults = getDefaultDates();
  const [bookingDraft, setBookingDraft] = useState<BookingDraft>({
    checkIn: defaults.checkIn,
    checkOut: defaults.checkOut,
    adults: 2,
    children: 0,
    roomsCount: 1,
    roomTypeId: null,
  });

  useEffect(() => {
    let active = true;
    api
      .fetchHotel()
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load hotel website.');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!data || !initialSection) return;
    const timer = setTimeout(() => {
      document.getElementById(initialSection)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 150);
    return () => clearTimeout(timer);
  }, [data, initialSection]);

  useEffect(() => {
    if (!data) return;
    const ids = ['home', 'rooms', 'amenities', 'gallery', 'reviews', 'location'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: '-35% 0px -50% 0px' }
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [data]);

  useEffect(() => {
    const meta = SECTION_META[activeSection] || SECTION_META.home;
    document.title = meta.title;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) descEl.setAttribute('content', meta.description);
  }, [activeSection]);

  const handleBookRoom = (room: RoomType) => {
    setBookingDraft((prev) => ({ ...prev, roomTypeId: room.id }));
    setBookingOpen(true);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl bg-white border border-navy-100 p-8 text-center shadow-soft">
          <h1 className="font-editorial text-2xl font-semibold text-navy-900">
            Unable to Load Website
          </h1>
          <p className="mt-2 text-sm text-navy-600">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 px-6 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-medium"
          >
            Reload Page
          </button>
        </div>
      </div>
    );
  }

  if (!data) return <LoadingScreen />;

  return (
    <div className="min-h-screen bg-stone-50 text-navy-900">
      <Navbar
        settings={data.settings}
        activeSection={activeSection}
        onBookClick={() => setBookingOpen(true)}
      />

      <main>
        <HeroSection
          settings={data.settings}
          slides={data.carousel}
          rooms={data.rooms}
          bookingDraft={bookingDraft}
          onUpdateDraft={setBookingDraft}
          onOpenBookingModal={(draft) => {
            setBookingDraft(draft);
            setBookingOpen(true);
          }}
        />
        <RoomsSection
          rooms={data.rooms}
          settings={data.settings}
          onBookRoom={handleBookRoom}
        />
        <AmenitiesSection amenities={data.amenities} settings={data.settings} />
        <GallerySection items={data.gallery} />
        <ReviewsSection settings={data.settings} testimonials={data.testimonials} />
        <ContactSection settings={data.settings} />
      </main>

      <Footer settings={data.settings} />
      <FloatingWhatsApp whatsappNumber={data.settings.whatsappNumber} />

      <BookingModal
        open={bookingOpen}
        draft={bookingDraft}
        rooms={data.rooms}
        settings={data.settings}
        onClose={() => setBookingOpen(false)}
        onUpdateDraft={setBookingDraft}
      />
    </div>
  );
};
