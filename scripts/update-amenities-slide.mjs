import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/hotel.db');
const db = new DatabaseSync(dbPath);

// Update Amenities carousel slide
const updateSlide = db.prepare(
  "UPDATE carousel_slides SET image_url = '/images/hotel-amenities-wifi.jpg' WHERE category = 'Amenities' OR title LIKE '%Wi-Fi%'"
).run();
console.log('Carousel slides updated:', updateSlide.changes);

// Also update in gallery_items if it references hero-amenities.svg
const updateGallery = db.prepare(
  "UPDATE gallery_items SET image_url = '/images/hotel-amenities-wifi.jpg' WHERE image_url = '/images/hero-amenities.svg'"
).run();
console.log('Gallery items updated:', updateGallery.changes);

const allSlides = db.prepare('SELECT id, sort_order, category, title, image_url FROM carousel_slides ORDER BY sort_order ASC, id ASC').all();
console.log('All Current Slides:', JSON.stringify(allSlides, null, 2));
