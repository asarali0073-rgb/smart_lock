'use client';
import Link from 'next/link';
import { categories } from '@/lib/products';
import { site, whatsappLink } from '@/lib/site';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-main">
        <div className="footer-brand">
          <div className="brand light">
            <span className="brand-mark" aria-hidden="true"><span /></span>
            <span><b>Secure<span>Lux</span></b><small>Smart Security. Smarter Living.</small></span>
          </div>
          <p>Thoughtful security. Timeless design. A smarter way to feel at home.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <Link href="/">Home</Link>
          <Link href="/products">All Smart Locks</Link>
          <Link href="/about">About Us</Link>
          <Link href="/contact">Contact</Link>
        </div>
        <div>
          <h4>Shop</h4>
          {categories.map((c) => <Link key={c.slug} href={`/category/${c.slug}`}>{c.name}</Link>)}
        </div>
        <div>
          <h4>Get in touch</h4>
          <p>{site.address}</p>
          <a href={site.phoneHref}>{site.phone}</a>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp us</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
        <div>
          <h4>Stay in the know</h4>
          <p>Product news and smart-living inspiration.</p>
          <form className="subscribe" onSubmit={(event) => event.preventDefault()}>
            <input type="email" placeholder="Your email address" aria-label="Your email address" />
            <button type="submit" aria-label="Subscribe">→</button>
          </form>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 SecureLux. All rights reserved.</span>
        <span>Developed by Muhammad Usman</span>
      </div>
    </footer>
  );
}
