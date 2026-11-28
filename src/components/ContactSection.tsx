import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
} from 'lucide-react';
import { api } from '@/lib/api';
import { buildWhatsAppGeneralUrl } from '@/lib/whatsapp';
import type { HotelSettings } from '@/types/hotel';

interface ContactSectionProps {
  settings: HotelSettings;
}

const SUBJECTS = [
  'Room Availability & Tariff Inquiry',
  'Group / Family Stay Reservation',
  'Early Check-In / Late Check-Out Request',
  'Corporate / Business Traveler Inquiry',
  'Directions & Parking Information',
];

export const ContactSection: React.FC<ContactSectionProps> = ({ settings }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(SUBJECTS[0]);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = 'Please enter your name (at least 2 characters).';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      next.phone = 'Please provide a valid 10-digit phone number.';
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Please enter a valid email address or leave blank.';
    }
    if (message.trim().length < 10) {
      next.message = 'Please share a brief inquiry (at least 10 characters).';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const res = await api.submitInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        subject,
        message: message.trim(),
      });
      setSubmitSuccess(res.message);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
      setErrors({});
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    settings.googleMapsEmbedQuery || settings.address
  )}&t=&z=16&ie=UTF8&iwloc=&output=embed`;

  return (
    <section id="location" className="py-20 lg:py-24 bg-stone-50 border-t border-stone-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="inline-block text-xs uppercase tracking-[0.25em] font-semibold text-brass-600 mb-2.5">
            Location &amp; Front Desk
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl font-semibold text-navy-900">
            Find {settings.hotelName} in Mughalsarai
          </h2>
          <p className="mt-3 text-navy-600 text-sm sm:text-base">
            {settings.locationHighlights}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Location Map Preview + Address + Timings */}
          <div className="lg:col-span-6 space-y-6">
            {/* Google Maps Preview Card */}
            <div className="rounded-2xl overflow-hidden border border-navy-100 bg-white shadow-soft">
              <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-editorial text-xl font-semibold text-navy-900">
                    Location Map Preview
                  </h3>
                  <p className="text-xs text-navy-500">
                    74JC+HWF, GT Road, LBS Katra, Mughalsarai, UP 232101
                  </p>
                </div>
                <a
                  href={settings.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5 text-brass-300" />
                  <span>Get Directions</span>
                </a>
              </div>
              <div className="aspect-[16/10] w-full bg-stone-200">
                <iframe
                  title="Hotel Raj Mughalsarai Location Map"
                  src={mapEmbedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>
            </div>

            {/* Contact Details Card */}
            <div className="rounded-2xl bg-white border border-navy-100 p-6 sm:p-7 shadow-soft space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-xl bg-navy-900 text-brass-300 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-editorial text-lg font-semibold text-navy-900">
                    Hotel Address
                  </h3>
                  <p className="mt-1 text-sm text-navy-700 leading-relaxed">{settings.address}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-stone-200">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-brass-600 mt-1 shrink-0" />
                  <div>
                    <span className="text-xs uppercase tracking-wider font-semibold text-navy-500">
                      Front Desk Phone
                    </span>
                    <a
                      href={`tel:${settings.phone}`}
                      className="block text-sm font-semibold text-navy-900 hover:text-brass-600 mt-0.5"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-brass-600 mt-1 shrink-0" />
                  <div>
                    <span className="text-xs uppercase tracking-wider font-semibold text-navy-500">
                      Reservations Email
                    </span>
                    <a
                      href={`mailto:${settings.email}`}
                      className="block text-sm font-semibold text-navy-900 hover:text-brass-600 mt-0.5 break-all"
                    >
                      {settings.email}
                    </a>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-stone-200 flex items-center justify-between gap-4 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-navy-700">
                  <Clock className="w-4 h-4 text-brass-600" />
                  <span>
                    Check-in <strong>{settings.checkInTime}</strong> • Check-out{' '}
                    <strong>{settings.checkOutTime}</strong>
                  </span>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    settings.hoursVerified
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-brass-100 text-brass-700'
                  }`}
                >
                  {settings.hoursVerified ? 'Verified Hours' : 'Confirm at Desk'}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <a
                  href={buildWhatsAppGeneralUrl(settings.whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1E7E48] hover:bg-[#176438] text-white font-semibold text-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Front Desk</span>
                </a>
                <a
                  href={`tel:${settings.phone}`}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-navy-200 bg-stone-50 hover:bg-stone-100 text-navy-900 font-semibold text-sm"
                >
                  <Phone className="w-4 h-4 text-brass-600" />
                  <span>Call {settings.phone}</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right: Front Desk Contact Form */}
          <div className="lg:col-span-6 rounded-2xl bg-white border border-navy-100 p-6 sm:p-9 shadow-elevated">
            <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-navy-900">
              Contact the Front Desk
            </h3>
            <p className="mt-2 text-sm text-navy-600">
              Need group bookings, corporate stays, or assistance reaching Hotel Raj from Pt. Deen Dayal Upadhyaya Junction? Send us a message.
            </p>

            {submitSuccess && (
              <div
                role="status"
                className="mt-6 rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-emerald-900 text-sm"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <span>{submitSuccess}</span>
              </div>
            )}

            {submitError && (
              <div
                role="alert"
                className="mt-6 rounded-xl bg-rose-50 border border-rose-200 p-4 text-sm text-rose-800"
              >
                {submitError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs uppercase tracking-wider font-semibold text-navy-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Guest full name"
                  className={`w-full px-4 py-3 rounded-xl bg-stone-50 border text-sm text-navy-900 focus:outline-none focus:ring-2 focus:ring-brass-300/40 ${
                    errors.name ? 'border-rose-400' : 'border-navy-200 focus:border-brass-500'
                  }`}
                />
                {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-phone" className="block text-xs uppercase tracking-wider font-semibold text-navy-700 mb-1.5">
                    Phone / WhatsApp *
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className={`w-full px-4 py-3 rounded-xl bg-stone-50 border text-sm text-navy-900 focus:outline-none focus:ring-2 focus:ring-brass-300/40 ${
                      errors.phone ? 'border-rose-400' : 'border-navy-200 focus:border-brass-500'
                    }`}
                  />
                  {errors.phone && <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs uppercase tracking-wider font-semibold text-navy-700 mb-1.5">
                    Email (Optional)
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="guest@example.com"
                    className={`w-full px-4 py-3 rounded-xl bg-stone-50 border text-sm text-navy-900 focus:outline-none focus:ring-2 focus:ring-brass-300/40 ${
                      errors.email ? 'border-rose-400' : 'border-navy-200 focus:border-brass-500'
                    }`}
                  />
                  {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-subject" className="block text-xs uppercase tracking-wider font-semibold text-navy-700 mb-1.5">
                  Inquiry Topic
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-navy-200 text-sm text-navy-900 focus:outline-none focus:border-brass-500"
                >
                  {SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs uppercase tracking-wider font-semibold text-navy-700 mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share preferred check-in dates, number of rooms, or travel questions..."
                  className={`w-full px-4 py-3 rounded-xl bg-stone-50 border text-sm text-navy-900 focus:outline-none focus:ring-2 focus:ring-brass-300/40 ${
                    errors.message ? 'border-rose-400' : 'border-navy-200 focus:border-brass-500'
                  }`}
                />
                {errors.message && <p className="mt-1 text-xs text-rose-600">{errors.message}</p>}
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-navy-900 hover:bg-navy-800 disabled:opacity-60 text-white font-semibold text-sm transition-colors shadow-soft"
              >
                <Send className="w-4 h-4 text-brass-300" />
                <span>{submitting ? 'Sending Inquiry...' : 'Send Message to Front Desk'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
