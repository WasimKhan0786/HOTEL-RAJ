# Hotel Raj — Official Hotel Website & RBAC Management Portal

A modern desktop-first, fully responsive full-stack web application for **Hotel Raj** located at `74JC+HWF, GT Road, LBS Katra, Pandit Deen Dayal Upadhyaya Nagar, Mughalsarai, Uttar Pradesh 232101, India`.

## Key Features
- **Hero Automatic Image Carousel**: Auto-rotating showcase across **Rooms**, **Lobby**, and **Amenities** with interactive category tabs and controls.
- **Prominent Stay Booking Widget**: Check-in/check-out date selection with night counter, interactive Adults/Children/Rooms stepper popover, room preference selector, and direct reservation submission backed by SQLite + WhatsApp confirmation.
- **Structured Room Types & Exclusive Amenities**: *Standard AC Room*, *Deluxe King Room*, *Executive Suite*, and *Family Double Suite* plus clear Air Conditioning, Wi-Fi, Parking, 24-Hour Front Desk, and security amenities.
- **Location Map Preview & Guest Reviews**: Embedded Google Maps preview, Get Directions button, phone (`09118833123`), validated Front Desk inquiry form, Google Maps rating overview (`3.6/5`, `500+` reviews), and verified guest testimonials.

## Role-Based Access Control (RBAC) & Route Separation
- **Public Client Isolation**: The Admin Panel UI is lazy-loaded into a separate bundle chunk (`React.lazy`) and `/admin` links/buttons are hidden from all unauthenticated users and non-admin roles (`staff`, `guest`).
- **Authentication & Role Guard**: Accessing `/admin` without a valid `admin` session redirects unauthenticated users to `/login?denied=admin` and blocks non-admin roles on `/unauthorized` (`HTTP 403`).
- **Backend RBAC Enforcement**: All `/api/admin/*` endpoints verify the signed HTTP-only session cookie against the live `admin_users` SQLite record (`role === 'admin'`), returning `401` when unauthenticated and `403` for non-admin roles. In production, direct `GET /admin` requests without admin privileges are also redirected server-side.
- **Dedicated Sign-In Route**: `/login`

## Development & Production
```bash
pnpm install
pnpm dev
```
- Public Website: `http://localhost:5173`
- Personnel Sign-In: `http://localhost:5173/login`
- API Server: `http://localhost:3001`

Production:
```bash
pnpm build
pnpm start
```

## Initial Personnel Accounts (`/login`)
- **Administrator (`role: 'admin'`)**: `admin@hotelraj.in` / `HotelRaj@2026` (override via `ADMIN_INITIAL_PASSWORD`; update password immediately under **Security & Roles**)
- **Front Desk Staff (`role: 'staff'`, blocked from `/admin`)**: `desk@hotelraj.in` / `FrontDesk@2026` (override via `STAFF_INITIAL_PASSWORD`)
