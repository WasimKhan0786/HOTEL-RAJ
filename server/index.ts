import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express, { type Request, type Response } from 'express';
import multer from 'multer';
import {
  type AuthenticatedRequest,
  SESSION_COOKIE_NAME,
  checkLoginRateLimit,
  createRoleGuard,
  createSessionToken,
  hashPassword,
  parseCookies,
  resetLoginRateLimit,
  verifyPassword,
  verifySessionToken,
} from './auth.js';
import {
  db,
  getAllUserAccounts,
  getAmenities,
  getBookings,
  getCarouselSlides,
  getContactInquiries,
  getGalleryItems,
  getHotelSettings,
  getRoomTypes,
  getTestimonials,
  getUserByIdForAuth,
  initDatabase,
  slugify,
} from './db.js';
import type { UserRole } from './types.js';

initDatabase();

const requireAdmin = createRoleGuard(getUserByIdForAuth, ['admin']);

const app = express();
const PORT = Number(process.env.PORT || 3001);
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

const allowedMimeTypes = new Map<string, string>([
  ['image/jpeg', '.jpg'],
  ['image/png', '.png'],
  ['image/webp', '.webp'],
  ['image/avif', '.avif'],
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = allowedMimeTypes.get(file.mimetype) || '.jpg';
    const randomName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, randomName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      cb(new Error('Only JPG, PNG, WebP, or AVIF image files up to 5 MB are allowed.'));
      return;
    }
    cb(null, true);
  },
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

// Public Hotel payload
app.get('/api/hotel', (_req, res) => {
  res.json({
    settings: getHotelSettings(),
    carousel: getCarouselSlides(true),
    rooms: getRoomTypes(true),
    amenities: getAmenities(true),
    gallery: getGalleryItems(),
    testimonials: getTestimonials(true),
  });
});

// Public Booking Request submission
app.post('/api/bookings', (req: Request, res: Response) => {
  const guestName = String(req.body?.guestName || '').trim();
  const phone = String(req.body?.phone || '').trim();
  const email = String(req.body?.email || '').trim();
  const roomTypeId = req.body?.roomTypeId ? Number(req.body.roomTypeId) : null;
  const roomName = String(req.body?.roomName || 'Any Available Room').trim();
  const checkIn = String(req.body?.checkIn || '').trim();
  const checkOut = String(req.body?.checkOut || '').trim();
  const adults = Math.max(1, Math.min(20, Number(req.body?.adults || 2)));
  const children = Math.max(0, Math.min(12, Number(req.body?.children || 0)));
  const roomsCount = Math.max(1, Math.min(10, Number(req.body?.roomsCount || 1)));
  const specialRequests = String(req.body?.specialRequests || '').trim();

  if (guestName.length < 2 || guestName.length > 100) {
    res.status(400).json({ error: 'Please enter the primary guest full name (2–100 characters).' });
    return;
  }
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    res.status(400).json({ error: 'Please provide a valid 10-digit mobile or WhatsApp number.' });
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address or leave it blank.' });
    return;
  }
  const inDate = new Date(checkIn);
  const outDate = new Date(checkOut);
  if (!checkIn || !checkOut || Number.isNaN(inDate.getTime()) || Number.isNaN(outDate.getTime())) {
    res.status(400).json({ error: 'Please select valid check-in and check-out dates.' });
    return;
  }
  const nights = Math.round((outDate.getTime() - inDate.getTime()) / (1000 * 60 * 60 * 24));
  if (nights < 1) {
    res.status(400).json({ error: 'Check-out date must be at least 1 night after check-in.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO bookings (
        guest_name, phone, email, room_type_id, room_name,
        check_in, check_out, nights, adults, children, rooms_count, special_requests, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`
    )
    .run(
      guestName,
      phone,
      email,
      roomTypeId,
      roomName,
      checkIn,
      checkOut,
      nights,
      adults,
      children,
      roomsCount,
      specialRequests
    );

  res.status(201).json({
    ok: true,
    id: Number(result.lastInsertRowid),
    nights,
    message: `Booking request #${result.lastInsertRowid} received! Our Front Desk will confirm availability shortly.`,
  });
});

