export interface Category {
  slug: string;
  name: string;
  blurb: string;
}

export type AccessMethod = 'fingerprint' | 'pin' | 'rfid' | 'app' | 'key';

export const accessLabels: Record<AccessMethod, string> = {
  fingerprint: 'Fingerprint',
  pin: 'PIN code',
  rfid: 'RFID card',
  app: 'App control',
  key: 'Key backup',
};

export const categories: Category[] = [
  { slug: 'fingerprint-locks', name: 'Fingerprint Locks', blurb: 'Everyday keyless entry with a fingerprint sensor and PIN backup.' },
  { slug: 'camera-locks', name: 'Camera Locks', blurb: 'Smart locks with a camera and mobile app compatibility.' },
  { slug: 'wifi-locks', name: 'Wi-Fi Locks', blurb: 'Connected locks with a keypad and biometric handle.' },
];

export interface Product {
  id: string;
  name: string;
  categorySlug: string;
  price: number;
  oldPrice: number | null;
  tag: string;
  image: string;
  description: string;
  features: string[];
  access: Record<AccessMethod, boolean>;
}

// Starter data. Used only while the database is not connected yet.
export const seedProducts: Product[] = [
  {
    id: 'sl-01',
    name: 'SecureLux S1 Fingerprint Lock',
    categorySlug: 'fingerprint-locks',
    price: 799,
    oldPrice: 999,
    tag: 'Best seller',
    image: 'https://media.adeo.com/mkp/99f31afe1840a5d1affbbae98ea5addf/media.jpg?fit=bounds&format=jpg&height=1200&quality=85&width=1200',
    description: 'A refined smart lock with fingerprint recognition, PIN access, RFID cards and app-ready convenience. Designed for contemporary homes and premium apartments.',
    features: ['Fingerprint unlock', 'PIN code access', 'RFID card access', 'Mechanical key backup', 'Auto-lock convenience'],
    access: { fingerprint: true, pin: true, rfid: true, app: true, key: true },
  },
  {
    id: 'sl-02',
    name: 'SecureLux Vision Pro',
    categorySlug: 'camera-locks',
    price: 899,
    oldPrice: 1120,
    tag: '20% off',
    image: 'https://images-na.ssl-images-amazon.com/images/I/61r2%2B9XEf1L.jpg',
    description: 'A connected entry experience with keypad and fingerprint access, created for customers who want a modern, convenient way to secure their space.',
    features: ['Fingerprint access', 'Touch keypad', 'Mobile app compatibility', 'RFID card access', 'Emergency key backup'],
    access: { fingerprint: true, pin: true, rfid: true, app: true, key: true },
  },
  {
    id: 'sl-03',
    name: 'SecureLux Wi-Fi Elite',
    categorySlug: 'wifi-locks',
    price: 999,
    oldPrice: 1199,
    tag: 'New',
    image: 'https://cdn.shopify.com/s/files/1/0526/4670/7372/files/smart-door-lock-xl-no-mortise-85mm-3347232.jpg?v=1755615684',
    description: 'A sleek keypad smart lock with a biometric handle, made for a clean architectural look and everyday keyless entry.',
    features: ['Fingerprint sensor', 'Digital keypad', 'Smart connectivity ready', 'Multiple access methods', 'Sleek black finish'],
    access: { fingerprint: true, pin: true, rfid: false, app: true, key: false },
  },
  {
    id: 'sl-04',
    name: 'SecureLux Classic Touch',
    categorySlug: 'fingerprint-locks',
    price: 699,
    oldPrice: 849,
    tag: 'Popular',
    image: 'https://image.made-in-china.com/2f0j00cmWhbjVCyLpd/Keypad-Fingerprint-Smart-Door-Lock.webp',
    description: 'Minimal design meets convenient keyless entry. A versatile option for homes, offices and apartments.',
    features: ['Touch keypad', 'Fingerprint access', 'PIN access', 'Classic lever handle', 'Mechanical key backup'],
    access: { fingerprint: true, pin: true, rfid: false, app: false, key: true },
  },
];

export function getCategory(slug: string) {
  return categories.find((c) => c.slug === slug);
}

export function aed(value: number) {
  return `AED ${value.toLocaleString('en-US')}`;
}

export function productsIn(list: Product[], slug: string) {
  return list.filter((p) => p.categorySlug === slug);
}

export function hasDiscount(p: Product) {
  return p.oldPrice !== null && p.oldPrice > p.price;
}

export function emptyAccess(): Record<AccessMethod, boolean> {
  return { fingerprint: false, pin: false, rfid: false, app: false, key: false };
}
