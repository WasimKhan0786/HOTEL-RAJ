import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/hotel.db');
const db = new DatabaseSync(dbPath);

// Update the existing "Property" slide (sort_order 0) to use the new real photo
const updated = db.prepare(
  "UPDATE carousel_slides SET image_url = '/images/hotel-raj-exterior.jpg', title = 'Welcome to Hotel Raj', subtitle = 'Your comfortable stay on GT Road, LBS Katra, Mughalsarai — right in the heart of the city.' WHERE sort_order = 0"
).run();

console.log('Rows updated:', updated.changes);

// Show all slides
const all = db.prepare(
  'SELECT id, sort_order, title, image_url FROM carousel_slides ORDER BY sort_order ASC, id ASC'
).all();
console.log('All slides:', JSON.stringify(all, null, 2));
