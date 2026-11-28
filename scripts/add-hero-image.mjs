import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/hotel.db');
const db = new DatabaseSync(dbPath);

// Check if slide already exists for this image
const existing = db.prepare(
  "SELECT id FROM carousel_slides WHERE image_url = '/images/hotel-real-exterior.jpg'"
).get();

if (existing) {
  console.log('Slide already exists, id:', existing.id);
} else {
  const stmt = db.prepare(
    "INSERT INTO carousel_slides (category, title, subtitle, image_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const result = stmt.run(
    'Property',
    'Hotel Raj — Our Property',
    'A warm welcome awaits at GT Road, LBS Katra, Mughalsarai.',
    '/images/hotel-real-exterior.jpg',
    0,
    1
  );
  console.log('Inserted new slide, id:', result.lastInsertRowid);
}

const all = db.prepare(
  'SELECT id, sort_order, title, image_url FROM carousel_slides ORDER BY sort_order ASC, id ASC'
).all();
console.log('All slides:', JSON.stringify(all, null, 2));
