import Image from 'next/image';
import { LockKeyhole } from 'lucide-react';

// Hosts next/image is allowed to optimise (see next.config.ts). Anything else is served as-is.
const OPTIMISED = ['media.adeo.com', 'cdn.shopify.com', 'images-na.ssl-images-amazon.com', 'image.made-in-china.com'];

function canOptimise(src: string) {
  if (src.startsWith('/')) return true;
  try {
    const host = new URL(src).hostname;
    return host.endsWith('.supabase.co') || OPTIMISED.includes(host);
  } catch {
    return false;
  }
}

export default function ProductImage({ src, alt, sizes, priority }: { src: string; alt: string; sizes: string; priority?: boolean }) {
  if (!src) {
    return <span className="img-fallback" role={alt ? 'img' : undefined} aria-label={alt || undefined}><LockKeyhole aria-hidden="true" /></span>;
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} unoptimized={!canOptimise(src)} />;
}
