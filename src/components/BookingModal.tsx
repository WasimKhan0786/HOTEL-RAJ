import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, MessageCircle, Phone, Users, X } from 'lucide-react';
import { api } from '@/lib/api';
import { buildWhatsAppBookingUrl, formatINR } from '@/lib/whatsapp';
import type { BookingDraft, HotelSettings, RoomType } from '@/types/hotel';

interface BookingModalProps {
  open: boolean;
  draft: BookingDraft;
  rooms: RoomType[];
  settings: HotelSettings;
  onClose: () => void;
  onUpdateDraft: (draft: BookingDraft) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  open,
  draft,
  rooms,
  settings,
  onClose,
  onUpdateDraft,
}) => {
  const [guestName, setGuestName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSuccessMsg('');
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const selectedRoom = rooms.find((r) => r.id === draft.roomTypeId) || null;
  const nights = Math.max(
    1,
    Math.round(
      (new Date(draft.checkOut).getTime() - new Date(draft.checkIn).getTime()) /
        (1000 * 60 * 60 * 24)
    ) || 1
  );
  const estimatedTotal = selectedRoom
    ? selectedRoom.pricePerNight * nights * draft.roomsCount
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (guestName.trim().length < 2) {
      setError('Please enter the primary guest full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.submitBooking({
        guestName: guestName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        roomTypeId: selectedRoom ? selectedRoom.id : null,
        roomName: selectedRoom ? selectedRoom.name : 'Any Available Room',
        checkIn: draft.checkIn,
        checkOut: draft.checkOut,
        adults: draft.adults,
        children: draft.children,
        roomsCount: draft.roomsCount,
        specialRequests: specialRequests.trim(),
      });
      setSuccessMsg(res.message);
      setGuestName('');
      setPhone('');
      setEmail('');
      setSpecialRequests('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white border border-navy-100 shadow-elevated p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-200">
              <div>
                <span className="text-xs uppercase tracking-[0.2em] font-semibold text-brass-600">
                  {settings.hotelName} • Direct Reservation Request
                </span>
                <h3
                  id="booking-modal-title"
                  className="font-editorial text-2xl font-semibold text-navy-900 mt-1"
                >
                  Confirm Stay Details
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking modal"
                className="p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-navy-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Stay Summary Card */}
            <div className="mt-5 rounded-xl bg-navy-50 border border-navy-100 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <Calendar className="w-4 h-4 text-brass-600 shrink-0" />
                <div>
                  <span className="text-navy-500 block">Dates ({nights} Night{nights > 1 ? 's' : ''})</span>
                  <strong className="text-navy-900">
                    {draft.checkIn} → {draft.checkOut}
                  </strong>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-brass-600 shrink-0" />
                <div>
                  <span className="text-navy-500 block">Occupancy</span>
                  <strong className="text-navy-900">
                    {draft.adults} Adult{draft.adults > 1 ? 's' : ''}, {draft.children} Child •{' '}
                    {draft.roomsCount} Room{draft.roomsCount > 1 ? 's' : ''}
                  </strong>
                </div>
              </div>
              <div>
                <span className="text-navy-500 block">Reference Estimate</span>
                <strong className="text-navy-900 text-sm">
                  {estimatedTotal ? `${formatINR(estimatedTotal)} (Sample)` : 'Confirm with Desk'}
                </strong>
              </div>
            </div>

            {successMsg && (
              <div className="mt-5 rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-emerald-900 text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">{successMsg}</p>
                  <p className="mt-1 text-xs text-emerald-800">
                    For immediate front-desk confirmation, you can also call {settings.phone} or tap WhatsApp below.
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-5 rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-sm text-rose-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Room Type
                </label>
                <select
                  value={draft.roomTypeId ?? ''}
                  onChange={(e) =>
                    onUpdateDraft({
                      ...draft,
                      roomTypeId: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                >
                  <option value="">Any Available AC Room</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} — {formatINR(r.pricePerNight)}/night{r.isSampleRate ? ' (Sample)' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Primary Guest Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Full name as per ID"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Mobile / WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit phone number"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Email Address (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="guest@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Arrival Time / Special Requests (Optional)
                </label>
                <textarea
                  rows={2}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="e.g., Early arrival near 10 AM, ground-floor preference, parking required"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                />
              </div>

              <div className="pt-3 flex flex-col sm:flex-row gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3.5 px-5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Submitting Request...' : 'Submit Booking Request'}
                </button>
                <a
                  href={buildWhatsAppBookingUrl(settings.whatsappNumber, {
                    room: selectedRoom,
                    checkIn: draft.checkIn,
                    checkOut: draft.checkOut,
                    nights,
                    adults: draft.adults,
                    children: draft.children,
                    roomsCount: draft.roomsCount,
                    guestName,
                    specialRequests,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#1E7E48] hover:bg-[#176438] text-white font-semibold text-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Book via WhatsApp</span>
                </a>
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-xl border border-navy-200 bg-stone-50 hover:bg-stone-100 text-navy-900 font-semibold text-sm"
                >
                  <Phone className="w-4 h-4 text-brass-600" />
                  <span>Call</span>
                </a>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
