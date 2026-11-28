import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  BedDouble,
  CalendarCheck,
  CheckCircle2,
  Image,
  Inbox,
  KeyRound,
  LayoutDashboard,
  LogOut,
  MessageCircle,
  MessageSquareQuote,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { buildWhatsAppGeneralUrl } from '@/lib/whatsapp';
import type {
  AdminDashboardPayload,
  BookingRequest,
  ContactInquiry,
  UserRole,
} from '@/types/hotel';
import { BrandLogo } from '@/components/BrandLogo';
import { LoadingScreen } from '@/components/LoadingScreen';
import { AdminRoomsTab } from '@/components/admin/AdminRoomsTab';
import { AdminAmenitiesTab } from '@/components/admin/AdminAmenitiesTab';
import { AdminGalleryTab } from '@/components/admin/AdminGalleryTab';
import { AdminTestimonialsTab } from '@/components/admin/AdminTestimonialsTab';
import { AdminSettingsTab } from '@/components/admin/AdminSettingsTab';

type TabId = 'overview' | 'rooms' | 'amenities' | 'gallery' | 'reviews' | 'settings' | 'security';

export const AdminPage: React.FC = () => {
  const { logout, refreshAuth } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState<AdminDashboardPayload | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPass, setChangingPass] = useState(false);

  // User RBAC creation state
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('staff');
  const [creatingUser, setCreatingUser] = useState(false);

  useEffect(() => {
    document.title = 'Hotel Raj | Administrator Panel';
  }, []);

  const notify = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.fetchAdminDashboard();
      setDashboard(res);
    } catch {
      await refreshAuth();
    } finally {
      setLoading(false);
    }
  }, [refreshAuth]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const handleBookingStatus = async (b: BookingRequest, status: BookingRequest['status']) => {
    await api.updateBookingStatus(b.id, status);
    notify(`Booking #${b.id} marked ${status}.`);
    await loadDashboard();
  };

  const handleInquiryStatus = async (inq: ContactInquiry, status: ContactInquiry['status']) => {
    await api.updateInquiryStatus(inq.id, status);
    notify('Inquiry updated.');
    await loadDashboard();
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      notify('New password must be at least 8 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      notify('Passwords do not match.', 'error');
      return;
    }
    setChangingPass(true);
    try {
      await api.changePassword(currentPassword, newPassword);
      notify('Password updated.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      await loadDashboard();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to change password.', 'error');
    } finally {
      setChangingPass(false);
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    try {
      await api.createUser({
        name: newUserName.trim(),
        email: newUserEmail.trim(),
        password: newUserPass,
        role: newUserRole,
      });
      notify(`Created ${newUserRole} account for ${newUserEmail.trim()}.`);
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPass('');
      setNewUserRole('staff');
      await loadDashboard();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create user.', 'error');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleRoleChange = async (id: number, role: UserRole) => {
    try {
      await api.updateUserRole(id, role);
      notify(`Updated user role to ${role}.`);
      await loadDashboard();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update role.', 'error');
    }
  };

  const handleDeleteUser = async (id: number, emailAddr: string) => {
    if (!window.confirm(`Remove user account ${emailAddr}?`)) return;
    try {
      await api.deleteUser(id);
      notify(`Deleted account ${emailAddr}.`);
      await loadDashboard();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete user.', 'error');
    }
  };

  if (loading || !dashboard) return <LoadingScreen />;

  const tabs: Array<{ id: TabId; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: 'Reservations & Inquiries', icon: LayoutDashboard },
    { id: 'rooms', label: 'Rooms & Rates', icon: BedDouble },
    { id: 'amenities', label: 'Amenities', icon: Sparkles },
    { id: 'gallery', label: 'Carousel & Gallery', icon: Image },
    { id: 'reviews', label: 'Guest Reviews', icon: MessageSquareQuote },
    { id: 'settings', label: 'Hotel Info & Hours', icon: Settings },
    { id: 'security', label: 'Security & Roles', icon: KeyRound },
  ];

  const pendingBookingsCount = dashboard.bookings.filter((b) => b.status === 'pending').length;

  return (
    <div className="min-h-screen bg-stone-100 text-navy-900">
      <header className="sticky top-0 z-30 bg-navy-950 text-white border-b border-brass-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo variant="light" size="sm" />
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brass-400/15 border border-brass-400/30 text-brass-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin ({dashboard.admin.role})</span>
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-medium border border-navy-700"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Hotel Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5 text-brass-300" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {toast && (
        <div
          role="status"
          className={`fixed bottom-5 right-5 z-50 px-5 py-3.5 rounded-xl shadow-elevated text-sm font-medium flex items-center gap-2.5 ${
            toast.type === 'error'
              ? 'bg-rose-900 text-white'
              : 'bg-navy-950 text-white border border-brass-400/40'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-brass-300 shrink-0" />
          <span>{toast.msg}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {dashboard.admin.isDefaultPassword && (
          <div className="mb-6 rounded-xl bg-amber-50 border border-amber-300 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-950">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <span className="text-xs sm:text-sm">
                <strong>Security Notice:</strong> You are using the initial setup password. Please change it under Security &amp; Roles.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('security')}
              className="self-start sm:self-center px-4 py-2 rounded-lg bg-amber-900 text-white text-xs font-semibold"
            >
              Change Password
            </button>
          </div>
        )}

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-6 border-b border-stone-300">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-navy-900 text-white shadow-soft'
                    : 'bg-white text-navy-700 border border-navy-100 hover:border-navy-300'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-brass-300' : 'text-brass-600'}`} />
                <span>{tab.label}</span>
                {tab.id === 'overview' && pendingBookingsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-brass-400 text-navy-950 text-[10px] font-bold">
                    {pendingBookingsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl bg-white border border-navy-100 p-5 shadow-soft">
                <span className="text-xs uppercase font-semibold text-navy-500">Room Types</span>
                <p className="mt-2 font-editorial text-3xl font-bold text-navy-900">
                  {dashboard.rooms.length}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-navy-100 p-5 shadow-soft">
                <span className="text-xs uppercase font-semibold text-navy-500">
                  Booking Requests
                </span>
                <p className="mt-2 font-editorial text-3xl font-bold text-navy-900">
                  {dashboard.bookings.length}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-navy-100 p-5 shadow-soft">
                <span className="text-xs uppercase font-semibold text-navy-500">Amenities</span>
                <p className="mt-2 font-editorial text-3xl font-bold text-navy-900">
                  {dashboard.amenities.length}
                </p>
              </div>
              <div className="rounded-2xl bg-white border border-navy-100 p-5 shadow-soft">
                <span className="text-xs uppercase font-semibold text-navy-500">Desk Inquiries</span>
                <p className="mt-2 font-editorial text-3xl font-bold text-navy-900">
                  {dashboard.inquiries.length}
                </p>
              </div>
            </div>

            {/* Bookings Table */}
            <div className="rounded-2xl bg-white border border-navy-100 p-6 shadow-soft">
              <div className="flex items-center gap-2.5 mb-4">
                <CalendarCheck className="w-5 h-5 text-brass-600" />
                <h2 className="font-editorial text-2xl font-semibold text-navy-900">
                  Room Booking Requests
                </h2>
              </div>
              {dashboard.bookings.length === 0 ? (
                <p className="text-sm text-navy-600 py-5 text-center">
                  No booking requests submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {dashboard.bookings.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-xl bg-stone-50 border border-stone-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-navy-900">
                            #{b.id} — {b.guestName}
                          </h3>
                          <span className="px-2.5 py-0.5 rounded-full bg-navy-100 text-navy-800 text-xs font-medium">
                            {b.roomName}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-brass-100 text-brass-700 text-xs font-semibold capitalize">
                            {b.status}
                          </span>
                        </div>
                        <p className="text-xs text-navy-600">
                          {b.checkIn} → {b.checkOut} ({b.nights}N) • {b.adults}A, {b.children}C •{' '}
                          {b.roomsCount} Rm • Phone: {b.phone}
                        </p>
                        {b.specialRequests && (
                          <p className="text-xs text-navy-700 italic">Note: {b.specialRequests}</p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <a
                          href={buildWhatsAppGeneralUrl(
                            b.phone,
                            `Hello ${b.guestName}, regarding your stay request (#${b.id}) at Hotel Raj from ${b.checkIn} to ${b.checkOut}.`
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E7E48] text-white text-xs font-semibold"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>WhatsApp</span>
                        </a>
                        <select
                          value={b.status}
                          onChange={(e) =>
                            handleBookingStatus(b, e.target.value as BookingRequest['status'])
                          }
                          className="px-3 py-1.5 rounded-lg bg-white border border-navy-200 text-xs font-medium"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="completed">Completed</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            if (!window.confirm(`Delete booking #${b.id}?`)) return;
                            await api.deleteBooking(b.id);
                            notify('Booking deleted.');
                            await loadDashboard();
                          }}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Inquiries */}
            <div className="rounded-2xl bg-white border border-navy-100 p-6 shadow-soft">
              <div className="flex items-center gap-2.5 mb-4">
                <Inbox className="w-5 h-5 text-brass-600" />
                <h2 className="font-editorial text-2xl font-semibold text-navy-900">
                  Front Desk Inquiries
                </h2>
              </div>
              {dashboard.inquiries.length === 0 ? (
                <p className="text-sm text-navy-600 py-5 text-center">
                  No front desk messages yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {dashboard.inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-xl bg-stone-50 border border-stone-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-navy-900">{inq.name}</h3>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-navy-100 text-navy-800">
                            {inq.subject}
                          </span>
                        </div>
                        <p className="text-xs text-navy-500 mt-0.5">
                          Phone: {inq.phone} {inq.email ? `• ${inq.email}` : ''}
                        </p>
                        <p className="text-sm text-navy-700 mt-1">{inq.message}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={inq.status}
                          onChange={(e) =>
                            handleInquiryStatus(inq, e.target.value as ContactInquiry['status'])
                          }
                          className="px-3 py-1.5 rounded-lg bg-white border border-navy-200 text-xs font-medium"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="resolved">Resolved</option>
                        </select>
                        <button
                          type="button"
                          onClick={async () => {
                            await api.deleteInquiry(inq.id);
                            notify('Inquiry removed.');
                            await loadDashboard();
                          }}
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'rooms' && (
          <AdminRoomsTab rooms={dashboard.rooms} onRefresh={loadDashboard} notify={notify} />
        )}

        {activeTab === 'amenities' && (
          <AdminAmenitiesTab
            amenities={dashboard.amenities}
            onRefresh={loadDashboard}
            notify={notify}
          />
        )}

        {activeTab === 'gallery' && (
          <AdminGalleryTab
            items={dashboard.gallery}
            carousel={dashboard.carousel}
            onRefresh={loadDashboard}
            notify={notify}
          />
        )}

        {activeTab === 'reviews' && (
          <AdminTestimonialsTab
            testimonials={dashboard.testimonials}
            onRefresh={loadDashboard}
            notify={notify}
          />
        )}

        {activeTab === 'settings' && (
          <AdminSettingsTab
            settings={dashboard.settings}
            onRefresh={loadDashboard}
            notify={notify}
          />
        )}

        {activeTab === 'security' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Password update */}
            <div className="lg:col-span-5 rounded-2xl bg-white border border-navy-100 p-6 sm:p-7 shadow-soft">
              <h2 className="font-editorial text-2xl font-semibold text-navy-900">
                Update Your Password
              </h2>
              <p className="text-sm text-navy-600 mt-1">
                Signed in as <strong>{dashboard.admin.email}</strong>.
              </p>
              <form onSubmit={handlePasswordChange} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Current Password
                  </label>
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    New Password (8+ chars)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={changingPass}
                  className="px-6 py-3 rounded-xl bg-navy-900 text-white text-sm font-semibold"
                >
                  {changingPass ? 'Updating...' : 'Save Password'}
                </button>
              </form>
            </div>

            {/* Role-Based Access Control Manager */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl bg-white border border-navy-100 p-6 sm:p-7 shadow-soft">
                <div className="flex items-center gap-2.5 mb-2">
                  <ShieldCheck className="w-5 h-5 text-brass-600" />
                  <h2 className="font-editorial text-2xl font-semibold text-navy-900">
                    Role-Based Access Control
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-navy-600 mb-5">
                  Only accounts assigned the <strong>admin</strong> role can view the Admin Panel button or access <code>/admin</code> and administrative API endpoints.
                </p>

                <div className="space-y-3">
                  {dashboard.users.map((acct) => {
                    const isSelf = acct.id === dashboard.admin.id;
                    return (
                      <div
                        key={acct.id}
                        className="rounded-xl bg-stone-50 border border-stone-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm text-navy-900">{acct.name}</p>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${
                                acct.role === 'admin'
                                  ? 'bg-navy-900 text-brass-300'
                                  : 'bg-stone-200 text-navy-700'
                              }`}
                            >
                              {acct.role}
                            </span>
                            {isSelf && (
                              <span className="text-[11px] text-emerald-700 font-medium">(You)</span>
                            )}
                          </div>
                          <p className="text-xs text-navy-500 mt-0.5">{acct.email}</p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={acct.role}
                            disabled={isSelf}
                            onChange={(e) => handleRoleChange(acct.id, e.target.value as UserRole)}
                            aria-label={`Role for ${acct.email}`}
                            className="px-3 py-1.5 rounded-lg bg-white border border-navy-200 text-xs font-medium disabled:opacity-50"
                          >
                            <option value="admin">admin</option>
                            <option value="staff">staff</option>
                            <option value="guest">guest</option>
                          </select>
                          {!isSelf && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(acct.id, acct.email)}
                              aria-label={`Delete ${acct.email}`}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Add User Account */}
              <div className="rounded-2xl bg-white border border-navy-100 p-6 sm:p-7 shadow-soft">
                <div className="flex items-center gap-2 mb-4">
                  <UserPlus className="w-4 h-4 text-brass-600" />
                  <h3 className="font-editorial text-xl font-semibold text-navy-900">
                    Add Personnel Account
                  </h3>
                </div>
                <form onSubmit={handleCreateUser} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newUserName}
                      onChange={(e) => setNewUserName(e.target.value)}
                      placeholder="e.g. Reception Manager"
                      className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={newUserEmail}
                      onChange={(e) => setNewUserEmail(e.target.value)}
                      placeholder="staff@hotelraj.in"
                      className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                      Initial Password (8+ chars) *
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newUserPass}
                      onChange={(e) => setNewUserPass(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase font-semibold text-navy-600 mb-1">
                      Role
                    </label>
                    <select
                      value={newUserRole}
                      onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                      className="w-full px-3.5 py-2 rounded-xl bg-stone-50 border border-navy-200 text-sm"
                    >
                      <option value="staff">staff (No Admin Panel access)</option>
                      <option value="admin">admin (Full Admin Panel access)</option>
                      <option value="guest">guest (Standard access)</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      disabled={creatingUser}
                      className="px-5 py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white text-sm font-semibold"
                    >
                      {creatingUser ? 'Creating...' : 'Create Account'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
