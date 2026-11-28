import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BedDouble, Check, Eye, Info, Maximize2, Users, X } from 'lucide-react';
import { formatINR } from '@/lib/whatsapp';
import type { HotelSettings, RoomType } from '@/types/hotel';

interface RoomsSectionProps {
  rooms: RoomType[];
  settings: HotelSettings;
  onBookRoom: (room: RoomType) => void;
}

export const RoomsSection: React.FC<RoomsSectionProps> = ({ rooms, settings, onBookRoom }) => {
  const [selectedRoom, setSelectedRoom] = useState<RoomType | null>(null);

  return (
    <section id="rooms" className="py-20 lg:py-24 bg-stone-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <span className="inline-block text-xs uppercase tracking-[0.25em] font-semibold text-brass-600 mb-2.5">
              Accommodations
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-navy-900 leading-tight">
              Rooms &amp; Suites Designed for Restful Stays
            </h2>
            <p className="mt-3 text-navy-600 text-sm sm:text-base">
              {settings.aboutSummary}
            </p>
          </div>
        </div>

        {/* Tariff Notice */}
        <div className="mb-8 rounded-xl bg-navy-50 border border-navy-100 px-4 py-3 flex items-start sm:items-center gap-3 text-xs sm:text-sm text-navy-700">
          <Info className="w-4 h-4 text-brass-600 shrink-0 mt-0.5 sm:mt-0" />
          <span>{settings.tariffNote}</span>
        </div>

        {/* Room Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {rooms.map((room, idx) => (
            <motion.article
              key={room.id}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="group rounded-2xl bg-white border border-navy-100 overflow-hidden shadow-soft hover:shadow-elevated hover:border-brass-400/70 transition-all flex flex-col"
            >
              <div
                className="relative aspect-[16/10] overflow-hidden cursor-pointer bg-stone-200"
                onClick={() => setSelectedRoom(room)}
              >
                <img
                  src={room.imageUrl}
                  alt={`${room.name} interior at Hotel Raj Mughalsarai`}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none select-none"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-transparent pointer-events-none" />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedRoom(room);
                  }}
                  aria-label={`View details for ${room.name}`}
                  className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-white/95 text-navy-900 flex items-center justify-center shadow-soft hover:bg-brass-300 transition-colors z-10 cursor-pointer pointer-events-auto touch-manipulation"
                >
                  <Eye className="w-4 h-4" />
                </button>
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-brass-300 font-semibold">
                      {room.bedType} • {room.roomSize}
                    </span>
                    <h3 className="font-editorial text-2xl font-semibold text-white">
                      {room.name}
                    </h3>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xl font-editorial font-bold text-white">
                      {formatINR(room.pricePerNight)}
                    </span>
                    <span className="block text-[11px] text-stone-200">
                      per night {room.isSampleRate ? '• Sample' : ''}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-brass-700">{room.tagline}</p>
                  <p className="mt-2 text-sm text-navy-600 leading-relaxed">{room.description}</p>

                  {/* Room Meta Pills */}
                  <div className="mt-4 flex flex-wrap gap-2 text-xs text-navy-700">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-stone-100 border border-stone-200">
                      <Users className="w-3.5 h-3.5 text-brass-600" />
                      Up to {room.maxAdults} Adults{room.maxChildren > 0 ? `, ${room.maxChildren} Child` : ''}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-stone-100 border border-stone-200">
                      <BedDouble className="w-3.5 h-3.5 text-brass-600" />
                      {room.bedType}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-stone-100 border border-stone-200">
                      <Maximize2 className="w-3.5 h-3.5 text-brass-600" />
                      {room.roomSize}
                    </span>
                  </div>

                  {/* Highlights */}
                  <div className="mt-4 grid grid-cols-2 gap-1.5 text-xs text-navy-700">
                    {room.highlights.slice(0, 4).map((h) => (
                      <div key={h} className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span className="truncate">{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedRoom(room)}
                    className="px-4 py-2.5 rounded-lg border border-navy-200 text-xs sm:text-sm font-semibold text-navy-800 hover:bg-stone-100 transition-colors cursor-pointer touch-manipulation pointer-events-auto"
                  >
                    Room Details
                  </button>
                  <button
                    type="button"
                    onClick={() => onBookRoom(room)}
                    className="px-6 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs sm:text-sm font-semibold shadow-soft transition-colors cursor-pointer touch-manipulation pointer-events-auto active:scale-95"
                  >
                    Reserve This Room
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Room Detail Popup */}
      <AnimatePresence>
        {selectedRoom && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedRoom(null)}
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-navy-100 shadow-elevated overflow-hidden"
            >
              <div className="relative h-64 sm:h-72">
                <img
                  src={selectedRoom.imageUrl}
                  alt={selectedRoom.name}
                  className="w-full h-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setSelectedRoom(null)}
                  aria-label="Close room details"
                  className="absolute top-4 right-4 p-2 rounded-lg bg-white/95 text-navy-900 shadow-soft"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-wider font-semibold text-brass-600">
                      {selectedRoom.bedType} • {selectedRoom.roomSize}
                    </span>
                    <h3 className="font-editorial text-3xl font-semibold text-navy-900 mt-1">
                      {selectedRoom.name}
                    </h3>
                  </div>
                  <div className="text-right">
                    <span className="text-2xl font-editorial font-bold text-navy-900">
                      {formatINR(selectedRoom.pricePerNight)}
                    </span>
                    <span className="block text-xs text-navy-500">
                      per night {selectedRoom.isSampleRate ? '(Sample Rate)' : ''}
                    </span>
                  </div>
                </div>
                <p className="mt-4 text-sm sm:text-base text-navy-700 leading-relaxed">
                  {selectedRoom.description}
                </p>
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedRoom.highlights.map((item) => (
                    <div
                      key={item}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-stone-50 border border-stone-200 text-xs font-medium text-navy-800"
                    >
                      <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-7 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setSelectedRoom(null)}
                    className="px-5 py-2.5 rounded-lg border border-navy-200 text-sm font-medium text-navy-700"
                  >
                    Close
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const room = selectedRoom;
                      setSelectedRoom(null);
                      onBookRoom(room);
                    }}
                    className="px-6 py-2.5 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
                  >
                    Proceed to Book
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
