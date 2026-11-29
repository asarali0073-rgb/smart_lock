'use client';

import { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/CartContext';

export default function AddToCart({ className = 'pbtn pbtn-gold', label = 'Add to cart' }: { className?: string; label?: string }) {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  function handleClick() {
    addToCart();
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <button type="button" className={className} onClick={handleClick} aria-live="polite">
      {added ? <Check size={16} aria-hidden="true" /> : <ShoppingBag size={16} aria-hidden="true" />}
      {added ? 'Added' : label}
    </button>
  );
}
