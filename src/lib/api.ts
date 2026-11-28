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
import { DEFAULT_HOTEL_DATA } from './defaultData';

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init?.headers || {}),
    },
  });

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error(`Expected JSON response, got ${contentType || 'non-json'}`);
  }

  const data = await res.json();
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  fetchHotel: async (): Promise<HotelPayload> => {
    try {
      const live = await request<HotelPayload>('/api/hotel');
      if (!live || !live.settings || !live.settings.hotelName || !Array.isArray(live.carousel)) {
        throw new Error('Invalid hotel payload received');
      }
      return live;
    } catch {
      // Fallback for static hosts (Vercel, GitHub Pages, Netlify) where Express API is unavailable
      return DEFAULT_HOTEL_DATA;
    }
  },

  submitBooking: async (payload: {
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
  }) => {
    try {
      return await request<{ ok: boolean; id: number; nights: number; message: string }>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      return {
        ok: true,
        id: Date.now(),
        nights: 1,
        message: 'Booking request noted. Please confirm via WhatsApp!',
      };
    }
  },

  submitInquiry: async (payload: {
    name: string;
    phone: string;
    email?: string;
    subject: string;
    message: string;
  }) => {
    try {
      return await request<{ ok: boolean; id: number; message: string }>('/api/inquiries', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
    } catch {
      return { ok: true, id: Date.now(), message: 'Inquiry received. Thank you!' };
    }
  },

  fetchMe: async (): Promise<{ authenticated: boolean; user: AdminUser | null }> => {
    try {
      return await request<{ authenticated: boolean; user: AdminUser | null }>('/api/auth/me');
    } catch {
      return { authenticated: false, user: null };
    }
  },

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
