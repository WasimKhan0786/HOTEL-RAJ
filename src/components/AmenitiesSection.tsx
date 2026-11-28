import React from 'react';
import { motion } from 'framer-motion';
import {
  AirVent,
  Car,
  Clock,
  ConciergeBell,
  ShieldCheck,
  Sparkles,
  Wifi,
  Zap,
} from 'lucide-react';
import type { Amenity, HotelSettings } from '@/types/hotel';

interface AmenitiesSectionProps {
  amenities: Amenity[];
  settings: HotelSettings;
}

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  ac: AirVent,
  wifi: Wifi,
  parking: Car,
  desk: Clock,
  housekeeping: Sparkles,
  service: ConciergeBell,
  power: Zap,
  security: ShieldCheck,
};

export const AmenitiesSection: React.FC<AmenitiesSectionProps> = ({ amenities, settings }) => {
  return (
    <section id="amenities" className="py-20 lg:py-24 bg-navy-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="inline-block text-xs uppercase tracking-[0.25em] font-semibold text-brass-300 mb-2.5">
              Exclusive Amenities
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-white leading-tight">
              Essential Comforts for Every Guest
            </h2>
            <p className="mt-3 text-stone-300 text-sm sm:text-base">
              Practical facilities thoughtfully maintained for business stays, rail travelers, and family guests in Mughalsarai.
            </p>
          </div>

          <div className="rounded-xl bg-navy-900 border border-white/10 px-5 py-3.5 text-xs sm:text-sm text-stone-200">
            <span className="text-brass-300 font-semibold block">Front Desk &amp; Timings</span>
            <span>
              {settings.frontDeskHours} • Check-in {settings.checkInTime} / Check-out {settings.checkOutTime}
            </span>
          </div>
        </div>

        {/* Highlight Banner for Core Icons: AC, Wi-Fi, Parking */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {[
            {
              icon: AirVent,
              title: 'Climate-Controlled AC',
              desc: 'Individually controlled air conditioning across guest rooms.',
            },
            {
              icon: Wifi,
              title: 'High-Speed Wi-Fi',
              desc: 'Complimentary wireless internet for work calls and travel planning.',
            },
            {
              icon: Car,
              title: 'On-Site Guest Parking',
              desc: 'Dedicated parking access directly adjacent to the hotel entrance.',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-2xl bg-navy-900/90 border border-brass-400/30 p-6 flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-xl bg-brass-400 text-navy-950 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-editorial text-xl font-semibold text-white">{feat.title}</h3>
                  <p className="mt-1 text-sm text-stone-300">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Full Amenities Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {amenities.map((item, idx) => {
            const Icon = ICON_MAP[item.iconKey] || Sparkles;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                className="rounded-2xl bg-navy-900/60 border border-white/10 p-5 hover:border-brass-400/45 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 text-brass-300 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] uppercase tracking-wider text-stone-400 font-medium">
                    {item.category}
                  </span>
                </div>
                <h3 className="font-editorial text-lg font-semibold text-white">{item.name}</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-stone-300 leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
