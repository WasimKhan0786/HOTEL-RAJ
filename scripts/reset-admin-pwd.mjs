import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.resolve(__dirname, '../data/hotel.db');
const db = new DatabaseSync(dbPath);

const salt = crypto.randomBytes(16).toString('hex');
const password = 'HotelRaj@2026';
const hash = crypto.scryptSync(password, salt, 64).toString('hex');

db.prepare(
  'UPDATE admin_users SET password_hash = ?, salt = ?, is_default_password = 1 WHERE email = ?'
).run(hash, salt, 'admin@hotelraj.in');

console.log('Admin password successfully reset to:', password);