// Public Contact Inquiry submission
app.post('/api/inquiries', (req: Request, res: Response) => {
  const name = String(req.body?.name || '').trim();
  const phone = String(req.body?.phone || '').trim();
  const email = String(req.body?.email || '').trim();
  const subject = String(req.body?.subject || 'Room & Stay Inquiry').trim();
  const message = String(req.body?.message || '').trim();

  if (name.length < 2 || name.length > 100) {
    res.status(400).json({ error: 'Please enter your name (2–100 characters).' });
    return;
  }
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) {
    res.status(400).json({ error: 'Please provide a valid phone number (at least 10 digits).' });
    return;
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid email address or leave it blank.' });
    return;
  }
  if (message.length < 10 || message.length > 1500) {
    res.status(400).json({ error: 'Please enter a message of at least 10 characters.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO contact_inquiries (name, phone, email, subject, message, status)
       VALUES (?, ?, ?, ?, ?, 'new')`
    )
    .run(name, phone, email, subject, message);

  res.status(201).json({
    ok: true,
    id: Number(result.lastInsertRowid),
    message: 'Thank you! Your message has been sent to the Hotel Raj Front Desk.',
  });
});

// Auth routes
app.post('/api/auth/login', (req: Request, res: Response) => {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const rate = checkLoginRateLimit(ip);
  if (!rate.allowed) {
    res.status(429).json({
      error: `Too many login attempts. Try again in ${rate.retryAfterSec} seconds.`,
    });
    return;
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!email || !password) {
    res.status(400).json({ error: 'Email and password are required.' });
    return;
  }

  const user = db
    .prepare('SELECT * FROM admin_users WHERE lower(email) = ?')
    .get(email) as Record<string, unknown> | undefined;

  if (!user || !verifyPassword(password, String(user.password_hash), String(user.salt))) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  resetLoginRateLimit(ip);
  const role = String(user.role || 'staff') as UserRole;
  const token = createSessionToken({
    id: Number(user.id),
    email: String(user.email),
    name: String(user.name),
    role,
  });

  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production' && req.secure,
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({
    user: {
      id: Number(user.id),
      email: String(user.email),
      name: String(user.name),
      role,
      isDefaultPassword: Boolean(user.is_default_password),
    },
  });
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const cookies = parseCookies(req.headers.cookie);
  const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!session) {
    res.json({ authenticated: false, user: null });
    return;
  }
  const liveUser = getUserByIdForAuth(session.userId);
  if (!liveUser) {
    res.json({ authenticated: false, user: null });
    return;
  }
  res.json({
    authenticated: true,
    user: liveUser,
  });
});

// Protected Admin Dashboard (Admin role required — returns 401/403 otherwise)
app.use('/api/admin', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  next();
});

app.get('/api/admin/dashboard', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const admin = getUserByIdForAuth(req.adminUser!.userId)!;
  res.json({
    admin,
    settings: getHotelSettings(),
    carousel: getCarouselSlides(false),
    rooms: getRoomTypes(false),
    amenities: getAmenities(false),
    gallery: getGalleryItems(),
    testimonials: getTestimonials(false),
    bookings: getBookings(),
    inquiries: getContactInquiries(),
    users: getAllUserAccounts(),
  });
});

app.post('/api/admin/upload', requireAdmin, (req: Request, res: Response) => {
  upload.single('image')(req, res, (err: unknown) => {
    if (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Upload failed.' });
      return;
    }
    if (!req.file) {
      res.status(400).json({ error: 'No image file provided.' });
      return;
    }
    res.status(201).json({
      url: `/uploads/${req.file.filename}`,
      filename: req.file.filename,
    });
  });
});

// Room Types CRUD
app.post('/api/admin/rooms', requireAdmin, (req: Request, res: Response) => {
  const name = String(req.body?.name || '').trim();
  const tagline = String(req.body?.tagline || '').trim();
  const description = String(req.body?.description || '').trim();
  const pricePerNight = Number(req.body?.pricePerNight);
  const isSampleRate = req.body?.isSampleRate !== false ? 1 : 0;
  const bedType = String(req.body?.bedType || 'King Bed').trim();
  const maxAdults = Math.max(1, Number(req.body?.maxAdults || 2));
  const maxChildren = Math.max(0, Number(req.body?.maxChildren || 1));
  const roomSize = String(req.body?.roomSize || '250 sq. ft.').trim();
  const highlights = Array.isArray(req.body?.highlights) ? req.body.highlights : [];
  const imageUrl = String(req.body?.imageUrl || '/images/hero-deluxe-room.svg').trim();
  const isAvailable = req.body?.isAvailable !== false ? 1 : 0;
  const sortOrder = Number(req.body?.sortOrder || 0);

  if (!name || !description || !Number.isFinite(pricePerNight) || pricePerNight < 0) {
    res.status(400).json({ error: 'Room name, description, and valid nightly rate are required.' });
    return;
  }

  const uniqueSlug = `${slugify(name)}-${Date.now().toString(36).slice(-4)}`;
  const result = db
    .prepare(
      `INSERT INTO room_types (
        name, slug, tagline, description, price_per_night, is_sample_rate,
        bed_type, max_adults, max_children, room_size, highlights_json, image_url, is_available, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      name,
      uniqueSlug,
      tagline || 'Clean air-conditioned guest comfort',
      description,
      pricePerNight,
      isSampleRate,
      bedType,
      maxAdults,
      maxChildren,
      roomSize,
      JSON.stringify(highlights),
      imageUrl,
      isAvailable,
      sortOrder
    );

  res.status(201).json(getRoomTypes(false).find((r) => r.id === Number(result.lastInsertRowid)));
});

app.put('/api/admin/rooms/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM room_types WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Room type not found.' });
    return;
  }

  const name = String(req.body?.name || '').trim();
  const tagline = String(req.body?.tagline || '').trim();
  const description = String(req.body?.description || '').trim();
  const pricePerNight = Number(req.body?.pricePerNight);
  const isSampleRate = req.body?.isSampleRate ? 1 : 0;
  const bedType = String(req.body?.bedType || 'King Bed').trim();
  const maxAdults = Math.max(1, Number(req.body?.maxAdults || 2));
  const maxChildren = Math.max(0, Number(req.body?.maxChildren || 1));
  const roomSize = String(req.body?.roomSize || '250 sq. ft.').trim();
  const highlights = Array.isArray(req.body?.highlights) ? req.body.highlights : [];
  const imageUrl = String(req.body?.imageUrl || '/images/hero-deluxe-room.svg').trim();
  const isAvailable = req.body?.isAvailable !== false ? 1 : 0;
  const sortOrder = Number(req.body?.sortOrder || 0);

  if (!name || !description || !Number.isFinite(pricePerNight) || pricePerNight < 0) {
    res.status(400).json({ error: 'Room name, description, and valid nightly rate are required.' });
    return;
  }

  db.prepare(
    `UPDATE room_types SET
      name = ?, tagline = ?, description = ?, price_per_night = ?, is_sample_rate = ?,
      bed_type = ?, max_adults = ?, max_children = ?, room_size = ?, highlights_json = ?,
      image_url = ?, is_available = ?, sort_order = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?`
  ).run(
    name,
    tagline,
    description,
    pricePerNight,
    isSampleRate,
    bedType,
    maxAdults,
    maxChildren,
    roomSize,
    JSON.stringify(highlights),
    imageUrl,
    isAvailable,
    sortOrder,
    id
  );

  res.json(getRoomTypes(false).find((r) => r.id === id));
});

