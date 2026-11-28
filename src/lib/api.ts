import type {
  AdminDashboardPayload,
  AdminUser,
  Amenity,
  CarouselSlide,
  GalleryItem,
  HotelPayload,
  HotelSettings,
  RoomType,
  Testimonial,
  UserAccountRecord,
  UserRole,
} from '@/types/hotel';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init?.headers || {}),
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  fetchHotel: () => request<HotelPayload>('/api/hotel'),

  submitBooking: (payload: {
    guestName: string;
    phone: string;
    email?: string;
    roomTypeId: number | null;
    roomName: string;
    checkIn: string;
    checkOut: string;
    adults: number;
    children: number;
    roomsCount: number;
    specialRequests?: string;
  }) =>
    request<{ ok: boolean; id: number; nights: number; message: string }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitInquiry: (payload: {
    name: string;
    phone: string;
    email?: string;
    subject: string;
    message: string;
  }) =>
    request<{ ok: boolean; id: number; message: string }>('/api/inquiries', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  fetchMe: () => request<{ authenticated: boolean; user: AdminUser | null }>('/api/auth/me'),

  login: (email: string, password: string) =>
    request<{ user: AdminUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),

  fetchUsers: () => request<UserAccountRecord[]>('/api/admin/users'),

  createUser: (payload: { name: string; email: string; password: string; role: UserRole }) =>
    request<UserAccountRecord>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateUserRole: (id: number, role: UserRole) =>
    request<UserAccountRecord>(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),

  deleteUser: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/users/${id}`, {
      method: 'DELETE',
    }),

  fetchAdminDashboard: () => request<AdminDashboardPayload>('/api/admin/dashboard'),

  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return request<{ url: string; filename: string }>('/api/admin/upload', {
      method: 'POST',
      body: formData,
    });
  },

  createRoom: (payload: Partial<RoomType>) =>
    request<RoomType>('/api/admin/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateRoom: (id: number, payload: Partial<RoomType>) =>
    request<RoomType>(`/api/admin/rooms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteRoom: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/rooms/${id}`, {
      method: 'DELETE',
    }),

  createAmenity: (payload: Partial<Amenity>) =>
    request<Amenity>('/api/admin/amenities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateAmenity: (id: number, payload: Partial<Amenity>) =>
    request<Amenity>(`/api/admin/amenities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteAmenity: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/amenities/${id}`, {
      method: 'DELETE',
    }),

  createCarouselSlide: (payload: Partial<CarouselSlide>) =>
    request<CarouselSlide>('/api/admin/carousel', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteCarouselSlide: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/carousel/${id}`, {
      method: 'DELETE',
    }),

  createGalleryItem: (payload: Partial<GalleryItem>) =>
    request<GalleryItem>('/api/admin/gallery', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  deleteGalleryItem: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/gallery/${id}`, {
      method: 'DELETE',
    }),

  createTestimonial: (payload: Partial<Testimonial>) =>
    request<Testimonial>('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTestimonial: (id: number, payload: Partial<Testimonial>) =>
    request<Testimonial>(`/api/admin/testimonials/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteTestimonial: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/testimonials/${id}`, {
      method: 'DELETE',
    }),

  updateBookingStatus: (
    id: number,
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  ) =>
    request<{ ok: boolean; status: string }>(`/api/admin/bookings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteBooking: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/bookings/${id}`, {
      method: 'DELETE',
    }),

  updateInquiryStatus: (id: number, status: 'new' | 'contacted' | 'resolved') =>
    request<{ ok: boolean; status: string }>(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteInquiry: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
    }),

  updateSettings: (payload: Partial<HotelSettings>) =>
    request<HotelSettings>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('/api/admin/account/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
};
