import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Lock, MapPin, MessageCircle, Navigation, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '@/context/AuthContext';
import { buildWhatsAppGeneralUrl } from '@/lib/whatsapp';
import type { HotelSettings } from '@/types/hotel';

interface FooterProps {
  settings: HotelSettings;
}

export const Footer: React.FC<FooterProps> = ({ settings }) => {
  const { isAdmin } = useAuth();
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="bg-navy-950 text-stone-200 pt-16 pb-10 border-t border-brass-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-navy-800">
          <div className="lg:col-span-4 space-y-4">
            <BrandLogo variant="light" size="md" />
            <p className="text-sm text-stone-300 leading-relaxed max-w-sm">
              Welcoming accommodation on GT Road, LBS Katra in Pandit Deen Dayal Upadhyaya Nagar, Mughalsarai—offering clean AC rooms, Wi-Fi, and on-site parking.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={buildWhatsAppGeneralUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp Hotel Raj Desk"
                className="w-10 h-10 rounded-lg bg-navy-900 hover:bg-brass-400 hover:text-navy-950 border border-navy-700 flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={settings.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Directions to Hotel Raj"
                className="w-10 h-10 rounded-lg bg-navy-900 hover:bg-brass-400 hover:text-navy-950 border border-navy-700 flex items-center justify-center transition-colors"
              >
                <Navigation className="w-4 h-4" />
              </a>
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Hotel Raj Instagram"
                  className="w-10 h-10 rounded-lg bg-navy-900 hover:bg-brass-400 hover:text-navy-950 border border-navy-700 flex items-center justify-center transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Hotel Raj Facebook"
                  className="w-10 h-10 rounded-lg bg-navy-900 hover:bg-brass-400 hover:text-navy-950 border border-navy-700 flex items-center justify-center transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <h4 className="font-editorial text-lg font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              {[
                { id: 'home', label: 'Home & Booking' },
                { id: 'rooms', label: 'Rooms & Suites' },
                { id: 'amenities', label: 'Exclusive Amenities' },
                { id: 'gallery', label: 'Photo Gallery' },
                { id: 'reviews', label: 'Guest Reviews' },
                { id: 'location', label: 'Location & Contact' },
              ].map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollTo(link.id);
                    }}
                    className="text-stone-300 hover:text-brass-300 transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <h4 className="font-editorial text-lg font-semibold text-white">Hotel Contact</h4>
            <div className="space-y-3 text-sm text-stone-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brass-300 shrink-0 mt-1" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-brass-300 shrink-0" />
                <a href={`tel:${settings.phone}`} className="hover:text-brass-300 font-medium">
                  {settings.phone}
                </a>
              </div>
            </div>
            <div className="pt-1 flex flex-wrap gap-3">
              <a
                href={buildWhatsAppGeneralUrl(settings.whatsappNumber)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brass-400 hover:bg-brass-300 text-navy-950 font-semibold text-xs transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Front Desk</span>
              </a>
              <a
                href={settings.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-navy-700 hover:border-brass-400 text-stone-100 font-medium text-xs transition-colors"
              >
                <Navigation className="w-3.5 h-3.5 text-brass-300" />
                <span>Google Maps</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-400">
          <p>
            © {new Date().getFullYear()} {settings.hotelName}. Pandit Deen Dayal Upadhyaya Nagar, Mughalsarai.
          </p>
          {isAdmin ? (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 text-stone-300 hover:text-brass-300 transition-colors"
            >
              <Lock className="w-3 h-3" />
              <span>Admin Panel</span>
            </Link>
          ) : (
            <span>74JC+HWF • GT Road, LBS Katra</span>
          )}
        </div>
      </div>
    </footer>
  );
};
