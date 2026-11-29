// Edit the business details here once — header, footer, contact page and WhatsApp links all read from this file.
export const site = {
  name: 'SecureLux',
  tagline: 'Smart Security. Smarter Living.',
  phone: '+971 50 123 4567',
  phoneHref: 'tel:+971501234567',
  whatsappNumber: '971501234567',
  email: 'hello@securelux.ae',
  address: 'Dubai, United Arab Emirates',
};

export function whatsappLink(message = 'Hello, I want to ask about your smart locks.') {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
