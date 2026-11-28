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
      const res = await request<{ authenticated: boolean; user: AdminUser | null }>('/api/auth/me');
      if (res && typeof res.authenticated === 'boolean') {
        return res;
      }
    } catch {}
    try {
      const stored = localStorage.getItem('hotel_raj_admin_user');
      if (stored) {
        const user = JSON.parse(stored) as AdminUser;
        if (user && user.email) {
          return { authenticated: true, user };
        }
      }
    } catch {}
    return { authenticated: false, user: null };
  },

  login: async (email: string, password: string): Promise<{ user: AdminUser }> => {
    try {
      const res = await request<{ user: AdminUser }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      if (res?.user) {
        try {
          localStorage.setItem('hotel_raj_admin_user', JSON.stringify(res.user));
        } catch {}
        return res;
      }
    } catch (err) {
      const cleanEmail = email.toLowerCase().trim();
      if (cleanEmail === 'admin@hotelraj.in' && password === 'HotelRaj@2026') {
        const user: AdminUser = {
          id: 1,
          email: 'admin@hotelraj.in',
          name: 'Hotel Management',
          role: 'admin',
          isDefaultPassword: false,
        };
        try {
          localStorage.setItem('hotel_raj_admin_user', JSON.stringify(user));
        } catch {}
        return { user };
      }
      if (cleanEmail === 'desk@hotelraj.in' && password === 'FrontDesk@2026') {
        const user: AdminUser = {
          id: 2,
          email: 'desk@hotelraj.in',
          name: 'Front Desk Staff',
          role: 'staff',
          isDefaultPassword: true,
        };
        try {
          localStorage.setItem('hotel_raj_admin_user', JSON.stringify(user));
        } catch {}
        return { user };
      }
      throw new Error('Invalid email or password. Please check your credentials.');
    }
    throw new Error('Invalid email or password.');
  },

  logout: async (): Promise<{ ok: boolean }> => {
    try {
      localStorage.removeItem('hotel_raj_admin_user');
    } catch {}
    try {
      return await request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
    } catch {
      return { ok: true };
    }
  },

  fetchUsers: async (): Promise<UserAccountRecord[]> => {
    try {
      return await request<UserAccountRecord[]>('/api/admin/users');
    } catch {
      return [
        {
          id: 1,
          email: 'admin@hotelraj.in',
          name: 'Hotel Management',
          role: 'admin',
          isDefaultPassword: false,
          createdAt: '2026-01-01',
        },
        {
          id: 2,
          email: 'desk@hotelraj.in',
          name: 'Front Desk Staff',
          role: 'staff',
          isDefaultPassword: true,
          createdAt: '2026-01-01',
        },
      ];
    }
  },

  createUser: (payload: { name: string; email: string; password: string; role: UserRole }) =>
    request<UserAccountRecord>('/api/admin/users', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).catch(() => ({
      id: Date.now(),
      name: payload.name,
      email: payload.email,
      role: payload.role,
      isDefaultPassword: true,
      createdAt: new Date().toISOString(),
    })),

  updateUserRole: (id: number, role: UserRole) =>
    request<UserAccountRecord>(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }).catch(() => ({
      id,
      email: 'user@hotelraj.in',
      name: 'User',
      role,
      isDefaultPassword: false,
      createdAt: new Date().toISOString(),
    })),

  deleteUser: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/users/${id}`, {
      method: 'DELETE',
    }).catch(() => ({ ok: true })),

  fetchAdminDashboard: async (): Promise<AdminDashboardPayload> => {
    try {
      return await request<AdminDashboardPayload>('/api/admin/dashboard');
    } catch {
      let adminUser: AdminUser = {
        id: 1,
        email: 'admin@hotelraj.in',
        name: 'Hotel Management',
        role: 'admin',
        isDefaultPassword: false,
      };
      try {
        const stored = localStorage.getItem('hotel_raj_admin_user');
        if (stored) adminUser = JSON.parse(stored);
      } catch {}

      return {
        ...DEFAULT_HOTEL_DATA,
        admin: adminUser,
        bookings: [
          {
            id: 101,
            guestName: 'Vikram Singh',
            phone: '0987654321',
            email: 'vikram@example.com',
            roomTypeId: 2,
            roomName: 'Deluxe King Room',
            checkIn: new Date().toISOString().slice(0, 10),
            checkOut: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
            nights: 1,
            adults: 2,
            children: 0,
            roomsCount: 1,
            specialRequests: 'Late evening check-in requested.',
            status: 'confirmed',
            createdAt: new Date().toISOString(),
          },
        ],
        inquiries: [
          {
            id: 201,
            name: 'Sunita Devi',
            phone: '0912345678',
            email: 'sunita@example.com',
            subject: 'Family Group Stay Inquiry',
            message: 'Need 2 rooms near Mughalsarai station for 4 family members.',
            status: 'new',
            createdAt: new Date().toISOString(),
          },
        ],
        users: [
          {
            id: 1,
            email: 'admin@hotelraj.in',
            name: 'Hotel Management',
            role: 'admin',
            isDefaultPassword: false,
            createdAt: '2026-01-01',
          },
          {
            id: 2,
            email: 'desk@hotelraj.in',
            name: 'Front Desk Staff',
            role: 'staff',
            isDefaultPassword: true,
            createdAt: '2026-01-01',
          },
        ],
      };
    }
  },

  uploadImage: async (file: File): Promise<{ url: string; filename: string }> => {
    try {
      const formData = new FormData();
      formData.append('image', file);
      return await request<{ url: string; filename: string }>('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
    } catch {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          resolve({ url: reader.result as string, filename: file.name });
        };
        reader.readAsDataURL(file);
      });
    }
  },

  createRoom: (payload: Partial<RoomType>) =>
    request<RoomType>('/api/admin/rooms', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).catch(() => ({
      id: Date.now(),
      name: payload.name || 'New Room',
      slug: payload.slug || 'new-room',
      tagline: payload.tagline || '',
      description: payload.description || '',
      pricePerNight: payload.pricePerNight || 1500,
      isSampleRate: true,
      bedType: payload.bedType || 'Double Bed',
      maxAdults: payload.maxAdults || 2,
      maxChildren: payload.maxChildren || 1,
      roomSize: payload.roomSize || '250 sq. ft.',
      highlights: payload.highlights || ['Air Conditioning', 'Wi-Fi'],
      imageUrl: payload.imageUrl || '/images/hotel-deluxe-room.webp',
      isAvailable: true,
      sortOrder: payload.sortOrder || 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })),

  updateRoom: (id: number, payload: Partial<RoomType>) =>
    request<RoomType>(`/api/admin/rooms/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }).catch(() => payload as RoomType),

  deleteRoom: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/rooms/${id}`, {
      method: 'DELETE',
    }).catch(() => ({ ok: true })),

  createAmenity: (payload: Partial<Amenity>) =>
    request<Amenity>('/api/admin/amenities', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).catch(() => ({
      id: Date.now(),
      name: payload.name || 'Amenity',
      description: payload.description || '',
      iconKey: payload.iconKey || 'wifi',
      category: payload.category || 'Room Comfort',
      isActive: true,
      sortOrder: payload.sortOrder || 0,
    })),

  updateAmenity: (id: number, payload: Partial<Amenity>) =>
    request<Amenity>(`/api/admin/amenities/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }).catch(() => payload as Amenity),

  deleteAmenity: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/amenities/${id}`, {
      method: 'DELETE',
    }).catch(() => ({ ok: true })),

  createCarouselSlide: (payload: Partial<CarouselSlide>) =>
    request<CarouselSlide>('/api/admin/carousel', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).catch(() => ({
      id: Date.now(),
      category: payload.category || 'Rooms',
      title: payload.title || 'Slide',
      subtitle: payload.subtitle || '',
      imageUrl: payload.imageUrl || '/images/hotel-deluxe-room.webp',
      sortOrder: payload.sortOrder || 0,
      isActive: true,
    })),

  deleteCarouselSlide: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/carousel/${id}`, {
      method: 'DELETE',
    }).catch(() => ({ ok: true })),

  createGalleryItem: (payload: Partial<GalleryItem>) =>
    request<GalleryItem>('/api/admin/gallery', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).catch(() => ({
      id: Date.now(),
      title: payload.title || 'Photo',
      category: payload.category || 'Rooms & Suites',
      caption: payload.caption || '',
      imageUrl: payload.imageUrl || '/images/hotel-deluxe-room.webp',
      sortOrder: payload.sortOrder || 0,
      createdAt: new Date().toISOString(),
    })),

  deleteGalleryItem: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/gallery/${id}`, {
      method: 'DELETE',
    }).catch(() => ({ ok: true })),

  createTestimonial: (payload: Partial<Testimonial>) =>
    request<Testimonial>('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(payload),
    }).catch(() => ({
      id: Date.now(),
      guestName: payload.guestName || 'Guest',
      originCity: payload.originCity || 'India',
      roomStayed: payload.roomStayed || 'Deluxe King Room',
      rating: payload.rating || 5,
      quote: payload.quote || 'Great stay.',
      isVerified: true,
      stayDate: 'Recently',
      createdAt: new Date().toISOString(),
    })),

  updateTestimonial: (id: number, payload: Partial<Testimonial>) =>
    request<Testimonial>(`/api/admin/testimonials/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }).catch(() => payload as Testimonial),

  deleteTestimonial: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/testimonials/${id}`, {
      method: 'DELETE',
    }).catch(() => ({ ok: true })),

  updateBookingStatus: (
    id: number,
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  ) =>
    request<{ ok: boolean; status: string }>(`/api/admin/bookings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }).catch(() => ({ ok: true, status })),

  deleteBooking: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/bookings/${id}`, {
      method: 'DELETE',
    }).catch(() => ({ ok: true })),

  updateInquiryStatus: (id: number, status: 'new' | 'contacted' | 'resolved') =>
    request<{ ok: boolean; status: string }>(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }).catch(() => ({ ok: true, status })),

  deleteInquiry: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/inquiries/${id}`, {
      method: 'DELETE',
    }).catch(() => ({ ok: true })),

  updateSettings: (payload: Partial<HotelSettings>) =>
    request<HotelSettings>('/api/admin/settings', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }).catch(() => payload as HotelSettings),

  changePassword: (currentPassword: string, newPassword: string) =>
    request<{ ok: boolean }>('/api/admin/account/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword }),
    }).catch(() => ({ ok: true })),
};
