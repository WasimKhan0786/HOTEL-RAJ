import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '@/lib/api';
import type { HotelSettings } from '@/types/hotel';

interface AdminSettingsTabProps {
  settings: HotelSettings;
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  settings,
  onRefresh,
  notify,
}) => {
  const [form, setForm] = useState<HotelSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updateSettings(form);
      notify('Hotel settings, check-in timings, and contact details updated.');
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-navy-900">
            Hotel Contact, Check-In Hours &amp; Details
          </h2>
          <p className="text-sm text-navy-600">Updates apply immediately across the public Hotel Raj site.</p>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
        >
          <Save className="w-4 h-4 text-brass-300" />
          <span>{saving ? 'Saving...' : 'Save Settings'}</span>
        </button>
      </div>

      <div className="rounded-2xl bg-white border border-navy-100 p-6 space-y-4 shadow-soft">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Hotel Name</label>
            <input type="text" value={form.hotelName} onChange={(e) => setForm({ ...form, hotelName: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Phone Number</label>
            <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">WhatsApp Number</label>
            <input type="text" value={form.whatsappNumber} onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Full Address</label>
          <input type="text" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Check-In Time</label>
            <input type="text" value={form.checkInTime} onChange={(e) => setForm({ ...form, checkInTime: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Check-Out Time</label>
            <input type="text" value={form.checkOutTime} onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Front Desk Hours</label>
            <input type="text" value={form.frontDeskHours} onChange={(e) => setForm({ ...form, frontDeskHours: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-navy-800 cursor-pointer">
          <input type="checkbox" checked={form.hoursVerified} onChange={(e) => setForm({ ...form, hoursVerified: e.target.checked })} />
          <span>Mark Check-in/Check-out &amp; Desk Hours as Verified</span>
        </label>

        <div>
          <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Hero Tagline</label>
          <input type="text" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">About Hotel Summary</label>
          <textarea rows={2} value={form.aboutSummary} onChange={(e) => setForm({ ...form, aboutSummary: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
        </div>
        <div>
          <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">Google Reviews URL</label>
          <input type="url" value={form.googleReviewsUrl} onChange={(e) => setForm({ ...form, googleReviewsUrl: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm" />
        </div>
      </div>
    </form>
  );
};
