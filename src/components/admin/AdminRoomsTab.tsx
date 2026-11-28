import React, { useState } from 'react';
import { Edit3, ImagePlus, Plus, Trash2, Upload, X } from 'lucide-react';
import { api } from '@/lib/api';
import { formatINR } from '@/lib/whatsapp';
import type { RoomType } from '@/types/hotel';

interface AdminRoomsTabProps {
  rooms: RoomType[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

const EMPTY_FORM = {
  name: '',
  tagline: '',
  description: '',
  pricePerNight: '1800',
  isSampleRate: true,
  bedType: 'King Bed',
  maxAdults: 2,
  maxChildren: 1,
  roomSize: '250 sq. ft.',
  highlightsText: 'Split Air Conditioning, High-Speed Wi-Fi, Attached Bath, Daily Housekeeping',
  imageUrl: '/images/hero-deluxe-room.svg',
  isAvailable: true,
  sortOrder: 1,
};

export const AdminRoomsTab: React.FC<AdminRoomsTabProps> = ({ rooms, onRefresh, notify }) => {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<RoomType | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, sortOrder: rooms.length + 1 });
    setShowModal(true);
  };

  const openEdit = (room: RoomType) => {
    setEditing(room);
    setForm({
      name: room.name,
      tagline: room.tagline,
      description: room.description,
      pricePerNight: String(room.pricePerNight),
      isSampleRate: room.isSampleRate,
      bedType: room.bedType,
      maxAdults: room.maxAdults,
      maxChildren: room.maxChildren,
      roomSize: room.roomSize,
      highlightsText: room.highlights.join(', '),
      imageUrl: room.imageUrl,
      isAvailable: room.isAvailable,
      sortOrder: room.sortOrder,
    });
    setShowModal(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      setForm((prev) => ({ ...prev, imageUrl: res.url }));
      notify('Room photograph uploaded.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const rate = Number(form.pricePerNight);
    if (!form.name.trim() || !form.description.trim() || !Number.isFinite(rate) || rate < 0) {
      notify('Room name, description, and valid nightly rate are required.', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        tagline: form.tagline.trim(),
        description: form.description.trim(),
        pricePerNight: rate,
        isSampleRate: form.isSampleRate,
        bedType: form.bedType.trim(),
        maxAdults: Number(form.maxAdults),
        maxChildren: Number(form.maxChildren),
        roomSize: form.roomSize.trim(),
        highlights: form.highlightsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        imageUrl: form.imageUrl.trim(),
        isAvailable: form.isAvailable,
        sortOrder: Number(form.sortOrder),
      };
      if (editing) {
        await api.updateRoom(editing.id, payload);
        notify(`Updated "${payload.name}".`);
      } else {
        await api.createRoom(payload);
        notify(`Added "${payload.name}".`);
      }
      setShowModal(false);
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (room: RoomType) => {
    if (!window.confirm(`Delete room type "${room.name}"?`)) return;
    try {
      await api.deleteRoom(room.id);
      notify(`Deleted "${room.name}".`);
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Room Types &amp; Nightly Tariffs ({rooms.length})
          </h2>
          <p className="text-sm text-navy-600">
            Update room rates, bed configurations, room photos, and availability.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4 text-brass-300" />
          <span>Add Room Type</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="rounded-2xl bg-white border border-navy-100 overflow-hidden shadow-soft flex flex-col sm:flex-row"
          >
            <img
              src={room.imageUrl}
              alt={room.name}
              className="w-full sm:w-44 h-44 sm:h-auto object-cover shrink-0 bg-stone-200"
            />
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-editorial text-xl font-semibold text-navy-900">{room.name}</h3>
                    <p className="text-xs text-navy-500">
                      {room.bedType} • {room.roomSize} • Max {room.maxAdults}A/{room.maxChildren}C
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      room.isAvailable ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {room.isAvailable ? 'Active' : 'Hidden'}
                  </span>
                </div>
                <p className="mt-2 text-xs text-navy-600 line-clamp-2">{room.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between">
                <div>
                  <span className="font-editorial text-lg font-bold text-navy-900">
                    {formatINR(room.pricePerNight)}
                  </span>
                  <span className="text-[11px] text-navy-500 ml-1">
                    / night {room.isSampleRate ? '(Sample)' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(room)}
                    className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-navy-800"
                    aria-label={`Edit ${room.name}`}
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(room)}
                    className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                    aria-label={`Delete ${room.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-navy-100 p-6 sm:p-8 shadow-elevated">
            <div className="flex items-center justify-between pb-4 border-b border-stone-200">
              <h3 className="font-editorial text-2xl font-semibold text-navy-900">
                {editing ? `Edit Room: ${editing.name}` : 'Add Room Type'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-2 rounded-lg bg-stone-100 text-navy-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Room Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Nightly Rate (₹) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.pricePerNight}
                    onChange={(e) => setForm({ ...form, pricePerNight: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Bed Type
                  </label>
                  <input
                    type="text"
                    value={form.bedType}
                    onChange={(e) => setForm({ ...form, bedType: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Room Size
                  </label>
                  <input
                    type="text"
                    value={form.roomSize}
                    onChange={(e) => setForm({ ...form, roomSize: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Max Adults
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={form.maxAdults}
                    onChange={(e) => setForm({ ...form, maxAdults: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Tagline
                </label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Room Highlights (comma-separated)
                </label>
                <input
                  type="text"
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                />
              </div>

              <div className="rounded-xl bg-stone-50 border border-navy-200 p-4 space-y-3">
                <label className="block text-xs uppercase font-semibold text-navy-700">
                  Room Photograph
                </label>
                <div className="flex items-center gap-4">
                  <img
                    src={form.imageUrl}
                    alt="Room preview"
                    className="w-20 h-16 rounded-lg object-cover border border-navy-200"
                  />
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-navy-900 text-white text-xs font-semibold cursor-pointer">
                    {uploading ? <Upload className="w-3.5 h-3.5" /> : <ImagePlus className="w-3.5 h-3.5 text-brass-300" />}
                    <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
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
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-white border border-navy-200 text-xs"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-sm text-navy-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isSampleRate}
                    onChange={(e) => setForm({ ...form, isSampleRate: e.target.checked })}
                  />
                  <span>Show as Sample Tariff</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-navy-800 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
                  />
                  <span>Visible for Guests</span>
                </label>
              </div>

              <div className="pt-4 border-t border-stone-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-lg border border-navy-200 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-lg bg-navy-900 text-white text-sm font-semibold"
                >
                  {saving ? 'Saving...' : 'Save Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
