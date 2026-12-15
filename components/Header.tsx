'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Search, ShoppingBag, ChevronDown } from 'lucide-react';
import { useCart } from '@/components/CartContext';
import { categories } from '@/lib/products';

export default function Header() {
  const [open, setOpen] = useState(false);
  const { itemCount, openCart } = useCart();
  const close = () => setOpen(false);

  return (
    <>
      <div className="topbar" aria-label="Store information">
        <span><i aria-hidden="true">✦</i> Shipping options available</span>
        <span><i aria-hidden="true">◇</i> Warranty details on every product</span>
        <span><i aria-hidden="true">◉</i> Message us on WhatsApp</span>
        <span className="topbar-region">Dubai, UAE</span>
      </div>
      <header className="header">
        <Link href="/" className="brand" aria-label="SecureLux home" onClick={close}>
          <span className="brand-mark" aria-hidden="true"><span /></span>
          <span>
            <b>Secure<span>Lux</span></b>
            <small>Smart Security. Smarter Living.</small>
          </span>
        </Link>
        <button
          className="mobile-toggle"
          onClick={() => setOpen(!open)}
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          aria-expanded={open}
          aria-controls="primary-navigation"
        >
          {open ? <X /> : <Menu />}
        </button>
        <nav id="primary-navigation" className={open ? 'nav open' : 'nav'} aria-label="Main navigation">
          <Link href="/" onClick={close}>Home</Link>
          <div className="nav-item">
            <Link href="/products" onClick={close}>Products <ChevronDown size={13} aria-hidden="true" /></Link>
            <div className="nav-drop">
              <Link href="/products" onClick={close}>All smart locks</Link>
              {categories.map((c) => (
                <Link key={c.slug} href={`/category/${c.slug}`} onClick={close}>{c.name}</Link>
              ))}
            </div>
          </div>
          <Link href="/about" onClick={close}>About Us</Link>
          <Link href="/contact" onClick={close}>Contact</Link>
        </nav>
        <div className="header-actions">
          <Link href="/products" aria-label="Browse and search products"><Search /></Link>
          <button type="button" className="bag-btn" onClick={openCart} aria-label={`Open cart, ${itemCount} items`}>
            <ShoppingBag />
            {itemCount > 0 && <i aria-hidden="true">{itemCount}</i>}
          </button>
        </div>
      </header>
    </>
  );
}