app.delete('/api/admin/rooms/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const result = db.prepare('DELETE FROM room_types WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'Room type not found.' });
    return;
  }
  res.json({ ok: true });
});

// Amenities CRUD
app.post('/api/admin/amenities', requireAdmin, (req: Request, res: Response) => {
  const name = String(req.body?.name || '').trim();
  const description = String(req.body?.description || '').trim();
  const iconKey = String(req.body?.iconKey || 'wifi').trim();
  const category = String(req.body?.category || 'Room Comfort').trim();
  const isActive = req.body?.isActive !== false ? 1 : 0;
  const sortOrder = Number(req.body?.sortOrder || 0);

  if (!name) {
    res.status(400).json({ error: 'Amenity name is required.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO amenities (name, description, icon_key, category, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(name, description, iconKey, category, isActive, sortOrder);

  res.status(201).json(getAmenities(false).find((a) => a.id === Number(result.lastInsertRowid)));
});

app.put('/api/admin/amenities/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM amenities WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Amenity not found.' });
    return;
  }
  const name = String(req.body?.name || '').trim();
  const description = String(req.body?.description || '').trim();
  const iconKey = String(req.body?.iconKey || 'wifi').trim();
  const category = String(req.body?.category || 'Room Comfort').trim();
  const isActive = req.body?.isActive !== false ? 1 : 0;
  const sortOrder = Number(req.body?.sortOrder || 0);

  if (!name) {
    res.status(400).json({ error: 'Amenity name is required.' });
    return;
  }

  db.prepare(
    `UPDATE amenities SET name = ?, description = ?, icon_key = ?, category = ?, is_active = ?, sort_order = ?
     WHERE id = ?`
  ).run(name, description, iconKey, category, isActive, sortOrder, id);

  res.json(getAmenities(false).find((a) => a.id === id));
});

