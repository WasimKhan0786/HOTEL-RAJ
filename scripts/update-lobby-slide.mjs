import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/hotel.db');
const db = new DatabaseSync(dbPath);

// Update Lobby / Reception carousel slide
const updateSlide = db.prepare(
  "UPDATE carousel_slides SET image_url = '/images/hotel-reception-lobby.jpg' WHERE title LIKE '%Reception%' OR category = 'Lobby'"
).run();
console.log('Carousel slides updated:', updateSlide.changes);

// Also update in gallery_items if it references hero-lobby.svg
const updateGallery = db.prepare(
  "UPDATE gallery_items SET image_url = '/images/hotel-reception-lobby.jpg' WHERE image_url = '/images/hero-lobby.svg'"
).run();
console.log('Gallery items updated:', updateGallery.changes);

const allSlides = db.prepare('SELECT id, sort_order, category, title, image_url FROM carousel_slides ORDER BY sort_order ASC, id ASC').all();
console.log('Current Slides:', JSON.stringify(allSlides, null, 2));
