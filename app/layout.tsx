import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SecureLux | Smart Security. Smarter Living.',
  description: 'Discover smart fingerprint door locks for contemporary homes.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
