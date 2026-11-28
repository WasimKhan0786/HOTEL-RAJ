import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/hotel.db');
const db = new DatabaseSync(dbPath);

// Update the "Calm, Air-Conditioned Guest Rooms" carousel slide
const updateSlide = db.prepare(
  "UPDATE carousel_slides SET image_url = '/images/hotel-deluxe-room.webp' WHERE title LIKE '%Calm, Air-Conditioned Guest Rooms%'"
).run();

console.log('Carousel slides updated:', updateSlide.changes);

// Also update in gallery_items if it references hero-deluxe-room.svg
const updateGallery = db.prepare(
  "UPDATE gallery_items SET image_url = '/images/hotel-deluxe-room.webp' WHERE image_url = '/images/hero-deluxe-room.svg'"
).run();
console.log('Gallery items updated:', updateGallery.changes);

// Also update in room_types for Deluxe King Room if it references hero-deluxe-room.svg
const updateRoom = db.prepare(
  "UPDATE room_types SET image_url = '/images/hotel-deluxe-room.webp' WHERE image_url = '/images/hero-deluxe-room.svg'"
).run();
console.log('Room types updated:', updateRoom.changes);

const allSlides = db.prepare('SELECT id, sort_order, title, image_url FROM carousel_slides ORDER BY sort_order ASC, id ASC').all();
console.log('Current Slides:', JSON.stringify(allSlides, null, 2));
