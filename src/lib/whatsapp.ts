import type { RoomType } from '@/types/hotel';

export function normalizeWhatsAppNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits || '919118833123';
}

export function buildWhatsAppGeneralUrl(whatsappNumber: string, customMessage?: string): string {
  const clean = normalizeWhatsAppNumber(whatsappNumber);
  const msg =
    customMessage ||
    'Hello Hotel Raj Desk, I would like to inquire about room availability and reservation rates.';
  return `https://wa.me/${clean}?text=${encodeURIComponent(msg)}`;
}

export function buildWhatsAppBookingUrl(
  whatsappNumber: string,
  details: {
    room?: RoomType | null;
    checkIn: string;
    checkOut: string;
    nights: number;
    adults: number;
    children: number;
    roomsCount: number;
    guestName?: string;
    specialRequests?: string;
  }
): string {
  const clean = normalizeWhatsAppNumber(whatsappNumber);
  const lines = [
    'Hello Hotel Raj Front Desk,',
    'I would like to request a room reservation:',
    `Room Type: *${details.room ? details.room.name : 'Best Available AC Room'}*`,
    `Check-in: ${details.checkIn}`,
    `Check-out: ${details.checkOut} (${details.nights} ${details.nights === 1 ? 'Night' : 'Nights'})`,
    `Guests: ${details.adults} Adult(s), ${details.children} Child(ren) • ${details.roomsCount} Room(s)`,
  ];
  if (details.room) {
    lines.push(
      `Listed Reference Rate: ₹${details.room.pricePerNight}/night${
        details.room.isSampleRate ? ' (Sample Rate — please confirm)' : ''
      }`
    );
  }
  if (details.guestName?.trim()) lines.push(`Guest Name: ${details.guestName.trim()}`);
  if (details.specialRequests?.trim()) {
    lines.push(`Special Requests: ${details.specialRequests.trim()}`);
  }
  lines.push('Please confirm room availability and total tariff.');
  return `https://wa.me/${clean}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
