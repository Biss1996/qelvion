import { env } from '../lib/env.js';
import { track } from '../lib/tracking.js';

/** Choose the WhatsApp line by visitor region (time zone / language), configurable via VITE_WHATSAPP_* */
export function whatsappNumber() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    const lang = navigator.language || '';
    if (/^Africa\/(Nairobi|Kampala|Dar_es_Salaam|Kigali|Addis_Ababa)/.test(tz) || /-KE$/i.test(lang)) return { number: env.whatsappKE, market: 'KE' };
  } catch { /* ignore */ }
  return { number: env.whatsappIntl, market: 'INTL' };
}

export function whatsappUrl(message) {
  const { number } = whatsappNumber();
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export function WhatsAppLink({ message = 'Hello Qelvion, I’d like to discuss a project.', location = 'inline', className = '', children }) {
  const { market } = whatsappNumber();
  return (
    <a
      href={whatsappUrl(message)}
      target="_blank" rel="noopener noreferrer"
      className={className}
      onClick={() => track('whatsapp_click', { location, market })}
    >
      {children}
    </a>
  );
}

export function WhatsAppIcon({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="currentColor">
      <path d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.11.56 4.17 1.62 5.99L4 29l8.25-1.6a12.1 12.1 0 0 0 3.79.6C22.67 28 28 22.64 28 16.03 28 9.42 22.67 3 16.04 3Zm0 22.6c-1.2 0-2.37-.2-3.48-.6l-.5-.17-4.9.95.98-4.73-.2-.48A9.48 9.48 0 0 1 6.5 15c0-5.2 4.28-9.43 9.54-9.43 5.25 0 9.42 4.6 9.42 10.43 0 5.25-4.2 9.6-9.42 9.6Zm5.23-7.06c-.29-.14-1.7-.83-1.96-.93-.26-.1-.45-.14-.64.14-.19.29-.74.93-.9 1.12-.17.19-.33.21-.62.07-.29-.14-1.21-.44-2.3-1.42-.85-.75-1.43-1.68-1.6-1.97-.17-.29-.02-.44.13-.58.13-.13.29-.33.43-.5.14-.17.19-.29.29-.48.1-.19.05-.36-.02-.5-.07-.14-.64-1.53-.88-2.1-.23-.55-.47-.48-.64-.49h-.55c-.19 0-.5.07-.76.36-.26.29-1 .97-1 2.37 0 1.4 1.02 2.75 1.17 2.94.14.19 2.01 3.06 4.87 4.29.68.29 1.21.47 1.62.6.68.21 1.3.18 1.79.11.55-.08 1.7-.69 1.94-1.36.24-.67.24-1.24.17-1.36-.07-.12-.26-.19-.55-.33Z" />
    </svg>
  );
}

export default function WhatsAppFloat() {
  return (
    <WhatsAppLink location="floating" className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-xl shadow-black/20 transition hover:scale-105 animate-pulse-ring" >
      <span className="sr-only">Chat with Qelvion on WhatsApp</span>
      <WhatsAppIcon className="h-7 w-7" />
    </WhatsAppLink>
  );
}
