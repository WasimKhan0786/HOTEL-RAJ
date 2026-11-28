import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { hashPassword } from './auth.js';
import type {
  AdminAccount,
  Amenity,
  BookingRequest,
  CarouselSlide,
  ContactInquiry,
  GalleryItem,
  HotelSettings,
  RoomType,
  Testimonial,
  UserRole,
} from './types.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });
const DB_PATH = process.env.HOTEL_DB_PATH
  ? path.resolve(process.env.HOTEL_DB_PATH)
  : path.join(DATA_DIR, 'hotel.db');
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

export const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'room'
  );
}

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'staff' CHECK (role IN ('admin', 'staff', 'guest')),
      password_hash TEXT NOT NULL,
      salt TEXT NOT NULL,
      is_default_password INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS hotel_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      hotel_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      hero_subtitle TEXT NOT NULL,
      address TEXT NOT NULL,
      short_location TEXT NOT NULL,
      plus_code TEXT NOT NULL,
      phone TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      email TEXT NOT NULL,
      check_in_time TEXT NOT NULL,
      check_out_time TEXT NOT NULL,
      front_desk_hours TEXT NOT NULL,
      hours_verified INTEGER NOT NULL DEFAULT 0,
      google_rating TEXT NOT NULL,
      google_review_count INTEGER NOT NULL,
      google_reviews_url TEXT NOT NULL,
      google_maps_directions_url TEXT NOT NULL,
      google_maps_embed_query TEXT NOT NULL,
      tariff_note TEXT NOT NULL,
      about_summary TEXT NOT NULL,
      location_highlights TEXT NOT NULL,
      instagram_url TEXT NOT NULL DEFAULT '',
      facebook_url TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS carousel_slides (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS room_types (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      price_per_night REAL NOT NULL,
      is_sample_rate INTEGER NOT NULL DEFAULT 1,
      bed_type TEXT NOT NULL,
      max_adults INTEGER NOT NULL DEFAULT 2,
      max_children INTEGER NOT NULL DEFAULT 1,
      room_size TEXT NOT NULL,
      highlights_json TEXT NOT NULL,
      image_url TEXT NOT NULL,
      is_available INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS amenities (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      icon_key TEXT NOT NULL,
      category TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS gallery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      caption TEXT NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS testimonials (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guest_name TEXT NOT NULL,
      origin_city TEXT NOT NULL,
      room_stayed TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      quote TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 0,
      stay_date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      guest_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      room_type_id INTEGER,
      room_name TEXT NOT NULL,
      check_in TEXT NOT NULL,
      check_out TEXT NOT NULL,
      nights INTEGER NOT NULL DEFAULT 1,
      adults INTEGER NOT NULL DEFAULT 2,
      children INTEGER NOT NULL DEFAULT 0,
      rooms_count INTEGER NOT NULL DEFAULT 1,
      special_requests TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (room_type_id) REFERENCES room_types(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS contact_inquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Safe schema migration for existing DBs missing role column
  const columns = db.prepare('PRAGMA table_info(admin_users)').all() as Array<{ name: string }>;
  if (!columns.some((c) => c.name === 'role')) {
    db.exec(
      "ALTER TABLE admin_users ADD COLUMN role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'staff', 'guest'))"
    );
  }

  seedInitialData();
}

function seedInitialData(): void {
  const adminCount = (db.prepare('SELECT COUNT(*) as count FROM admin_users').get() as { count: number }).count;
  if (adminCount === 0) {
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'HotelRaj@2026';
    const { hash, salt } = hashPassword(initialPassword);
    db.prepare(
      `INSERT INTO admin_users (email, name, role, password_hash, salt, is_default_password)
       VALUES (?, ?, 'admin', ?, ?, ?)`
    ).run('admin@hotelraj.in', 'Hotel Administrator', hash, salt, 1);
  }

  // Ensure a non-admin front-desk staff account exists to verify RBAC enforcement
  const staffExists = db
    .prepare('SELECT id FROM admin_users WHERE lower(email) = ?')
    .get('desk@hotelraj.in');
  if (!staffExists) {
    const staffPassword = process.env.STAFF_INITIAL_PASSWORD || 'FrontDesk@2026';
    const { hash, salt } = hashPassword(staffPassword);
    db.prepare(
      `INSERT INTO admin_users (email, name, role, password_hash, salt, is_default_password)
       VALUES (?, ?, 'staff', ?, ?, 1)`
    ).run('desk@hotelraj.in', 'Front Desk Staff', hash, salt);
  }

  const settingsCount = (db.prepare('SELECT COUNT(*) as count FROM hotel_settings').get() as { count: number }).count;
  if (settingsCount === 0) {
    db.prepare(
      `INSERT INTO hotel_settings (
        id, hotel_name, tagline, hero_subtitle, address, short_location, plus_code,
        phone, whatsapp_number, email, check_in_time, check_out_time, front_desk_hours,
        hours_verified, google_rating, google_review_count, google_reviews_url,
        google_maps_directions_url, google_maps_embed_query, tariff_note,
        about_summary, location_highlights, instagram_url, facebook_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      1,
      'Hotel Raj',
      'Dependable Comfort on GT Road, Mughalsarai',
      'Clean air-conditioned guest rooms, a welcoming reception lobby, complimentary Wi-Fi, and convenient on-site parking in Pandit Deen Dayal Upadhyaya Nagar.',
      '74JC+HWF, GT Road, LBS Katra, Pandit Deen Dayal Upadhyaya Nagar, Mughalsarai, Uttar Pradesh 232101, India',
      'GT Road, LBS Katra, Pt. Deen Dayal Upadhyaya Nagar, Mughalsarai',
      '74JC+HWF',
      '09118833123',
      '919118833123',
      'reservations@hotelraj.in',
      '12:00 PM',
      '11:00 AM',
      'Open 24 Hours (Front Desk)',
      0,
      '3.6',
      500,
      'https://www.google.com/maps/search/?api=1&query=Hotel+Raj+74JC%2BHWF+GT+Road+LBS+Katra+Mughalsarai+Uttar+Pradesh+232101',
      'https://www.google.com/maps/dir/?api=1&destination=74JC%2BHWF+GT+Road+LBS+Katra+Pandit+Deen+Dayal+Upadhyaya+Nagar+Mughalsarai+Uttar+Pradesh+232101',
      '74JC+HWF, GT Road, LBS Katra, Pandit Deen Dayal Upadhyaya Nagar, Mughalsarai, Uttar Pradesh 232101, India',
      'Sample nightly tariffs are displayed for guidance and can be updated anytime in the Hotel Admin Portal. Confirm live room availability and exact rates with our front desk.',
      'Situated along GT Road in LBS Katra, Pandit Deen Dayal Upadhyaya Nagar (Mughalsarai), Hotel Raj offers clean, well-maintained accommodation for business guests, rail travelers, and visiting families.',
      'Conveniently accessible from GT Road and Pt. Deen Dayal Upadhyaya Junction railway corridor, with direct road connectivity across Mughalsarai and Varanasi.',
      '',
      ''
    );
  }

  const slideCount = (db.prepare('SELECT COUNT(*) as count FROM carousel_slides').get() as { count: number }).count;
  if (slideCount === 0) {
    const insertSlide = db.prepare(
      `INSERT INTO carousel_slides (category, title, subtitle, image_url, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, 1)`
    );
    // Real property photograph — appears first in the hero carousel
    insertSlide.run(
      'Property',
      'Welcome to Hotel Raj',
      'Your comfortable stay on GT Road, LBS Katra, Mughalsarai — right in the heart of the city.',
      '/images/hotel-raj-exterior.jpg',
      0
    );
    insertSlide.run(
      'Rooms',
      'Calm, Air-Conditioned Guest Rooms',
      'Thoughtfully maintained rooms with crisp bedding, climate control, and quiet rest after travel.',
      '/images/hotel-deluxe-room.webp',
      1
    );
    insertSlide.run(
      'Lobby',
      'Welcoming Reception & 24-Hour Front Desk',
      'Courteous check-in assistance, comfortable lobby seating, and prompt travel support.',
      '/images/hotel-reception-lobby.jpg',
      2
    );
    insertSlide.run(
      'Amenities',
      'High-Speed Wi-Fi, Workspace & On-Site Parking',
      'Practical comforts including air conditioning, power backup, and dedicated guest parking.',
      '/images/hotel-free-wifi.jpg',
      3
    );
  }

  const roomCount = (db.prepare('SELECT COUNT(*) as count FROM room_types').get() as { count: number }).count;
  if (roomCount === 0) {
    const insertRoom = db.prepare(
      `INSERT INTO room_types (
        name, slug, tagline, description, price_per_night, is_sample_rate,
        bed_type, max_adults, max_children, room_size, highlights_json, image_url, is_available, sort_order
      ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, 1, ?)`
    );

    insertRoom.run(
      'Standard AC Room',
      'standard-ac-room',
      'Smart everyday comfort for solo & business stays',
      'Well-appointed air-conditioned guest room featuring a cozy queen bed, clean attached bathroom, reading lighting, and reliable high-speed Wi-Fi.',
      1450,
      'Queen Bed',
      2,
      1,
      '210 sq. ft.',
      JSON.stringify(['Split Air Conditioning', 'High-Speed Wi-Fi', 'Attached Bathroom', 'Daily Housekeeping']),
      '/images/room-standard-ac.svg',
      1
    );
    insertRoom.run(
      'Deluxe King Room',
      'deluxe-king-room',
      'Spacious sunlit comfort with dedicated work desk',
      'Designed for longer stays and business travelers, featuring a plush king-size bed, walnut side tables, quiet work area, and complimentary bottled water.',
      1950,
      'King Bed',
      2,
      1,
      '265 sq. ft.',
      JSON.stringify(['Split Air Conditioning', 'King Bedding', 'Dedicated Work Desk', 'Room Service']),
      '/images/hotel-deluxe-room.webp',
      2
    );
    insertRoom.run(
      'Executive Suite',
      'executive-suite',
      'Separate lounge seating for refined relaxation',
      'Upgraded suite offering a separate sofa lounge corner, king-size sleeping zone, tea/coffee service kettle, and priority front-desk support.',
      2750,
      'King Bed + Lounge',
      3,
      1,
      '360 sq. ft.',
      JSON.stringify(['Separate Lounge Sofa', 'Tea/Coffee Kettle', 'High-Speed Wi-Fi', 'Priority Parking']),
      '/images/room-executive-suite.svg',
      3
    );
    insertRoom.run(
      'Family Double Suite',
      'family-double-suite',
      'Dual beds tailored for family & group travel',
      'Generously proportioned family room equipped with two full-size beds, ample luggage space, split AC, and comfortable seating for up to four guests.',
      3100,
      'Two Double Beds',
      4,
      2,
      '400 sq. ft.',
      JSON.stringify(['Two Double Beds', 'Up to 4 Adults', 'Split Air Conditioning', 'Spacious Wardrobe']),
      '/images/room-family-suite.svg',
      4
    );
  }

  const amenityCount = (db.prepare('SELECT COUNT(*) as count FROM amenities').get() as { count: number }).count;
  if (amenityCount === 0) {
    const insertAmenity = db.prepare(
      `INSERT INTO amenities (name, description, icon_key, category, is_active, sort_order)
       VALUES (?, ?, ?, ?, 1, ?)`
    );
    const defaults = [
      ['Air Conditioning', 'Individually controlled split AC units across guest rooms for year-round comfort.', 'ac', 'Room Comfort', 1],
      ['Complimentary Wi-Fi', 'Reliable wireless internet access available across the lobby and guest floors.', 'wifi', 'Connectivity & Parking', 2],
      ['On-Site Guest Parking', 'Dedicated parking access for cars and two-wheelers arriving via GT Road.', 'parking', 'Connectivity & Parking', 3],
      ['24-Hour Front Desk', 'Round-the-clock reception support for check-ins, local guidance, and assistance.', 'desk', 'Guest Services', 4],
      ['Daily Housekeeping', 'Sanitized linens, fresh towels, and attentive room upkeep every day.', 'housekeeping', 'Room Comfort', 5],
      ['In-Room Service', 'Prompt room service assistance and drinking water replenishment on call.', 'service', 'Guest Services', 6],
      ['Power Backup', 'Uninterrupted generator and inverter backup for lighting, AC, and charging.', 'power', 'Room Comfort', 7],
      ['CCTV & Secure Access', 'Monitored common corridors and reception entry for guest peace of mind.', 'security', 'Guest Services', 8],
    ] as const;

    for (const [name, description, iconKey, category, sortOrder] of defaults) {
      insertAmenity.run(name, description, iconKey, category, sortOrder);
    }
  }

  const galleryCount = (db.prepare('SELECT COUNT(*) as count FROM gallery_items').get() as { count: number }).count;
  if (galleryCount === 0) {
    const insertGallery = db.prepare(
      `INSERT INTO gallery_items (title, category, caption, image_url, sort_order)
       VALUES (?, ?, ?, ?, ?)`
    );
    insertGallery.run('Deluxe King Guest Room', 'Rooms & Suites', 'Crisp linens, ambient bedside lighting, and climate control.', '/images/hotel-deluxe-room.webp', 1);
    insertGallery.run('Main Reception Lobby', 'Lobby & Reception', 'Fluted stone reception desk and comfortable waiting lounge.', '/images/hotel-reception-lobby.jpg', 2);
    insertGallery.run('Workstation & Guest Parking View', 'Amenities & Comfort', 'High-speed Wi-Fi desk overlooking courtyard parking bays.', '/images/hotel-free-wifi.jpg', 3);
    insertGallery.run('Executive Suite Lounge', 'Rooms & Suites', 'Extended sofa seating and serene evening lighting.', '/images/room-executive-suite.svg', 4);
    insertGallery.run('Standard AC Room', 'Rooms & Suites', 'Clean, quiet accommodation tailored for solo and transit stays.', '/images/room-standard-ac.svg', 5);
    insertGallery.run('Family Double Suite', 'Rooms & Suites', 'Dual beds and generous floor space for family visits.', '/images/room-family-suite.svg', 6);
  }
}

export function getHotelSettings(): HotelSettings {
  const row = db.prepare('SELECT * FROM hotel_settings WHERE id = 1').get() as Record<string, unknown>;
  return {
    id: Number(row.id),
    hotelName: String(row.hotel_name),
    tagline: String(row.tagline),
    heroSubtitle: String(row.hero_subtitle),
    address: String(row.address),
    shortLocation: String(row.short_location),
    plusCode: String(row.plus_code),
    phone: String(row.phone),
    whatsappNumber: String(row.whatsapp_number),
    email: String(row.email),
    checkInTime: String(row.check_in_time),
    checkOutTime: String(row.check_out_time),
    frontDeskHours: String(row.front_desk_hours),
    hoursVerified: Boolean(row.hours_verified),
    googleRating: String(row.google_rating),
    googleReviewCount: Number(row.google_review_count),
    googleReviewsUrl: String(row.google_reviews_url),
    googleMapsDirectionsUrl: String(row.google_maps_directions_url),
    googleMapsEmbedQuery: String(row.google_maps_embed_query),
    tariffNote: String(row.tariff_note),
    aboutSummary: String(row.about_summary),
    locationHighlights: String(row.location_highlights),
    instagramUrl: String(row.instagram_url || ''),
    facebookUrl: String(row.facebook_url || ''),
    updatedAt: String(row.updated_at),
  };
}

export function getCarouselSlides(onlyActive = false): CarouselSlide[] {
  const sql = onlyActive
    ? 'SELECT * FROM carousel_slides WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM carousel_slides ORDER BY sort_order ASC, id ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    category: String(r.category) as CarouselSlide['category'],
    title: String(r.title),
    subtitle: String(r.subtitle),
    imageUrl: String(r.image_url),
    sortOrder: Number(r.sort_order),
    isActive: Boolean(r.is_active),
  }));
}

export function getRoomTypes(onlyAvailable = false): RoomType[] {
  const sql = onlyAvailable
    ? 'SELECT * FROM room_types WHERE is_available = 1 ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM room_types ORDER BY sort_order ASC, id ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => {
    let highlights: string[] = [];
    try {
      highlights = JSON.parse(String(r.highlights_json || '[]')) as string[];
    } catch {
      highlights = [];
    }
    return {
      id: Number(r.id),
      name: String(r.name),
      slug: String(r.slug),
      tagline: String(r.tagline),
      description: String(r.description),
      pricePerNight: Number(r.price_per_night),
      isSampleRate: Boolean(r.is_sample_rate),
      bedType: String(r.bed_type),
      maxAdults: Number(r.max_adults),
      maxChildren: Number(r.max_children),
      roomSize: String(r.room_size),
      highlights,
      imageUrl: String(r.image_url),
      isAvailable: Boolean(r.is_available),
      sortOrder: Number(r.sort_order),
      createdAt: String(r.created_at),
      updatedAt: String(r.updated_at),
    };
  });
}

export function getAmenities(onlyActive = false): Amenity[] {
  const sql = onlyActive
    ? 'SELECT * FROM amenities WHERE is_active = 1 ORDER BY sort_order ASC, id ASC'
    : 'SELECT * FROM amenities ORDER BY sort_order ASC, id ASC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    description: String(r.description),
    iconKey: String(r.icon_key),
    category: String(r.category) as Amenity['category'],
    isActive: Boolean(r.is_active),
    sortOrder: Number(r.sort_order),
  }));
}

export function getGalleryItems(): GalleryItem[] {
  const rows = db
    .prepare('SELECT * FROM gallery_items ORDER BY sort_order ASC, id DESC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    title: String(r.title),
    category: String(r.category) as GalleryItem['category'],
    caption: String(r.caption),
    imageUrl: String(r.image_url),
    sortOrder: Number(r.sort_order),
    createdAt: String(r.created_at),
  }));
}

export function getTestimonials(onlyVerified = false): Testimonial[] {
  const sql = onlyVerified
    ? 'SELECT * FROM testimonials WHERE is_verified = 1 ORDER BY id DESC'
    : 'SELECT * FROM testimonials ORDER BY id DESC';
  const rows = db.prepare(sql).all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    guestName: String(r.guest_name),
    originCity: String(r.origin_city),
    roomStayed: String(r.room_stayed),
    rating: Number(r.rating),
    quote: String(r.quote),
    isVerified: Boolean(r.is_verified),
    stayDate: String(r.stay_date),
    createdAt: String(r.created_at),
  }));
}

export function getBookings(): BookingRequest[] {
  const rows = db.prepare('SELECT * FROM bookings ORDER BY id DESC').all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    guestName: String(r.guest_name),
    phone: String(r.phone),
    email: String(r.email),
    roomTypeId: r.room_type_id ? Number(r.room_type_id) : null,
    roomName: String(r.room_name),
    checkIn: String(r.check_in),
    checkOut: String(r.check_out),
    nights: Number(r.nights),
    adults: Number(r.adults),
    children: Number(r.children),
    roomsCount: Number(r.rooms_count),
    specialRequests: String(r.special_requests || ''),
    status: String(r.status) as BookingRequest['status'],
    createdAt: String(r.created_at),
  }));
}

export function getContactInquiries(): ContactInquiry[] {
  const rows = db
    .prepare('SELECT * FROM contact_inquiries ORDER BY id DESC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    phone: String(r.phone),
    email: String(r.email),
    subject: String(r.subject),
    message: String(r.message),
    status: String(r.status) as ContactInquiry['status'],
    createdAt: String(r.created_at),
  }));
}

export function getUserByIdForAuth(userId: number): {
  id: number;
  email: string;
  name: string;
  role: UserRole;
  isDefaultPassword: boolean;
} | null {
  const row = db
    .prepare('SELECT id, email, name, role, is_default_password FROM admin_users WHERE id = ?')
    .get(userId) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: Number(row.id),
    email: String(row.email),
    name: String(row.name),
    role: String(row.role) as UserRole,
    isDefaultPassword: Boolean(row.is_default_password),
  };
}

export function getAllUserAccounts(): AdminAccount[] {
  const rows = db
    .prepare('SELECT id, email, name, role, is_default_password, created_at FROM admin_users ORDER BY id ASC')
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => ({
    id: Number(r.id),
    email: String(r.email),
    name: String(r.name),
    role: String(r.role) as UserRole,
    isDefaultPassword: Boolean(r.is_default_password),
    createdAt: String(r.created_at),
  }));
}
