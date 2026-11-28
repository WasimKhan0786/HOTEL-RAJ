import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ExternalLink, ShieldCheck, Star } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { HotelSettings, Testimonial } from '@/types/hotel';

interface ReviewsSectionProps {
  settings: HotelSettings;
  testimonials: Testimonial[];
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ settings, testimonials }) => {
  const { isAdmin } = useAuth();
  return (
    <section id="reviews" className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Google Maps Listing Card */}
          <div className="lg:col-span-5 rounded-2xl bg-navy-900 text-white p-7 sm:p-8 shadow-elevated">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-brass-300/30 text-brass-200 text-xs font-medium mb-5">
              <ShieldCheck className="w-3.5 h-3.5 text-brass-300" />
              <span>Transparent Guest Ratings</span>
            </div>

            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-white leading-tight">
              Guest Reviews &amp; Google Rating
            </h2>

            <div className="mt-6 rounded-xl bg-navy-950/75 border border-white/10 p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider text-brass-300 font-semibold">
                    Google Maps Listing
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="font-editorial text-4xl font-bold text-white">
                      {settings.googleRating}
                    </span>
                    <span className="text-sm text-stone-300">/ 5.0</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center justify-end gap-1 text-brass-300">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-4 h-4 ${
                          n <= Math.round(Number(settings.googleRating))
                            ? 'fill-brass-400 text-brass-400'
                            : 'text-navy-600'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-stone-300">
                    {settings.googleReviewCount}+ Google reviews
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs text-stone-300 leading-relaxed">
                Explore authentic traveler feedback directly on Google Maps or read verified stay testimonials published by Hotel Raj management.
              </p>
            </div>

            <div className="mt-6">
              <a
                href={settings.googleReviewsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-brass-400 hover:bg-brass-300 text-navy-950 font-semibold text-sm shadow-brass transition-colors"
              >
                <span>View Google Reviews</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Verified Guest Reviews */}
          <div className="lg:col-span-7">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <span className="text-xs uppercase tracking-[0.22em] font-semibold text-brass-600">
                  Verified Stays
                </span>
                <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900 mt-1">
                  Guest Testimonials
                </h3>
              </div>
              <span className="text-xs font-medium text-navy-500">
                {testimonials.length} verified guest {testimonials.length === 1 ? 'review' : 'reviews'}
              </span>
            </div>

            {testimonials.length === 0 ? (
              <div className="rounded-2xl bg-stone-50 border border-navy-100 p-8 shadow-soft">
                <h4 className="font-editorial text-2xl font-semibold text-navy-900">
                  Verified Guest Reviews Published Here
                </h4>
                <p className="mt-2 text-sm sm:text-base text-navy-600 leading-relaxed">
                  We publish only verified stay feedback curated by Hotel Raj management—never fabricated testimonials. Guests can read full public feedback directly on Google Maps, or management can publish verified stay reviews in the Admin Portal.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={settings.googleReviewsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-semibold"
                  >
                    <span>Open Google Listing</span>
                    <ExternalLink className="w-3.5 h-3.5 text-brass-300" />
                  </a>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-navy-200 bg-white hover:bg-stone-100 text-navy-800 text-xs sm:text-sm font-medium"
                    >
                      <span>Manage Verified Reviews</span>
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {testimonials.map((t, idx) => (
                  <motion.article
                    key={t.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: idx * 0.05 }}
                    className="rounded-2xl bg-stone-50 border border-navy-100 p-6 shadow-soft flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-0.5 text-brass-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < t.rating ? 'fill-brass-500 text-brass-500' : 'text-stone-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-brass-100 text-brass-700 text-[11px] font-semibold">
                          <ShieldCheck className="w-3 h-3" />
                          Verified Stay
                        </span>
                      </div>
                      <p className="text-sm text-navy-700 leading-relaxed italic">“{t.quote}”</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-stone-200 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-semibold text-navy-900">{t.guestName}</p>
                        <p className="text-navy-500">
                          {t.roomStayed} • {t.originCity}
                        </p>
                      </div>
                      <span className="text-navy-400">{t.stayDate}</span>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