app.delete('/api/admin/amenities/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM amenities WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Carousel slides CRUD
app.post('/api/admin/carousel', requireAdmin, (req: Request, res: Response) => {
  const category = String(req.body?.category || 'Rooms').trim();
  const title = String(req.body?.title || '').trim();
  const subtitle = String(req.body?.subtitle || '').trim();
  const imageUrl = String(req.body?.imageUrl || '').trim();
  const sortOrder = Number(req.body?.sortOrder || 0);
  const isActive = req.body?.isActive !== false ? 1 : 0;

  if (!title || !imageUrl) {
    res.status(400).json({ error: 'Slide title and image URL are required.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO carousel_slides (category, title, subtitle, image_url, sort_order, is_active)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(category, title, subtitle, imageUrl, sortOrder, isActive);

  res.status(201).json(getCarouselSlides(false).find((s) => s.id === Number(result.lastInsertRowid)));
});

app.delete('/api/admin/carousel/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM carousel_slides WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Gallery CRUD
app.post('/api/admin/gallery', requireAdmin, (req: Request, res: Response) => {
  const title = String(req.body?.title || '').trim();
  const category = String(req.body?.category || 'Rooms & Suites').trim();
  const caption = String(req.body?.caption || '').trim();
  const imageUrl = String(req.body?.imageUrl || '').trim();
  const sortOrder = Number(req.body?.sortOrder || 0);

  if (!title || !imageUrl) {
    res.status(400).json({ error: 'Title and image URL are required.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO gallery_items (title, category, caption, image_url, sort_order)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(title, category, caption, imageUrl, sortOrder);

  res.status(201).json(getGalleryItems().find((g) => g.id === Number(result.lastInsertRowid)));
});

app.delete('/api/admin/gallery/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM gallery_items WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Testimonials CRUD
app.post('/api/admin/testimonials', requireAdmin, (req: Request, res: Response) => {
  const guestName = String(req.body?.guestName || '').trim();
  const originCity = String(req.body?.originCity || 'Varanasi').trim();
  const roomStayed = String(req.body?.roomStayed || 'Deluxe King Room').trim();
  const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
  const quote = String(req.body?.quote || '').trim();
  const isVerified = req.body?.isVerified ? 1 : 0;
  const stayDate = String(req.body?.stayDate || new Date().toISOString().slice(0, 10)).trim();

  if (!guestName || !quote) {
    res.status(400).json({ error: 'Guest name and review text are required.' });
    return;
  }

  const result = db
    .prepare(
      `INSERT INTO testimonials (guest_name, origin_city, room_stayed, rating, quote, is_verified, stay_date)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(guestName, originCity, roomStayed, rating, quote, isVerified, stayDate);

  res.status(201).json(getTestimonials(false).find((t) => t.id === Number(result.lastInsertRowid)));
});

app.put('/api/admin/testimonials/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT id FROM testimonials WHERE id = ?').get(id);
  if (!existing) {
    res.status(404).json({ error: 'Review not found.' });
    return;
  }
  const guestName = String(req.body?.guestName || '').trim();
  const originCity = String(req.body?.originCity || '').trim();
  const roomStayed = String(req.body?.roomStayed || '').trim();
  const rating = Math.min(5, Math.max(1, Number(req.body?.rating || 5)));
  const quote = String(req.body?.quote || '').trim();
  const isVerified = req.body?.isVerified ? 1 : 0;
  const stayDate = String(req.body?.stayDate || '').trim();

  db.prepare(
    `UPDATE testimonials SET guest_name = ?, origin_city = ?, room_stayed = ?, rating = ?, quote = ?, is_verified = ?, stay_date = ?
     WHERE id = ?`
  ).run(guestName, originCity, roomStayed, rating, quote, isVerified, stayDate, id);

  res.json(getTestimonials(false).find((t) => t.id === id));
});

app.delete('/api/admin/testimonials/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM testimonials WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Bookings & Inquiries management
app.patch('/api/admin/bookings/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || 'confirmed');
  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    res.status(400).json({ error: 'Invalid booking status.' });
    return;
  }
  db.prepare('UPDATE bookings SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true, status });
});

app.delete('/api/admin/bookings/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM bookings WHERE id = ?').run(id);
  res.json({ ok: true });
});

app.patch('/api/admin/inquiries/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || 'contacted');
  if (!['new', 'contacted', 'resolved'].includes(status)) {
    res.status(400).json({ error: 'Invalid status.' });
    return;
  }
  db.prepare('UPDATE contact_inquiries SET status = ? WHERE id = ?').run(status, id);
  res.json({ ok: true, status });
});

app.delete('/api/admin/inquiries/:id', requireAdmin, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM contact_inquiries WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Hotel Settings update
app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
  const b = req.body || {};
  const current = getHotelSettings();

  db.prepare(
    `UPDATE hotel_settings SET
      hotel_name = ?, tagline = ?, hero_subtitle = ?, address = ?, short_location = ?, plus_code = ?,
      phone = ?, whatsapp_number = ?, email = ?, check_in_time = ?, check_out_time = ?, front_desk_hours = ?,
      hours_verified = ?, google_rating = ?, google_review_count = ?, google_reviews_url = ?,
      google_maps_directions_url = ?, google_maps_embed_query = ?, tariff_note = ?,
      about_summary = ?, location_highlights = ?, instagram_url = ?, facebook_url = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1`
  ).run(
    String(b.hotelName ?? current.hotelName).trim(),
    String(b.tagline ?? current.tagline).trim(),
    String(b.heroSubtitle ?? current.heroSubtitle).trim(),
    String(b.address ?? current.address).trim(),
    String(b.shortLocation ?? current.shortLocation).trim(),
    String(b.plusCode ?? current.plusCode).trim(),
    String(b.phone ?? current.phone).trim(),
    String(b.whatsappNumber ?? current.whatsappNumber).replace(/\D/g, '') || current.whatsappNumber,
    String(b.email ?? current.email).trim(),
    String(b.checkInTime ?? current.checkInTime).trim(),
    String(b.checkOutTime ?? current.checkOutTime).trim(),
    String(b.frontDeskHours ?? current.frontDeskHours).trim(),
    b.hoursVerified ? 1 : 0,
    String(b.googleRating ?? current.googleRating).trim(),
    Number(b.googleReviewCount ?? current.googleReviewCount),
    String(b.googleReviewsUrl ?? current.googleReviewsUrl).trim(),
    String(b.googleMapsDirectionsUrl ?? current.googleMapsDirectionsUrl).trim(),
    String(b.googleMapsEmbedQuery ?? current.googleMapsEmbedQuery).trim(),
    String(b.tariffNote ?? current.tariffNote).trim(),
    String(b.aboutSummary ?? current.aboutSummary).trim(),
    String(b.locationHighlights ?? current.locationHighlights).trim(),
    String(b.instagramUrl ?? current.instagramUrl).trim(),
    String(b.facebookUrl ?? current.facebookUrl).trim()
  );

  res.json(getHotelSettings());
});

// Password change
app.put('/api/admin/account/password', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  if (newPassword.length < 8) {
    res.status(400).json({ error: 'New password must be at least 8 characters long.' });
    return;
  }
  const user = db
    .prepare('SELECT * FROM admin_users WHERE id = ?')
    .get(req.adminUser!.userId) as Record<string, unknown>;
  if (!verifyPassword(currentPassword, String(user.password_hash), String(user.salt))) {
    res.status(400).json({ error: 'Current password is incorrect.' });
    return;
  }
  const { hash, salt } = hashPassword(newPassword);
  db.prepare(
    'UPDATE admin_users SET password_hash = ?, salt = ?, is_default_password = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?'
  ).run(hash, salt, req.adminUser!.userId);
  res.json({ ok: true });
});

// Admin RBAC User & Role Management
app.get('/api/admin/users', requireAdmin, (_req, res) => {
  res.json(getAllUserAccounts());
});

app.post('/api/admin/users', requireAdmin, (req: Request, res: Response) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const name = String(req.body?.name || '').trim();
  const password = String(req.body?.password || '');
  const role = String(req.body?.role || 'staff') as UserRole;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Valid email address is required.' });
    return;
  }
  if (!name || name.length < 2) {
    res.status(400).json({ error: 'Full name is required.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'Password must be at least 8 characters.' });
    return;
  }
  if (!['admin', 'staff', 'guest'].includes(role)) {
    res.status(400).json({ error: 'Invalid role selected.' });
    return;
  }

  const conflict = db.prepare('SELECT id FROM admin_users WHERE lower(email) = ?').get(email);
  if (conflict) {
    res.status(400).json({ error: 'An account with this email already exists.' });
    return;
  }

  const { hash, salt } = hashPassword(password);
  const result = db
    .prepare(
      `INSERT INTO admin_users (email, name, role, password_hash, salt, is_default_password)
       VALUES (?, ?, ?, ?, ?, 0)`
    )
    .run(email, name, role, hash, salt);

  const created = getAllUserAccounts().find((u) => u.id === Number(result.lastInsertRowid));
  res.status(201).json(created);
});

app.patch('/api/admin/users/:id/role', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  const role = String(req.body?.role || '') as UserRole;
  if (!['admin', 'staff', 'guest'].includes(role)) {
    res.status(400).json({ error: 'Invalid role.' });
    return;
  }
  if (id === req.adminUser!.userId && role !== 'admin') {
    res.status(400).json({ error: 'You cannot revoke your own active administrator role.' });
    return;
  }
  const result = db
    .prepare('UPDATE admin_users SET role = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
    .run(role, id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json(getAllUserAccounts().find((u) => u.id === id));
});

app.delete('/api/admin/users/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  if (id === req.adminUser!.userId) {
    res.status(400).json({ error: 'You cannot delete your own active administrator account.' });
    return;
  }
  const result = db.prepare('DELETE FROM admin_users WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({ error: 'User not found.' });
    return;
  }
  res.json({ ok: true });
});

const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
      next();
      return;
    }

    // Server-side protection for direct /admin URL hits
    if (req.path === '/admin' || req.path.startsWith('/admin/')) {
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('X-Robots-Tag', 'noindex, nofollow');
      const cookies = parseCookies(req.headers.cookie);
      const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
      const liveUser = session ? getUserByIdForAuth(session.userId) : null;
      if (!liveUser) {
        res.redirect(302, '/login?denied=admin');
        return;
      }
      if (liveUser.role !== 'admin') {
        res.redirect(302, '/unauthorized');
        return;
      }
    }

    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const HOST = process.env.HOST || '0.0.0.0';
const server = app.listen(PORT, HOST, () => {
  console.log(`Hotel Raj server running on http://127.0.0.1:${PORT}`);
});

const shutdown = () => {
  server.close(() => {
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
