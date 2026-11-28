import React, { useState } from 'react';
import { ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { CarouselSlide, GalleryCategory, GalleryItem } from '@/types/hotel';

interface AdminGalleryTabProps {
  items: GalleryItem[];
  carousel: CarouselSlide[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

const GALLERY_CATEGORIES: GalleryCategory[] = [
  'Rooms & Suites',
  'Lobby & Reception',
  'Amenities & Comfort',
];

export const AdminGalleryTab: React.FC<AdminGalleryTabProps> = ({
  items,
  carousel,
  onRefresh,
  notify,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [targetType, setTargetType] = useState<'gallery' | 'carousel'>('gallery');
  const [title, setTitle] = useState('');
  const [galleryCat, setGalleryCat] = useState<GalleryCategory>('Rooms & Suites');
  const [slideCat, setSlideCat] = useState<CarouselSlide['category']>('Rooms');
  const [caption, setCaption] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/hero-deluxe-room.svg');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setImageUrl(res.url);
      notify('Photograph uploaded.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !imageUrl.trim()) return;
    setSaving(true);
    try {
      if (targetType === 'carousel') {
        await api.createCarouselSlide({
          category: slideCat,
          title: title.trim(),
          subtitle: caption.trim(),
          imageUrl: imageUrl.trim(),
          sortOrder: carousel.length + 1,
          isActive: true,
        });
        notify('Hero carousel slide added.');
      } else {
        await api.createGalleryItem({
          title: title.trim(),
          category: galleryCat,
          caption: caption.trim(),
          imageUrl: imageUrl.trim(),
          sortOrder: items.length + 1,
        });
        notify('Photo added to gallery.');
      }
      setShowModal(false);
      setTitle('');
      setCaption('');
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero Carousel Slides */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-navy-900">
              Hero Automatic Carousel Slides ({carousel.length})
            </h2>
            <p className="text-sm text-navy-600">
              Slides rotate automatically in the hero banner across Rooms, Lobby, and Amenities.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setTargetType('carousel');
              setShowModal(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4 text-brass-300" />
            <span>Add Hero Slide</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {carousel.map((slide) => (
            <div key={slide.id} className="rounded-2xl bg-white border border-navy-100 overflow-hidden shadow-soft">
              <img src={slide.imageUrl} alt={slide.title} className="w-full h-40 object-cover" />
              <div className="p-4 flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] uppercase font-semibold text-brass-600">{slide.category}</span>
                  <h3 className="font-editorial text-base font-semibold text-navy-900">{slide.title}</h3>
                  <p className="text-xs text-navy-600 mt-1 line-clamp-2">{slide.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Remove slide "${slide.title}"?`)) return;
                    await api.deleteCarouselSlide(slide.id);
                    notify('Carousel slide removed.');
                    await onRefresh();
                  }}
                  className="p-2 rounded-lg bg-rose-50 text-rose-700 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Property Gallery */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-navy-900">
              Property Photo Gallery ({items.length})
            </h2>
            <p className="text-sm text-navy-600">
              Upload photos of rooms, lobby, and parking/facilities for the Lightbox showcase.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setTargetType('gallery');
              setShowModal(true);
            }}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-navy-900 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4 text-brass-300" />
            <span>Add Gallery Photo</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div key={item.id} className="rounded-2xl bg-white border border-navy-100 overflow-hidden shadow-soft">
              <img src={item.imageUrl} alt={item.title} className="w-full h-44 object-cover" />
              <div className="p-4 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-semibold text-brass-600">
                    {item.category}
                  </span>
                  <h3 className="font-editorial text-lg font-semibold text-navy-900">{item.title}</h3>
                  {item.caption && <p className="text-xs text-navy-600 mt-1">{item.caption}</p>}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!window.confirm(`Remove "${item.title}"?`)) return;
                    await api.deleteGalleryItem(item.id);
                    notify('Gallery item removed.');
                    await onRefresh();
                  }}
                  className="p-2 rounded-lg bg-rose-50 text-rose-700 shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-navy-100 p-6 shadow-elevated">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <h3 className="font-editorial text-2xl font-semibold text-navy-900">
                {targetType === 'carousel' ? 'Add Hero Carousel Slide' : 'Add Gallery Photograph'}
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="p-2 rounded-lg bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Category
                </label>
                {targetType === 'carousel' ? (
                  <select
                    value={slideCat}
                    onChange={(e) => setSlideCat(e.target.value as CarouselSlide['category'])}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  >
                    <option value="Rooms">Rooms</option>
                    <option value="Lobby">Lobby</option>
                    <option value="Amenities">Amenities</option>
                  </select>
                ) : (
                  <select
                    value={galleryCat}
                    onChange={(e) => setGalleryCat(e.target.value as GalleryCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  >
                    {GALLERY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Caption / Subtitle
                </label>
                <input
                  type="text"
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                />
              </div>
              <div className="rounded-xl bg-stone-50 border border-navy-200 p-4 space-y-3">
                <div className="flex items-center gap-4">
                  <img src={imageUrl} alt="Preview" className="w-20 h-14 rounded-lg object-cover border border-navy-200" />
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold cursor-pointer">
                    {uploading ? <Upload className="w-3.5 h-3.5" /> : <ImagePlus className="w-3.5 h-3.5 text-brass-300" />}
                    <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-navy-200 text-xs"
                />
              </div>
              <div className="pt-3 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border border-navy-200 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold">
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
