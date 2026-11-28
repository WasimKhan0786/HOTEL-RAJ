import React, { useState } from 'react';
import { CheckCircle2, Edit3, Plus, ShieldCheck, Star, Trash2, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { Testimonial } from '@/types/hotel';

interface AdminTestimonialsTabProps {
  testimonials: Testimonial[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

export const AdminTestimonialsTab: React.FC<AdminTestimonialsTabProps> = ({
  testimonials,
  onRefresh,
  notify,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<Testimonial | null>(null);
  const [guestName, setGuestName] = useState('');
  const [originCity, setOriginCity] = useState('Varanasi');
  const [roomStayed, setRoomStayed] = useState('Deluxe King Room');
  const [rating, setRating] = useState(5);
  const [quote, setQuote] = useState('');
  const [isVerified, setIsVerified] = useState(true);
  const [stayDate, setStayDate] = useState(new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setGuestName('');
    setOriginCity('Varanasi');
    setRoomStayed('Deluxe King Room');
    setRating(5);
    setQuote('');
    setIsVerified(true);
    setStayDate(new Date().toISOString().slice(0, 10));
    setShowModal(true);
  };

  const openEdit = (t: Testimonial) => {
    setEditing(t);
    setGuestName(t.guestName);
    setOriginCity(t.originCity);
    setRoomStayed(t.roomStayed);
    setRating(t.rating);
    setQuote(t.quote);
    setIsVerified(t.isVerified);
    setStayDate(t.stayDate);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !quote.trim()) return;
    setSaving(true);
    try {
      const payload = {
        guestName: guestName.trim(),
        originCity: originCity.trim(),
        roomStayed: roomStayed.trim(),
        rating: Number(rating),
        quote: quote.trim(),
        isVerified,
        stayDate,
      };
      if (editing) {
        await api.updateTestimonial(editing.id, payload);
        notify('Guest review updated.');
      } else {
        await api.createTestimonial(payload);
        notify('Guest review saved.');
      }
      setShowModal(false);
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleVerify = async (t: Testimonial) => {
    await api.updateTestimonial(t.id, { ...t, isVerified: !t.isVerified });
    notify(t.isVerified ? 'Unpublished review.' : 'Published verified guest review.');
    await onRefresh();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Guest Reviews ({testimonials.length})
          </h2>
          <p className="text-sm text-navy-600">
            Verify and publish authentic stay reviews from Hotel Raj guests.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-navy-900 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4 text-brass-300" />
          <span>Add Verified Guest Review</span>
        </button>
      </div>

      {testimonials.length === 0 ? (
        <div className="rounded-2xl bg-white border border-navy-100 p-10 text-center">
          <p className="font-editorial text-xl text-navy-900">No guest reviews added yet</p>
          <p className="text-sm text-navy-600 mt-1">
            Only verified real guest feedback added here will display in the Guest Reviews section.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {testimonials.map((t) => (
            <div key={t.id} className="rounded-2xl bg-white border border-navy-100 p-5 shadow-soft flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-brass-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < t.rating ? 'fill-brass-500' : 'text-stone-300'}`} />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleVerify(t)}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${
                      t.isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-navy-600'
                    }`}
                  >
                    {t.isVerified ? <ShieldCheck className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    <span>{t.isVerified ? 'Published' : 'Draft'}</span>
                  </button>
                </div>
                <p className="mt-3 text-sm text-navy-700 italic">“{t.quote}”</p>
              </div>
              <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-2">
                <div className="text-xs">
                  <p className="font-semibold text-navy-900">{t.guestName}</p>
                  <p className="text-navy-500">
                    {t.roomStayed} • {t.originCity} • {t.stayDate}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => openEdit(t)} className="p-2 rounded-lg bg-stone-100 text-navy-800">
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete review by ${t.guestName}?`)) return;
                      await api.deleteTestimonial(t.id);
                      notify('Review deleted.');
                      await onRefresh();
                    }}
                    className="p-2 rounded-lg bg-rose-50 text-rose-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white border border-navy-100 p-6 shadow-elevated">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="font-editorial text-2xl font-semibold text-navy-900">
                {editing ? 'Edit Guest Review' : 'Add Guest Review'}
              </h3>
              <button type="button" onClick={() => setShowModal(false)} className="p-1.5 rounded-lg bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Guest Name *</label>
                  <input type="text" required value={guestName} onChange={(e) => setGuestName(e.target.value)} className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">City</label>
                  <input type="text" value={originCity} onChange={(e) => setOriginCity(e.target.value)} className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Room Stayed</label>
                  <input type="text" value={roomStayed} onChange={(e) => setRoomStayed(e.target.value)} className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Rating</label>
                  <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm">
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n} Stars</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Review Quote *</label>
                <textarea rows={3} required value={quote} onChange={(e) => setQuote(e.target.value)} className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
              </div>
              <div className="flex items-center justify-between">
                <input type="date" value={stayDate} onChange={(e) => setStayDate(e.target.value)} className="px-3 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
                <label className="inline-flex items-center gap-2 text-sm text-navy-800 cursor-pointer">
                  <input type="checkbox" checked={isVerified} onChange={(e) => setIsVerified(e.target.checked)} />
                  <span>Verified Guest Review</span>
                </label>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border border-navy-200 text-sm">Cancel</button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold">
                  {saving ? 'Saving...' : 'Save Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
