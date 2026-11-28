import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppGeneralUrl } from '@/lib/whatsapp';

interface FloatingWhatsAppProps {
  whatsappNumber: string;
}

export const FloatingWhatsApp: React.FC<FloatingWhatsAppProps> = ({ whatsappNumber }) => {
  return (
    <a
      href={buildWhatsAppGeneralUrl(whatsappNumber)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Hotel Raj Front Desk on WhatsApp"
      className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 px-4 sm:px-5 py-3.5 rounded-full bg-[#1E7E48] hover:bg-[#176438] text-white shadow-elevated transition-all hover:scale-105"
    >
      <MessageCircle className="w-5 h-5" />
      <span className="hidden sm:inline text-sm font-semibold">Front Desk WhatsApp</span>
    </a>
  );
};
