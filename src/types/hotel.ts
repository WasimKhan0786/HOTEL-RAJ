export interface HotelSettings {
  id: number;
  hotelName: string;
  tagline: string;
  heroSubtitle: string;
  address: string;
  shortLocation: string;
  plusCode: string;
  phone: string;
  whatsappNumber: string;
  email: string;
  checkInTime: string;
  checkOutTime: string;
  frontDeskHours: string;
  hoursVerified: boolean;
  googleRating: string;
  googleReviewCount: number;
  googleReviewsUrl: string;
  googleMapsDirectionsUrl: string;
  googleMapsEmbedQuery: string;
  tariffNote: string;
  aboutSummary: string;
  locationHighlights: string;
  instagramUrl: string;
  facebookUrl: string;
  updatedAt: string;
}

export interface CarouselSlide {
  id: number;
  category: 'Property' | 'Rooms' | 'Lobby' | 'Amenities';
  title: string;
  subtitle: string;
  imageUrl: string;
  sortOrder: number;
  isActive: boolean;
}

export interface RoomType {
  id: number;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  pricePerNight: number;
  isSampleRate: boolean;
  bedType: string;
  maxAdults: number;
  maxChildren: number;
  roomSize: string;
  highlights: string[];
  imageUrl: string;
  isAvailable: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Amenity {
  id: number;
  name: string;
  description: string;
  iconKey: string;
  category: 'Room Comfort' | 'Connectivity & Parking' | 'Guest Services';
  isActive: boolean;
  sortOrder: number;
}

export type GalleryCategory = 'Rooms & Suites' | 'Lobby & Reception' | 'Amenities & Comfort';

export interface GalleryItem {
  id: number;
  title: string;
  category: GalleryCategory;
  caption: string;
  imageUrl: string;
  sortOrder: number;
  createdAt: string;
}

export interface Testimonial {
  id: number;
  guestName: string;
  originCity: string;
  roomStayed: string;
  rating: number;
  quote: string;
  isVerified: boolean;
  stayDate: string;
  createdAt: string;
}

export interface BookingRequest {
  id: number;
  guestName: string;
  phone: string;
  email: string;
  roomTypeId: number | null;
  roomName: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  adults: number;
  children: number;
  roomsCount: number;
  specialRequests: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface ContactInquiry {
  id: number;
  name: string;
  phone: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'contacted' | 'resolved';
  createdAt: string;
}

export interface HotelPayload {
  settings: HotelSettings;
  carousel: CarouselSlide[];
  rooms: RoomType[];
  amenities: Amenity[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
}

export type UserRole = 'admin' | 'staff' | 'guest';

export interface AdminUser {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  isDefaultPassword: boolean;
}

export interface UserAccountRecord {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  isDefaultPassword: boolean;
  createdAt: string;
}

export interface AdminDashboardPayload extends HotelPayload {
  admin: AdminUser;
  bookings: BookingRequest[];
  inquiries: ContactInquiry[];
  users: UserAccountRecord[];
}

export interface BookingDraft {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  roomsCount: number;
  roomTypeId: number | null;
}
