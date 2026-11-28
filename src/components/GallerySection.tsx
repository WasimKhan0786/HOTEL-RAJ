import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { GalleryCategory, GalleryItem } from '@/types/hotel';

interface GallerySectionProps {
  items: GalleryItem[];
}

const FILTERS: Array<'All' | GalleryCategory> = [
  'All',
  'Rooms & Suites',
  'Lobby & Reception',
  'Amenities & Comfort',
];

export const GallerySection: React.FC<GallerySectionProps> = ({ items }) => {
  const [selected, setSelected] = useState<'All' | GalleryCategory>('All');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const filtered = useMemo(() => {
    if (selected === 'All') return items;
    return items.filter((g) => g.category === selected);
  }, [items, selected]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') {
        setLightboxIdx((p) => (p === null ? null : (p + 1) % filtered.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIdx((p) => (p === null ? null : (p - 1 + filtered.length) % filtered.length));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, filtered.length]);

  const activeItem = lightboxIdx !== null ? filtered[lightboxIdx] : null;

  return (
    <section id="gallery" className="py-20 lg:py-24 bg-stone-100 border-y border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <span className="inline-block text-xs uppercase tracking-[0.25em] font-semibold text-brass-600 mb-2.5">
              Property Showcase
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-navy-900">
              Rooms, Lobby &amp; Facilities Gallery
            </h2>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {FILTERS.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelected(cat);
                  setLightboxIdx(null);
                }}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap border transition-colors ${
                  selected === cat
                    ? 'bg-navy-900 text-white border-navy-900'
                    : 'bg-white text-navy-700 border-navy-200 hover:border-navy-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item, idx) => (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.35, delay: idx * 0.04 }}
              onClick={() => setLightboxIdx(idx)}
              className="group relative aspect-[16/10] rounded-2xl overflow-hidden bg-navy-900 text-left border border-navy-100 shadow-soft cursor-pointer touch-manipulation pointer-events-auto"
            >
              <img
                src={item.imageUrl}
                alt={`${item.title} — ${item.category} at Hotel Raj`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none select-none"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950/90 via-navy-950/20 to-transparent pointer-events-none" />
              <span className="absolute top-3.5 right-3.5 w-9 h-9 rounded-lg bg-white/95 text-navy-900 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <Expand className="w-4 h-4" />
              </span>
              <div className="absolute bottom-4 left-4 right-4">
                <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-brass-300">
                  {item.category}
                </span>
                <h3 className="font-editorial text-lg font-semibold text-white mt-0.5">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="text-xs text-stone-200/90 mt-1 line-clamp-1">{item.caption}</p>
                )}
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {activeItem && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-navy-950/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Close gallery lightbox"
              className="absolute top-5 right-5 w-11 h-11 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
            {filtered.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx - 1 + filtered.length) % filtered.length);
                  }}
                  aria-label="Previous gallery image"
                  className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
                >
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((lightboxIdx + 1) % filtered.length);
                  }}
                  aria-label="Next gallery image"
                  className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 w-11 h-11 rounded-lg bg-white/15 hover:bg-white/25 text-white flex items-center justify-center"
                >
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
            <div onClick={(e) => e.stopPropagation()} className="max-w-4xl w-full flex flex-col items-center">
              <img
                src={activeItem.imageUrl}
                alt={activeItem.title}
                className="max-h-[72vh] w-auto rounded-2xl object-contain shadow-elevated"
              />
              <div className="mt-4 text-center">
                <span className="text-xs uppercase tracking-[0.2em] text-brass-300 font-semibold">
                  {activeItem.category} • {lightboxIdx + 1} / {filtered.length}
                </span>
                <h3 className="font-editorial text-2xl font-semibold text-white mt-1">
                  {activeItem.title}
                </h3>
                {activeItem.caption && (
                  <p className="text-sm text-stone-300 mt-1">{activeItem.caption}</p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
