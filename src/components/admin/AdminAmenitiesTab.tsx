import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { api } from '@/lib/api';
import type { Amenity } from '@/types/hotel';

interface AdminAmenitiesTabProps {
  amenities: Amenity[];
  onRefresh: () => Promise<void>;
  notify: (msg: string, type?: 'success' | 'error') => void;
}

const ICONS = [
  { key: 'ac', label: 'Air Conditioning' },
  { key: 'wifi', label: 'Wi-Fi' },
  { key: 'parking', label: 'Parking' },
  { key: 'desk', label: '24/7 Front Desk' },
  { key: 'housekeeping', label: 'Housekeeping' },
  { key: 'service', label: 'Room Service' },
  { key: 'power', label: 'Power Backup' },
  { key: 'security', label: 'Security' },
];

export const AdminAmenitiesTab: React.FC<AdminAmenitiesTabProps> = ({
  amenities,
  onRefresh,
  notify,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [iconKey, setIconKey] = useState('ac');
  const [category, setCategory] = useState<Amenity['category']>('Room Comfort');
  const [saving, setSaving] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await api.createAmenity({
        name: name.trim(),
        description: description.trim(),
        iconKey,
        category,
        isActive: true,
        sortOrder: amenities.length + 1,
      });
      notify(`Amenity "${name.trim()}" added.`);
      setShowModal(false);
      setName('');
      setDescription('');
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to add amenity.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (a: Amenity) => {
    try {
      await api.updateAmenity(a.id, { ...a, isActive: !a.isActive });
      notify(`${a.name} ${a.isActive ? 'hidden' : 'enabled'}.`);
      await onRefresh();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const handleDelete = async (a: Amenity) => {
    if (!window.confirm(`Delete amenity "${a.name}"?`)) return;
    try {
      await api.deleteAmenity(a.id);
      notify('Amenity removed.');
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
            Hotel Amenities ({amenities.length})
          </h2>
          <p className="text-sm text-navy-600">
            Manage air conditioning, Wi-Fi, parking, and guest service badges shown on the website.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-navy-900 text-white text-sm font-semibold"
        >
          <Plus className="w-4 h-4 text-brass-300" />
          <span>Add Amenity</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {amenities.map((a) => (
          <div
            key={a.id}
            className="rounded-2xl bg-white border border-navy-100 p-5 flex items-start justify-between gap-4 shadow-soft"
          >
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-editorial text-lg font-semibold text-navy-900">{a.name}</h3>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-stone-100 text-navy-600">
                  {a.category}
                </span>
              </div>
              <p className="text-xs text-navy-600 mt-1">{a.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => toggleActive(a)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                  a.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-navy-600'
                }`}
              >
                {a.isActive ? 'Active' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => handleDelete(a)}
                className="p-2 rounded-lg bg-rose-50 text-rose-700"
                aria-label={`Delete ${a.name}`}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-navy-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-navy-100 p-6 shadow-elevated">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200">
              <h3 className="font-editorial text-xl font-semibold text-navy-900">Add Amenity</h3>
              <button type="button" onClick={() => setShowModal(false)} className="p-1.5 rounded-lg bg-stone-100">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Amenity Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Icon
                  </label>
                  <select
                    value={iconKey}
                    onChange={(e) => setIconKey(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  >
                    {ICONS.map((i) => (
                      <option key={i.key} value={i.key}>
                        {i.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Group
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Amenity['category'])}
                    className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  >
                    <option value="Room Comfort">Room Comfort</option>
                    <option value="Connectivity & Parking">Connectivity &amp; Parking</option>
                    <option value="Guest Services">Guest Services</option>
                  </select>
                </div>
              </div>
              <div className="pt-3 flex justify-end gap-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 rounded-lg border border-navy-200 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="px-5 py-2 rounded-lg bg-navy-900 text-white text-sm font-semibold">
                  {saving ? 'Adding...' : 'Add Amenity'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
