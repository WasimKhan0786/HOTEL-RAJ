import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/hotel.db');
const db = new DatabaseSync(dbPath);

const wifiImagePath = '/images/hotel-free-wifi.jpg';

// Update carousel_slides
const updateSlide = db.prepare(
  "UPDATE carousel_slides SET image_url = ? WHERE category = 'Amenities' OR title LIKE '%Wi-Fi%'"
).run(wifiImagePath);
console.log('Carousel slides updated:', updateSlide.changes);

// Also update in gallery_items
const updateGallery = db.prepare(
  "UPDATE gallery_items SET image_url = ? WHERE title LIKE '%Workstation%' OR category LIKE '%Amenities%'"
).run(wifiImagePath);
console.log('Gallery items updated:', updateGallery.changes);

const allSlides = db.prepare('SELECT id, sort_order, category, title, image_url FROM carousel_slides ORDER BY sort_order ASC, id ASC').all();
console.log('Slides now:', JSON.stringify(allSlides, null, 2));
